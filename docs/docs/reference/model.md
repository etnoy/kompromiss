---
title: The house model
description: The grey-box house model, how Kompromiss fits it and how each plan is solved.
---

import HeatingDiagram from "@site/static/img/heating.svg"; import RcNetwork from "@site/static/img/rc-network.svg";

# The house model

<div className="diagram">
  <HeatingDiagram
    role="img"
    aria-label="The wire from the outdoor sensor goes through a variable resistor that Kompromiss sets, so the heater reads a simulated outdoor temperature."
  />
</div>

The heater sets the supply water temperature from its heat curve and the outdoor temperature that it reads. Kompromiss puts a resistance device between the outdoor sensor and the heater. The device sends the simulated temperature in place of the real one. Refer to [How it works](../usage/how-it-works.md).

## The model

The house model is a grey-box model with 2 states, that is 2 thermal masses: the emitter and the room. It is closer to a 3R2C network than to a 1R1C model with one mass:

<div className="diagram">
  <RcNetwork
    role="img"
    aria-label="Supply water, through a resistance, to the emitter with a heat capacity, through a resistance, to the room with a heat capacity, through a resistance, to the outdoor air."
  />
</div>

The emitter is the radiators and their water, or a floor slab. No sensor measures it, so a Kalman filter estimates it.

The inputs of the model are temperatures, not power values. The supply water temperature is the setpoint of the heat pump, if you set a heating setpoint sensor. If not, it is the heat curve at the simulated temperature. A supply water sensor or a return water sensor corrects this curve.

The equations, from [`house.py`](https://github.com/etnoy/kompromiss/blob/main/custom_components/kompromiss/regulator/house.py), are in hours and °C:

$$
\begin{aligned}
\frac{dT_\text{room}}{dt} &= k_{re}\,(T_\text{emitter} - T_\text{room}) + k_{ro}\,(T_\text{outdoor} - T_\text{room}) + d \\
\frac{dT_\text{emitter}}{dt} &= k_w\,(T_\text{supply} - T_\text{emitter}) + k_{er}\,(T_\text{room} - T_\text{emitter})
\end{aligned}
$$

The disturbance $d$, in K/h, is all other effects on the room, for example the sun, persons or an open window.

The 4 rates are in 1/h. Each one is how fast one temperature pulls another one toward it:

| Rate | In the code | Meaning | R and C | Radiators | Floor |
| --- | --- | --- | --- | --: | --: |
| $k_w$ | `water` | the supply water on the emitter | $1/(R_w C_e)$ | 3.0 | 0.08 |
| $k_{er}$ | `emitter_room` | the room on the emitter | $1/(R_{er} C_e)$ | 0.9 | 0.16 |
| $k_{re}$ | `room_emitter` | the emitter on the room | $1/(R_{er} C_r)$ | 0.045 | 0.58 |
| $k_{ro}$ | `room_outdoor` | the outdoor air on the room | $1/(R_{ro} C_r)$ | 0.036 | 0.072 |

The last 2 columns are the 2 typical houses. The inputs are temperatures, so the model does not need the size of the 2 masses, only their ratio: $C_r / C_e = k_{er} / k_{re}$. In the typical house with radiators, the room holds 20 times more heat than the emitter. In the typical house with floor heating, the slab holds 3.6 times more heat than the room. Each rate stays between 0.0001 and 20 per hour.

The 2 masses give 2 time constants. The typical house with radiators has approximately 15 minutes and 14 hours. The typical house with floor heating has approximately 1.2 hours and 13 hours. In the long run, 1 °C more supply water makes the room approximately 0.5 °C warmer with radiators and 0.7 °C warmer with floor heating.

## The Kalman filter

The Kalman filter has 3 states: the room, the emitter and the disturbance. The disturbance is a random walk. The filter measures only the room: the median of the indoor sensors. It finds the emitter and the disturbance from how the room temperature changes.

$$
x = \begin{bmatrix} T_\text{room} \\ T_\text{emitter} \\ d \end{bmatrix},
\qquad
u = \begin{bmatrix} \max(T_\text{supply},\ T_\text{emitter}) \\ T_\text{outdoor} \end{bmatrix}
$$

The supply water never cools the emitter, so the input is the warmer of the supply and the emitter. In matrix form, the model of the 2 masses is:

$$
\frac{d}{dt}\begin{bmatrix} T_\text{room} \\ T_\text{emitter} \end{bmatrix}
= A \begin{bmatrix} T_\text{room} \\ T_\text{emitter} \end{bmatrix}
+ B \begin{bmatrix} T_\text{supply} \\ T_\text{outdoor} \\ d \end{bmatrix}
$$

$$
A = \begin{bmatrix} -(k_{re} + k_{ro}) & k_{re} \\ k_{er} & -(k_w + k_{er}) \end{bmatrix},
\qquad
B = \begin{bmatrix} 0 & k_{ro} & 1 \\ k_w & 0 & 0 \end{bmatrix}
$$

For a step of $\Delta t$ hours, the matrix exponential gives the discrete model. The inputs stay constant during the step:

$$
\exp\left( \begin{bmatrix} A & B \\ 0 & 0 \end{bmatrix} \Delta t \right)
= \begin{bmatrix} A_d & B_d \\ 0 & I \end{bmatrix}
$$

$G$ is the first 2 columns of $B_d$, and $b_d$ is the last column, for the disturbance. Each step first predicts:

$$
\begin{aligned}
\hat{x} &\leftarrow F\hat{x} + \begin{bmatrix} G \\ 0 \end{bmatrix} u,
& F &= \begin{bmatrix} A_d & b_d \\ 0 & 1 \end{bmatrix} \\
P &\leftarrow F P F^\top + Q\,\Delta t,
& Q &= \operatorname{diag}\left(0.05^2,\ 0.3^2,\ 0.03^2\right)
\end{aligned}
$$

Then it corrects the prediction with the measured room temperature $y$:

$$
\begin{aligned}
\nu &= y - H\hat{x}, & H &= \begin{bmatrix} 1 & 0 & 0 \end{bmatrix} \\
S &= H P H^\top + \sigma_y^2, & \sigma_y &= 0.06\ ^\circ\mathrm{C} \\
K &= P H^\top / S \\
\hat{x} &\leftarrow \hat{x} + K\nu \\
P &\leftarrow (I - KH)\,P
\end{aligned}
$$

$Q$ is 10 times larger when Kompromiss does not trust the supply temperature, for example while the hot water tank gets warmer. While the heat pump makes hot water, the emitter gets no water: $k_w = 0$ for that part of the step. In the plan, Kompromiss learns the share of time that goes to hot water and makes $k_w$ smaller to match.

With add-on heater switches, $n$ is the mean number of stages that are on during the step. Each stage raises the supply by $g$ degrees, so the filter uses $T_s + g\,n$ as the supply. The fit finds $g$ between 0 and 15 °C with a golden-section search on the likelihood, with the fitted rates held. It keeps $g$ when the history has at least 3 hours with the add-on on, the likelihood improves by at least 2, and the forecast at 6 hours is no worse. The second search for the rates (see below) then runs again with $g$ held. Otherwise $g = 0$. The plan uses $n = 0$.

With a compressor sensor, $c$ is the share of the step that the compressor ran, between 0 and 1. An on/off sensor gives the share of time it was on. A speed in Hz or rpm is divided by the highest quarter-hour mean in the month, and a percentage is divided by 100. The heat the supply gives the emitter, $k_w\,(T_\text{supply} - T_\text{emitter})$, is multiplied by $1 - w(1 - c)$. With $w = 1$, a stopped compressor gives no heat. With $w = 0$, the compressor is ignored. The fit finds $w$ between 0 and 1 with a golden-section search on the likelihood, with the fitted rates and $g$ held. It needs the history to hold at least 3 hours of the compressor stopped, counted as the sum of $1 - c$ outside hot water, and the likelihood to improve by at least 2. The second search then runs again with $w$ held, and Kompromiss keeps $w$ when the score is no worse. Otherwise $w = 0$. The plan uses the mean of $c$ over the last day.

## The daily pattern

A part of the disturbance can come back each day. Kompromiss splits the disturbance in 2 parts, $d + p(h)$. The filter estimates $d$ as before. The daily pattern $p$ is a function of the local time of day $h$, in hours, so it follows the clock when daylight saving time starts or ends:

$$
p(h) = \sum_{n=1}^{3} \left( a_n \cos\frac{2\pi n h}{24} + b_n \sin\frac{2\pi n h}{24} \right)
$$

The mean of $p$ over a day is 0. The filter adds $b_d\,p(h)$ to each prediction, and the plan uses $d + p(h)$ for each step.

After each fit of the rates, Kompromiss holds the rates, leaves out the long stops of the heat pump, and finds the 6 coefficients from the innovations with least squares:

- Each innovation has the weight $1/S_k$, and a prior with a standard deviation of 0.3 K/h holds the coefficients near 0.
- The heat pump also follows the time of day. If the rates are wrong, a part of its heat looks like a daily pattern. Thus the least squares also has a term for a change of $k_w$, with a standard deviation of 100 %. The term takes the part that follows the supply water, and Kompromiss then drops it.
- Kompromiss does the calculation again without each day in turn. The change in the wave gives its doubt $s_n$.
- If the heat pump does the same each day, for example when it follows the prices, the data cannot fully tell its heat from a daily pattern. Thus Kompromiss also calculates the daily waves in the heat that was sent. A wave with the size $H_n$ °C in the water changes the temperature in the house by $E_n$ K/h:

$$
E_n = \frac{k_{re}\,k_w}{\left| i\frac{2\pi n}{24} + k_w + k_{er} \right|}\,H_n
$$

- Kompromiss multiplies each wave of the pattern, with the size $A_n$, by $\max\left(0,\ 1 - (s_n^2 + E_n^2)/A_n^2\right)$. The term $E_n$ is an error of 100 % in the effect of the heat, the same as the standard deviation above. Thus a wave that changes from day to day becomes 0, and so does a wave that is no larger than the wave in the heat.

This rule has a cost. When the heat pump has a strong daily rhythm, a real daily pattern also becomes smaller or 0. The heat can have such a rhythm because of the prices or because it already follows the pattern.

Kompromiss then forecasts each day with a pattern from the other days. The hours after the day that its forecasts reach are also left out. The pattern is used only if the mean absolute error is better at both 3 and 6 hours, and the mean improvement per day is larger than its standard error. At least 5 days are necessary. The pattern must also be better, on average, on the last 3 days. Thus Kompromiss drops a pattern that has changed. If not, $p = 0$. When the pattern is used, the skill of the fit is the skill on the days that were left out.

At the end of the plan, Kompromiss calculates the temperatures that the house settles at from $d$ alone. They are for the time after the plan, and the mean of the pattern over a day is 0. The value of the pattern at the last step would act as if it continued for days.

## How Kompromiss fits the model

Kompromiss fits the 4 rates of the model with maximum a posteriori estimation. The objective has 2 parts:

- the innovation likelihood of the Kalman filter over the history
- a prior around 2 typical houses, one with radiators and one with floor heating: a mixture of 2 log-normal distributions

With $\theta$ the 4 rates and $\theta_j$ the 2 typical houses, the search minimizes:

$$
J(\theta) = \frac{1}{2} \sum_k \left( \frac{\nu_k^2}{S_k} + \ln S_k \right)
- \ln\left( \frac{1}{2} \sum_{j} \exp\left( -\frac{\lVert \ln\theta - \ln\theta_j \rVert^2}{2 \cdot 0.7^2} \right) \right)
$$

The sum skips the first 8 steps after each start of the filter.

A Nelder–Mead search finds the rates in log-rate space. The search starts from each typical house, and from the rates that are in use.

The best one-step likelihood does not always give the best forecast hours ahead. For example, on a floor-heated house the history often cannot tell a slow slab from a fast slab. The smallest forecast error is not a safe choice either. The plan sends more heat just when the room gets colder, so the room stays almost level while the heat changes. A replayed forecast uses the heat that the plan sent later. Thus rates where heat hardly affects the room can forecast better than the correct rates.

Kompromiss therefore gives each set of rates one score. The lowest score is the best:

$$
L(\theta) = \frac{H}{6} \cdot \frac{1}{2N} \sum_k \left( \frac{\nu_k^2}{S_k} + \ln S_k \right)
+ \frac{H}{24} \cdot \frac{\ln e_3 + \ln e_6}{2}
- \ln\left( \frac{1}{2} \sum_{j} \exp\left( -\frac{\lVert \ln\theta - \ln\theta_j \rVert^2}{2 \cdot 0.7^2} \right) \right)
$$

$N$ is the number of readings in the sum, $H = N / 4$ is their hours, and $e_3$ and $e_6$ are the mean absolute errors of the replayed forecasts at 3 and 6 hours, at least 0.01 °C. Quarter hours that follow each other are not independent, because the same weather and habits affect them. The score counts the one-step likelihood as 1 independent reading for each 6 hours, and the forecasts as 1 for each day. The prior always counts. Thus rates far from both typical houses must explain the history clearly better.

A second Nelder–Mead search starts from the rates with the lowest score and minimizes the score.

Every 6 hours, Kompromiss fits the model again to a maximum of 1 month of history. The typical house that gives the better forecast of the indoor temperature 6 hours ahead tells if the house has radiators or floor heating. It compares the scores of these rates on the same history:

- the result of the likelihood search
- the rates that are in use
- that typical house
- the result of the second search

The plan uses the rates with the lowest score, but only rates whose forecast at 6 hours is no worse than the forecast of the typical house. If the typical house has the lowest score, the plan goes back to the typical house. Before the first fit, it uses the typical house with radiators.

## How Kompromiss solves the plan

Each plan is a convex quadratic program. Kompromiss builds the program again for each plan, as sparse matrices. [PIQP](https://github.com/PREDICT-EPFL/piqp), an interior-point solver, solves it in a worker thread, with a maximum of 250 iterations. If the solver cannot solve the program, Kompromiss has no plan at that step. It then moves the simulated temperature toward the real outdoor temperature, and it tries again at the next step.

Kompromiss solves the plan for comfort alone first. The plan with prices must have the same sum of supply water temperatures over the horizon as the plan for comfort. Thus prices move heat between hours, but they do not change how much heat the plan asks for. The reason is that Kompromiss carries out only the first step of each plan. If a plan could ask for less heat when it asks early, each first step would ask for too much, and the room would stay above the target.

The default time step is 15 minutes. Kompromiss makes a new plan at each step. Refer to [When Kompromiss makes a plan](../usage/how-it-works.md#when-kompromiss-makes-a-plan).

We want feedback from experts in this field. Open an issue or a discussion on [GitHub](https://github.com/etnoy/kompromiss).
