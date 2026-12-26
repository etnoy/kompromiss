// Generated from custom_components/kompromiss/frontend/src/card-view.ts by pnpm run build. Do not edit.
// node_modules/.pnpm/esm-env@1.2.2/node_modules/esm-env/dev-fallback.js
var node_env = globalThis.process?.env?.NODE_ENV;
var dev_fallback_default =
  node_env && !node_env.toLowerCase().startsWith("prod");

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/shared/utils.js
var is_array = Array.isArray;
var index_of = Array.prototype.indexOf;
var includes = Array.prototype.includes;
var array_from = Array.from;
var object_keys = Object.keys;
var define_property = Object.defineProperty;
var get_descriptor = Object.getOwnPropertyDescriptor;
var get_descriptors = Object.getOwnPropertyDescriptors;
var object_prototype = Object.prototype;
var array_prototype = Array.prototype;
var get_prototype_of = Object.getPrototypeOf;
var is_extensible = Object.isExtensible;
var noop = () => {};
function run_all(arr) {
  for (var i = 0; i < arr.length; i++) {
    arr[i]();
  }
}
function deferred() {
  var resolve3;
  var reject;
  var promise3 = new Promise((res, rej) => {
    resolve3 = res;
    reject = rej;
  });
  return { promise: promise3, resolve: resolve3, reject };
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/constants.js
var DERIVED = 1 << 1;
var EFFECT = 1 << 2;
var RENDER_EFFECT = 1 << 3;
var MANAGED_EFFECT = 1 << 24;
var BLOCK_EFFECT = 1 << 4;
var BRANCH_EFFECT = 1 << 5;
var ROOT_EFFECT = 1 << 6;
var BOUNDARY_EFFECT = 1 << 7;
var PAUSED = 1 << 8;
var CONNECTED = 1 << 9;
var CLEAN = 1 << 10;
var DIRTY = 1 << 11;
var MAYBE_DIRTY = 1 << 12;
var INERT = 1 << 13;
var DESTROYED = 1 << 14;
var REACTION_RAN = 1 << 15;
var DESTROYING = 1 << 25;
var EFFECT_TRANSPARENT = 1 << 16;
var EAGER_EFFECT = 1 << 17;
var HEAD_EFFECT = 1 << 18;
var EFFECT_PRESERVED = 1 << 19;
var USER_EFFECT = 1 << 20;
var EFFECT_OFFSCREEN = 1 << 25;
var REACTION_IS_UPDATING = 1 << 21;
var ASYNC = 1 << 22;
var ERROR_VALUE = 1 << 23;
var STATE_SYMBOL = /* @__PURE__ */ Symbol("$state");
var COMPONENT_SYMBOL = /* @__PURE__ */ Symbol("component");
var LEGACY_PROPS = /* @__PURE__ */ Symbol("legacy props");
var LOADING_ATTR_SYMBOL = /* @__PURE__ */ Symbol("");
var PROXY_PATH_SYMBOL = /* @__PURE__ */ Symbol("proxy path");
var ATTRIBUTES_CACHE = /* @__PURE__ */ Symbol("attributes");
var CLASS_CACHE = /* @__PURE__ */ Symbol("class");
var STYLE_CACHE = /* @__PURE__ */ Symbol("style");
var TEXT_CACHE = /* @__PURE__ */ Symbol("text");
var HMR_ANCHOR = /* @__PURE__ */ Symbol("hmr anchor");
var STALE_REACTION = new (class StaleReactionError extends Error {
  name = "StaleReactionError";
  message =
    "The reaction that called `getAbortSignal()` was re-run or destroyed";
})();
var IS_XHTML =
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType &&
  /* @__PURE__ */ globalThis.document.contentType.includes("xml");
var TEXT_NODE = 3;
var COMMENT_NODE = 8;

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/constants.js
var EACH_ITEM_REACTIVE = 1;
var EACH_INDEX_REACTIVE = 1 << 1;
var EACH_IS_CONTROLLED = 1 << 2;
var EACH_IS_ANIMATED = 1 << 3;
var EACH_ITEM_IMMUTABLE = 1 << 4;
var PROPS_IS_IMMUTABLE = 1;
var PROPS_IS_RUNES = 1 << 1;
var PROPS_IS_UPDATED = 1 << 2;
var PROPS_IS_BINDABLE = 1 << 3;
var PROPS_IS_LAZY_INITIAL = 1 << 4;
var TRANSITION_OUT = 1 << 1;
var TRANSITION_GLOBAL = 1 << 2;
var TEMPLATE_FRAGMENT = 1;
var TEMPLATE_USE_IMPORT_NODE = 1 << 1;
var TEMPLATE_USE_SVG = 1 << 2;
var TEMPLATE_USE_MATHML = 1 << 3;
var HYDRATION_START = "[";
var HYDRATION_START_ELSE = "[!";
var HYDRATION_START_FAILED = "[?";
var HYDRATION_END = "]";
var HYDRATION_ERROR = {};
var ELEMENT_PRESERVE_ATTRIBUTE_CASE = 1 << 1;
var ELEMENT_IS_INPUT = 1 << 2;
var UNINITIALIZED = /* @__PURE__ */ Symbol("uninitialized");
var FILENAME = /* @__PURE__ */ Symbol("filename");
var NAMESPACE_HTML = "http://www.w3.org/1999/xhtml";

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/warnings.js
var bold = "font-weight: bold";
var normal = "font-weight: normal";
function await_reactivity_loss(name) {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] await_reactivity_loss
%cDetected reactivity loss when reading \`${name}\`. This happens when state is read in an async function after an earlier \`await\`
https://svelte.dev/e/await_reactivity_loss`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/await_reactivity_loss`);
  }
}
function await_waterfall(name, location) {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] await_waterfall
%cAn async derived, \`${name}\` (${location}) was not read immediately after it resolved. This often indicates an unnecessary waterfall, which can slow down your app
https://svelte.dev/e/await_waterfall`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/await_waterfall`);
  }
}
function derived_inert() {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] derived_inert
%cReading a derived belonging to a now-destroyed effect may result in stale values
https://svelte.dev/e/derived_inert`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/derived_inert`);
  }
}
function hydration_attribute_changed(attribute, html2, value) {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] hydration_attribute_changed
%cThe \`${attribute}\` attribute on \`${html2}\` changed its value between server and client renders. The client value, \`${value}\`, will be ignored in favour of the server value
https://svelte.dev/e/hydration_attribute_changed`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/hydration_attribute_changed`);
  }
}
function hydration_mismatch(location) {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] hydration_mismatch
%c${location ? `Hydration failed because the initial UI does not match what was rendered on the server. The error occurred near ${location}` : "Hydration failed because the initial UI does not match what was rendered on the server"}
https://svelte.dev/e/hydration_mismatch`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/hydration_mismatch`);
  }
}
function lifecycle_double_unmount() {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] lifecycle_double_unmount
%cTried to unmount a component that was not mounted
https://svelte.dev/e/lifecycle_double_unmount`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/lifecycle_double_unmount`);
  }
}
function state_proxy_equality_mismatch(operator) {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] state_proxy_equality_mismatch
%cReactive \`$state(...)\` proxies and the values they proxy have different identities. Because of this, comparisons with \`${operator}\` will produce unexpected results
https://svelte.dev/e/state_proxy_equality_mismatch`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/state_proxy_equality_mismatch`);
  }
}
function svelte_boundary_reset_noop() {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] svelte_boundary_reset_noop
%cA \`<svelte:boundary>\` \`reset\` function only resets the boundary the first time it is called
https://svelte.dev/e/svelte_boundary_reset_noop`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/hydration.js
var hydrating = false;
function set_hydrating(value) {
  hydrating = value;
}
var hydrate_node;
function set_hydrate_node(node) {
  if (node === null) {
    hydration_mismatch();
    throw HYDRATION_ERROR;
  }
  return (hydrate_node = node);
}
function hydrate_next() {
  return set_hydrate_node(get_next_sibling(hydrate_node));
}
function reset(node) {
  if (!hydrating) return;
  if (get_next_sibling(hydrate_node) !== null) {
    hydration_mismatch();
    throw HYDRATION_ERROR;
  }
  hydrate_node = node;
}
function next(count = 1) {
  if (hydrating) {
    var i = count;
    var node = hydrate_node;
    while (i--) {
      node = /** @type {TemplateNode} */ get_next_sibling(node);
    }
    hydrate_node = node;
  }
}
function skip_nodes(remove = true) {
  var depth = 0;
  var node = hydrate_node;
  while (true) {
    if (node.nodeType === COMMENT_NODE) {
      var data =
        /** @type {Comment} */
        node.data;
      if (data === HYDRATION_END) {
        if (depth === 0) return node;
        depth -= 1;
      } else if (
        data === HYDRATION_START ||
        data === HYDRATION_START_ELSE || // "[1", "[2", etc. for if blocks
        (data[0] === "[" && !isNaN(Number(data.slice(1))))
      ) {
        depth += 1;
      }
    }
    var next2 =
      /** @type {TemplateNode} */
      get_next_sibling(node);
    if (remove) node.remove();
    node = next2;
  }
}
function read_hydration_instruction(node) {
  if (!node || node.nodeType !== COMMENT_NODE) {
    hydration_mismatch();
    throw HYDRATION_ERROR;
  }
  return (
    /** @type {Comment} */
    node.data
  );
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function equals(value) {
  return value === this.v;
}
function safe_not_equal(a, b) {
  return a != a
    ? b == b
    : a !== b ||
        (a !== null && typeof a === "object") ||
        typeof a === "function";
}
function safe_equals(value) {
  return !safe_not_equal(value, this.v);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/shared/errors.js
function invariant_violation(message) {
  if (dev_fallback_default) {
    const error = new Error(`invariant_violation
An invariant violation occurred, meaning Svelte's internal assumptions were flawed. This is a bug in Svelte, not your app \u2014 please open an issue at https://github.com/sveltejs/svelte, citing the following message: "${message}"
https://svelte.dev/e/invariant_violation`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/invariant_violation`);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/errors.js
function async_derived_orphan() {
  if (dev_fallback_default) {
    const error = new Error(`async_derived_orphan
Cannot create a \`$derived(...)\` with an \`await\` expression outside of an effect tree
https://svelte.dev/e/async_derived_orphan`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/async_derived_orphan`);
  }
}
function derived_references_self() {
  if (dev_fallback_default) {
    const error = new Error(`derived_references_self
A derived value cannot reference itself recursively
https://svelte.dev/e/derived_references_self`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/derived_references_self`);
  }
}
function each_key_duplicate(a, b, value) {
  if (dev_fallback_default) {
    const error = new Error(`each_key_duplicate
${value ? `Keyed each block has duplicate key \`${value}\` at indexes ${a} and ${b}` : `Keyed each block has duplicate key at indexes ${a} and ${b}`}
https://svelte.dev/e/each_key_duplicate`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/each_key_duplicate`);
  }
}
function each_key_volatile(index2, a, b) {
  if (dev_fallback_default) {
    const error = new Error(`each_key_volatile
Keyed each block has key that is not idempotent \u2014 the key for item at index ${index2} was \`${a}\` but is now \`${b}\`. Keys must be the same each time for a given item
https://svelte.dev/e/each_key_volatile`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/each_key_volatile`);
  }
}
function effect_in_teardown(rune) {
  if (dev_fallback_default) {
    const error = new Error(`effect_in_teardown
\`${rune}\` cannot be used inside an effect cleanup function
https://svelte.dev/e/effect_in_teardown`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/effect_in_teardown`);
  }
}
function effect_in_unowned_derived() {
  if (dev_fallback_default) {
    const error = new Error(`effect_in_unowned_derived
Effect cannot be created inside a \`$derived\` value that was not itself created inside an effect
https://svelte.dev/e/effect_in_unowned_derived`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/effect_in_unowned_derived`);
  }
}
function effect_orphan(rune) {
  if (dev_fallback_default) {
    const error = new Error(`effect_orphan
\`${rune}\` can only be used inside an effect (e.g. during component initialisation)
https://svelte.dev/e/effect_orphan`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/effect_orphan`);
  }
}
function effect_update_depth_exceeded() {
  if (dev_fallback_default) {
    const error = new Error(`effect_update_depth_exceeded
Maximum update depth exceeded. This typically indicates that an effect reads and writes the same piece of state
https://svelte.dev/e/effect_update_depth_exceeded`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
  }
}
function hydration_failed() {
  if (dev_fallback_default) {
    const error = new Error(`hydration_failed
Failed to hydrate the application
https://svelte.dev/e/hydration_failed`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/hydration_failed`);
  }
}
function props_invalid_value(key2) {
  if (dev_fallback_default) {
    const error = new Error(`props_invalid_value
Cannot do \`bind:${key2}={undefined}\` when \`${key2}\` has a fallback value
https://svelte.dev/e/props_invalid_value`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/props_invalid_value`);
  }
}
function rune_outside_svelte(rune) {
  if (dev_fallback_default) {
    const error = new Error(`rune_outside_svelte
The \`${rune}\` rune is only available inside \`.svelte\` and \`.svelte.js/ts\` files
https://svelte.dev/e/rune_outside_svelte`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/rune_outside_svelte`);
  }
}
function state_descriptors_fixed() {
  if (dev_fallback_default) {
    const error = new Error(`state_descriptors_fixed
Property descriptors defined on \`$state\` objects must contain \`value\` and always be \`enumerable\`, \`configurable\` and \`writable\`.
https://svelte.dev/e/state_descriptors_fixed`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
  }
}
function state_prototype_fixed() {
  if (dev_fallback_default) {
    const error = new Error(`state_prototype_fixed
Cannot set prototype of \`$state\` object
https://svelte.dev/e/state_prototype_fixed`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
  }
}
function state_unsafe_mutation() {
  if (dev_fallback_default) {
    const error = new Error(`state_unsafe_mutation
Updating state inside \`$derived(...)\`, \`$inspect(...)\` or a template expression is forbidden. If the value should not be reactive, declare it without \`$state\`
https://svelte.dev/e/state_unsafe_mutation`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
  }
}
function svelte_boundary_reset_onerror() {
  if (dev_fallback_default) {
    const error = new Error(`svelte_boundary_reset_onerror
A \`<svelte:boundary>\` \`reset\` function cannot be called while an error is still being handled
https://svelte.dev/e/svelte_boundary_reset_onerror`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/flags/index.js
var async_mode_flag = false;
var legacy_mode_flag = false;
var tracing_mode_flag = false;

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dev/tracing.js
var tracing_expressions = null;
function tag(source2, label) {
  source2.label = label;
  tag_proxy(source2.v, label);
  return source2;
}
function tag_proxy(value, label) {
  value?.[PROXY_PATH_SYMBOL]?.(label);
  return value;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/shared/dev.js
function get_error(label) {
  const error = new Error();
  const stack2 = get_stack();
  if (stack2.length === 0) {
    return null;
  }
  stack2.unshift("\n");
  define_property(error, "stack", {
    value: stack2.join("\n"),
  });
  define_property(error, "name", {
    value: label,
  });
  return (
    /** @type {Error & { stack: string }} */
    error
  );
}
function get_stack() {
  const limit = Error.stackTraceLimit;
  Error.stackTraceLimit = Infinity;
  const stack2 = new Error().stack;
  Error.stackTraceLimit = limit;
  if (!stack2) return [];
  const lines = stack2.split("\n");
  const new_lines = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const posixified = line.replaceAll("\\", "/");
    if (line.trim() === "Error") {
      continue;
    }
    if (line.includes("validate_each_keys")) {
      return [];
    }
    if (
      posixified.includes("svelte/src/internal") ||
      posixified.includes("node_modules/.vite")
    ) {
      continue;
    }
    new_lines.push(line);
  }
  return new_lines;
}
function invariant(condition, message) {
  if (!dev_fallback_default) {
    throw new Error("invariant(...) was not guarded by if (DEV)");
  }
  if (!condition) invariant_violation(message);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/context.js
var component_context = null;
function set_component_context(context2) {
  component_context = context2;
}
var dev_stack = null;
function set_dev_stack(stack2) {
  dev_stack = stack2;
}
var dev_current_component_function = null;
function set_dev_current_component_function(fn2) {
  dev_current_component_function = fn2;
}
function push(props, runes = false, fn2) {
  component_context = {
    p: component_context,
    i: false,
    c: null,
    e: null,
    s: props,
    x: null,
    r:
      /** @type {Effect} */
      active_effect,
    l: legacy_mode_flag && !runes ? { s: null, u: null, $: [] } : null,
  };
  if (dev_fallback_default) {
    component_context.function = fn2;
    dev_current_component_function = fn2;
  }
}
function pop(component2) {
  var context2 =
    /** @type {ComponentContext} */
    component_context;
  var effects = context2.e;
  if (effects !== null) {
    context2.e = null;
    for (var fn2 of effects) {
      create_user_effect(fn2);
    }
  }
  if (component2 !== void 0) {
    context2.x = component2;
  }
  context2.i = true;
  component_context = context2.p;
  if (dev_fallback_default) {
    dev_current_component_function = component_context?.function ?? null;
  }
  return mark_as_component(component2);
}
function mark_as_component(component2 = {}) {
  define_property(component2, COMPONENT_SYMBOL, { value: true });
  return component2;
}
function is_runes() {
  return (
    !legacy_mode_flag ||
    (component_context !== null && component_context.l === null)
  );
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/task.js
var micro_tasks = [];
function run_micro_tasks() {
  var tasks = micro_tasks;
  micro_tasks = [];
  run_all(tasks);
}
function queue_micro_task(fn2) {
  if (micro_tasks.length === 0 && !is_flushing_sync) {
    var tasks = micro_tasks;
    queueMicrotask(() => {
      if (tasks === micro_tasks) run_micro_tasks();
    });
  }
  micro_tasks.push(fn2);
}
function flush_tasks() {
  while (micro_tasks.length > 0) {
    run_micro_tasks();
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/status.js
var STATUS_MASK = ~(DIRTY | MAYBE_DIRTY | CLEAN);
function set_signal_status(signal, status) {
  signal.f = (signal.f & STATUS_MASK) | status;
}
function update_derived_status(derived3) {
  if ((derived3.f & CONNECTED) !== 0 || derived3.deps === null) {
    set_signal_status(derived3, CLEAN);
  } else {
    set_signal_status(derived3, MAYBE_DIRTY);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/utils.js
function defer_effect(effect2, dirty_effects, maybe_dirty_effects) {
  if ((effect2.f & DIRTY) !== 0) {
    dirty_effects.add(effect2);
  } else if ((effect2.f & MAYBE_DIRTY) !== 0) {
    maybe_dirty_effects.add(effect2);
  }
  set_signal_status(effect2, CLEAN);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function without_reactive_context(fn2) {
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  set_active_reaction(null);
  set_active_effect(null);
  try {
    return fn2();
  } finally {
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/async.js
function flatten(blockers, sync3, async2, fn2) {
  const d = is_runes() ? derived : derived_safe_equal;
  var pending2 = blockers.filter((b) => !b.settled);
  var deriveds = sync3.map(d);
  if (dev_fallback_default) {
    deriveds.forEach((d2, i) => {
      d2.label = sync3[i]
        .toString()
        .replace("() => ", "")
        .replaceAll("$.eager(() => ", "$state.eager(")
        .replace(/\$\.get\((.+?)\)/g, (_, id) => id);
    });
  }
  if (async2.length === 0 && pending2.length === 0) {
    fn2(deriveds);
    return;
  }
  var parent =
    /** @type {Effect} */
    active_effect;
  var restore = capture();
  var blocker_promise =
    pending2.length === 1
      ? pending2[0].promise
      : pending2.length > 1
        ? Promise.all(pending2.map((b) => b.promise))
        : null;
  function finish(async3) {
    if ((parent.f & DESTROYED) !== 0) {
      return;
    }
    restore();
    try {
      fn2([...deriveds, ...async3]);
    } catch (error) {
      invoke_error_boundary(error, parent);
    }
    unset_context();
  }
  var decrement_pending = increment_pending();
  if (async2.length === 0) {
    blocker_promise.then(() => finish([])).finally(decrement_pending);
    return;
  }
  function run4() {
    Promise.all(async2.map((expression) => async_derived(expression)))
      .then(finish)
      .catch((error) => invoke_error_boundary(error, parent))
      .finally(decrement_pending);
  }
  if (blocker_promise) {
    blocker_promise.then(() => {
      if ((parent.f & DESTROYED) !== 0) {
        decrement_pending();
        return;
      }
      restore();
      run4();
      unset_context();
    });
  } else {
    run4();
  }
}
function capture() {
  var previous_effect =
    /** @type {Effect} */
    active_effect;
  var previous_reaction = active_reaction;
  var previous_component_context = component_context;
  var previous_batch2 =
    /** @type {Batch} */
    current_batch;
  if (dev_fallback_default) {
    var previous_dev_stack = dev_stack;
  }
  return function restore(activate_batch = true) {
    set_active_effect(previous_effect);
    set_active_reaction(previous_reaction);
    set_component_context(previous_component_context);
    if (activate_batch && (previous_effect.f & DESTROYED) === 0) {
      previous_batch2?.activate();
      previous_batch2?.apply();
    }
    if (dev_fallback_default) {
      set_reactivity_loss_tracker(null);
      set_dev_stack(previous_dev_stack);
    }
  };
}
var restored = false;
function unset_context(deactivate_batch = true) {
  restored = false;
  set_active_effect(null);
  set_active_reaction(null);
  set_component_context(null);
  if (deactivate_batch) current_batch?.deactivate();
  if (dev_fallback_default) {
    set_reactivity_loss_tracker(null);
    set_dev_stack(null);
  }
}
function increment_pending() {
  var effect2 =
    /** @type {Effect} */
    active_effect;
  var boundary2 = effect2.b;
  var batch =
    /** @type {Batch} */
    current_batch;
  var blocking = !!boundary2?.is_rendered();
  boundary2?.update_pending_count(1, batch);
  batch.increment(blocking, effect2);
  return () => {
    boundary2?.update_pending_count(-1, batch);
    batch.decrement(blocking, effect2);
  };
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/deriveds.js
var reactivity_loss_tracker = null;
function set_reactivity_loss_tracker(v) {
  reactivity_loss_tracker = v;
}
var recent_async_deriveds = /* @__PURE__ */ new Set();
// @__NO_SIDE_EFFECTS__
function derived(fn2) {
  var flags2 = DERIVED | DIRTY;
  if (active_effect !== null) {
    active_effect.f |= EFFECT_PRESERVED;
  }
  const signal = {
    ctx: component_context,
    deps: null,
    effects: null,
    equals,
    f: flags2,
    fn: fn2,
    reactions: null,
    rv: 0,
    v:
      /** @type {V} */
      UNINITIALIZED,
    wv: 0,
    parent: active_effect,
    ac: null,
  };
  if (dev_fallback_default && tracing_mode_flag) {
    signal.created = get_error("created at");
  }
  return signal;
}
var OBSOLETE = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function async_derived(fn2, label, location) {
  let parent =
    /** @type {Effect | null} */
    active_effect;
  if (parent === null) {
    async_derived_orphan();
  }
  var promise3 =
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0;
  var signal = source(
    /** @type {V} */
    UNINITIALIZED,
  );
  if (dev_fallback_default) signal.label = label ?? fn2.toString();
  var should_suspend = !active_reaction;
  var deferreds = /* @__PURE__ */ new Set();
  async_effect(() => {
    var effect2 =
      /** @type {Effect} */
      active_effect;
    if (dev_fallback_default) {
      reactivity_loss_tracker = {
        effect: effect2,
        effect_deps: /* @__PURE__ */ new Set(),
        warned: false,
      };
    }
    var d = deferred();
    promise3 = d.promise;
    try {
      Promise.resolve(fn2())
        .then(d.resolve, (e) => {
          if (e !== STALE_REACTION) d.reject(e);
        })
        .finally(unset_context);
    } catch (error) {
      d.reject(error);
      unset_context();
    }
    if (dev_fallback_default) {
      if (reactivity_loss_tracker) {
        if (effect2.deps !== null) {
          for (let i = 0; i < skipped_deps; i += 1) {
            reactivity_loss_tracker.effect_deps.add(effect2.deps[i]);
          }
        }
        if (new_deps !== null) {
          for (let i = 0; i < new_deps.length; i += 1) {
            reactivity_loss_tracker.effect_deps.add(new_deps[i]);
          }
        }
      }
      reactivity_loss_tracker = null;
    }
    var batch =
      /** @type {Batch} */
      current_batch;
    if (should_suspend) {
      if ((effect2.f & REACTION_RAN) !== 0) {
        var decrement_pending = increment_pending();
      }
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        parent.b?.is_rendered()
      ) {
        batch.async_deriveds.get(effect2)?.reject(OBSOLETE);
      } else {
        for (const d2 of deferreds.values()) {
          d2.reject(OBSOLETE);
        }
      }
      deferreds.add(d);
      batch.async_deriveds.set(effect2, d);
    }
    const handler = (value, error = void 0) => {
      if (dev_fallback_default) {
        reactivity_loss_tracker = null;
      }
      decrement_pending?.();
      deferreds.delete(d);
      if (error === OBSOLETE) return;
      batch.activate();
      if (error) {
        signal.f |= ERROR_VALUE;
        internal_set(signal, error);
      } else {
        if ((signal.f & ERROR_VALUE) !== 0) {
          signal.f ^= ERROR_VALUE;
        }
        if (
          dev_fallback_default &&
          location !== void 0 &&
          !signal.equals(value)
        ) {
          recent_async_deriveds.add(signal);
          setTimeout(() => {
            if (
              recent_async_deriveds.has(signal) &&
              (effect2.f & DESTROYED) === 0
            ) {
              await_waterfall(
                /** @type {string} */
                signal.label,
                location,
              );
              recent_async_deriveds.delete(signal);
            }
          });
        }
        internal_set(signal, value);
      }
      batch.deactivate();
    };
    d.promise.then(handler, (e) => handler(null, e || "unknown"));
  });
  teardown(() => {
    for (const d of deferreds) {
      d.reject(OBSOLETE);
    }
  });
  if (dev_fallback_default) {
    signal.f |= ASYNC;
  }
  return new Promise((fulfil) => {
    function next2(p) {
      function go() {
        if (p === promise3) {
          fulfil(signal);
        } else {
          next2(promise3);
        }
      }
      p.then(go, go);
    }
    next2(promise3);
  });
}
// @__NO_SIDE_EFFECTS__
function user_derived(fn2) {
  const d = /* @__PURE__ */ derived(fn2);
  if (!async_mode_flag) push_reaction_value(d);
  return d;
}
// @__NO_SIDE_EFFECTS__
function derived_safe_equal(fn2) {
  const signal = /* @__PURE__ */ derived(fn2);
  signal.equals = safe_equals;
  return signal;
}
function destroy_derived_effects(derived3) {
  var effects = derived3.effects;
  if (effects !== null) {
    derived3.effects = null;
    for (var i = 0; i < effects.length; i += 1) {
      destroy_effect(
        /** @type {Effect} */
        effects[i],
      );
    }
  }
}
var stack = [];
function execute_derived(derived3) {
  var value;
  var prev_active_effect = active_effect;
  var parent = derived3.parent;
  if (
    !is_destroying_effect &&
    parent !== null &&
    derived3.v !== UNINITIALIZED && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
    (parent.f & (DESTROYED | INERT)) !== 0
  ) {
    derived_inert();
    return derived3.v;
  }
  set_active_effect(parent);
  if (dev_fallback_default) {
    let prev_eager_effects = eager_effects;
    set_eager_effects(/* @__PURE__ */ new Set());
    try {
      if (includes.call(stack, derived3)) {
        derived_references_self();
      }
      stack.push(derived3);
      destroy_derived_effects(derived3);
      value = update_reaction(derived3);
    } finally {
      set_active_effect(prev_active_effect);
      set_eager_effects(prev_eager_effects);
      stack.pop();
    }
  } else {
    try {
      destroy_derived_effects(derived3);
      value = update_reaction(derived3);
    } finally {
      set_active_effect(prev_active_effect);
    }
  }
  return value;
}
function update_derived(derived3) {
  var value = execute_derived(derived3);
  if (!derived3.equals(value)) {
    derived3.wv = increment_write_version();
    if (!current_batch?.is_fork || derived3.deps === null) {
      if (current_batch !== null) {
        current_batch.capture(derived3, value, true);
        previous_batch?.capture(derived3, value, true);
      } else {
        derived3.v = value;
      }
      if (derived3.deps === null) {
        set_signal_status(derived3, CLEAN);
        return;
      }
    }
  }
  if (is_destroying_effect) {
    return;
  }
  if (batch_values !== null) {
    if (effect_tracking() || current_batch?.is_fork) {
      batch_values.set(derived3, value);
    }
  } else {
    update_derived_status(derived3);
  }
}
function freeze_derived_effects(derived3) {
  if (derived3.effects === null) return;
  for (const e of derived3.effects) {
    if (e.teardown || e.ac) {
      e.teardown?.();
      if (e.ac !== null) {
        without_reactive_context(() => {
          e.ac.abort(STALE_REACTION);
          e.ac = null;
        });
      }
      if (e.fn !== null) e.teardown = noop;
      remove_reactions(e, 0);
      destroy_effect_children(e);
    }
  }
}
function unfreeze_derived_effects(derived3) {
  if (derived3.effects === null) return;
  for (const e of derived3.effects) {
    if (e.teardown && e.fn !== null) {
      update_effect(e);
    }
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var first_batch = null;
var last_batch = null;
var current_batch = null;
var previous_batch = null;
var batch_values = null;
var last_scheduled_effect = null;
var is_flushing_sync = false;
var is_processing = false;
var collected_effects = null;
var legacy_updates = null;
var flush_count = 0;
var source_stacks = /* @__PURE__ */ new Set();
var uid = 1;
var Batch = class _Batch {
  id = uid++;
  /** True as soon as `#process` was called */
  #started = false;
  linked = true;
  /** @type {Batch | null} */
  #prev = null;
  /** @type {Batch | null} */
  #next = null;
  /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
  async_deriveds = /* @__PURE__ */ new Map();
  /**
   * The current values of any signals that are updated in this batch.
   * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
   * They keys of this map are identical to `this.#previous`
   * @type {Map<Value, [any, boolean]>}
   */
  current = /* @__PURE__ */ new Map();
  /**
   * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
   * They keys of this map are identical to `this.#current`
   * @type {Map<Value, any>}
   */
  previous = /* @__PURE__ */ new Map();
  /**
   * When the batch is committed (and the DOM is updated), we need to remove old branches
   * and append new ones by calling the functions added inside (if/each/key/etc) blocks
   * @type {Set<(batch: Batch) => void>}
   */
  #commit_callbacks = /* @__PURE__ */ new Set();
  /**
   * If a fork is discarded, we need to destroy any effects that are no longer needed
   * @type {Set<(batch: Batch) => void>}
   */
  #discard_callbacks = /* @__PURE__ */ new Set();
  /**
   * The number of async effects that are currently in flight
   */
  #pending = 0;
  /**
   * Async effects that are currently in flight, _not_ inside a pending boundary
   * @type {Map<Effect, number>}
   */
  #blocking_pending = /* @__PURE__ */ new Map();
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #deferred = null;
  /**
   * Effects that were scheduled in this batch but not yet 'resolved' into the
   * root effects that need to be flushed. Resolving — the upwards traversal that
   * marks the path to each effect on the shared effect tree (see #resolve) — is
   * deferred until the batch is processed, so that the markers are created and
   * consumed within a single traversal. Scheduling into other batches (which can
   * happen concurrently, e.g. while a batch is committed) can therefore never
   * observe (and be confused by) this batch's markers.
   * May contain duplicates — deduplication happens during resolving
   * @type {Effect[]}
   */
  #scheduled = [];
  /**
   * Effects created while this batch was active.
   * @type {Effect[]}
   */
  #new_effects = [];
  /**
   * Deferred effects (which run after async work has completed) that are DIRTY
   * @type {Set<Effect>}
   */
  #dirty_effects = /* @__PURE__ */ new Set();
  /**
   * Deferred effects that are MAYBE_DIRTY
   * @type {Set<Effect>}
   */
  #maybe_dirty_effects = /* @__PURE__ */ new Set();
  /**
   * A map of branches that still exist, but will be destroyed when this batch
   * is committed — we skip over these during `process`.
   * The value contains child effects that were dirty/maybe_dirty before being reset,
   * so they can be rescheduled if the branch survives.
   * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
   */
  #skipped_branches = /* @__PURE__ */ new Map();
  /**
   * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
   * @type {Set<Effect>}
   */
  #unskipped_branches = /* @__PURE__ */ new Set();
  is_fork = false;
  #decrement_queued = false;
  constructor() {
    if (last_batch === null) {
      first_batch = last_batch = this;
    } else {
      last_batch.#next = this;
      this.#prev = last_batch;
    }
    last_batch = this;
  }
  #is_deferred() {
    if (this.is_fork) return true;
    for (const effect2 of this.#blocking_pending.keys()) {
      var e = effect2;
      var skipped = false;
      while (e.parent !== null) {
        if (this.#skipped_branches.has(e)) {
          skipped = true;
          break;
        }
        e = e.parent;
      }
      if (!skipped) {
        return true;
      }
    }
    return false;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(effect2) {
    if (!this.#skipped_branches.has(effect2)) {
      this.#skipped_branches.set(effect2, { d: [], m: [] });
    }
    this.#unskipped_branches.delete(effect2);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(effect2, callback2 = (e) => this.schedule(e)) {
    var tracked = this.#skipped_branches.get(effect2);
    if (tracked) {
      this.#skipped_branches.delete(effect2);
      for (var e of tracked.d) {
        set_signal_status(e, DIRTY);
        callback2(e);
      }
      for (e of tracked.m) {
        set_signal_status(e, MAYBE_DIRTY);
        callback2(e);
      }
    }
    this.#unskipped_branches.add(effect2);
  }
  /**
   * Convert the effects that were scheduled in this batch into the root effects
   * that need to be traversed, marking the path to each effect (by clearing the
   * `CLEAN` flag on ancestor branches) so that the traversal can find them.
   * This happens right before traversal rather than at scheduling time, so that
   * the markers left on the (shared) effect tree are created and consumed within
   * a single traversal — scheduling into other batches can never observe them
   * @returns {Effect[]}
   */
  #resolve() {
    var roots = [];
    for (const effect2 of this.#scheduled) {
      if (
        (effect2.f & DESTROYED) !== 0 ||
        (effect2.f & (DIRTY | MAYBE_DIRTY)) === 0
      )
        continue;
      var e = effect2;
      var covered = false;
      while (e.parent !== null) {
        e = e.parent;
        var flags2 = e.f;
        if ((flags2 & (ROOT_EFFECT | BRANCH_EFFECT)) !== 0) {
          if ((flags2 & CLEAN) === 0) {
            covered = true;
            break;
          }
          e.f ^= CLEAN;
        }
      }
      if (!covered) {
        roots.push(e);
      }
    }
    this.#scheduled = [];
    return roots;
  }
  #process() {
    this.#started = true;
    if (dev_fallback_default) {
      for (const value of this.current.keys()) {
        source_stacks.add(value);
      }
    }
    for (const e of this.#dirty_effects) {
      this.#maybe_dirty_effects.delete(e);
      set_signal_status(e, DIRTY);
      this.schedule(e);
    }
    for (const e of this.#maybe_dirty_effects) {
      set_signal_status(e, MAYBE_DIRTY);
      this.schedule(e);
    }
    this.apply();
    var effects = (collected_effects = []);
    var render_effects = [];
    var updates = (legacy_updates = []);
    while (this.#scheduled.length > 0) {
      if (flush_count++ > 1e3) {
        this.#unlink();
        infinite_loop_guard();
      }
      for (const root4 of this.#resolve()) {
        try {
          this.#traverse(root4, effects, render_effects);
        } catch (e) {
          reset_all(root4);
          if (!this.#is_deferred()) this.discard();
          throw e;
        }
      }
    }
    current_batch = null;
    if (updates.length > 0) {
      var batch = _Batch.ensure();
      for (const e of updates) {
        batch.schedule(e);
      }
    }
    collected_effects = null;
    legacy_updates = null;
    if (this.#is_deferred()) {
      this.#defer_effects(render_effects);
      this.#defer_effects(effects);
      for (const [e, t] of this.#skipped_branches) {
        reset_branch(e, t);
      }
      if (updates.length > 0) {
        /** @type {unknown} */
        current_batch.#process();
      }
      return;
    }
    const earlier_batch = this.#find_earlier_batch();
    if (earlier_batch) {
      this.#defer_effects(render_effects);
      this.#defer_effects(effects);
      earlier_batch.#merge(this);
      return;
    }
    this.#dirty_effects.clear();
    this.#maybe_dirty_effects.clear();
    for (const fn2 of this.#commit_callbacks) fn2(this);
    this.#commit_callbacks.clear();
    previous_batch = this;
    flush_queued_effects(render_effects);
    flush_queued_effects(effects);
    previous_batch = null;
    this.#deferred?.resolve();
    var next_batch =
      /** @type {Batch | null} */
      /** @type {unknown} */
      current_batch;
    if (
      this.#pending === 0 &&
      (this.#scheduled.length === 0 || next_batch !== null)
    ) {
      this.#unlink();
      if (async_mode_flag) {
        this.#commit();
        current_batch = next_batch;
      }
    }
    if (this.#scheduled.length > 0) {
      if (next_batch !== null) {
        for (const e of this.#scheduled) {
          next_batch.#scheduled.push(e);
        }
        this.#scheduled = [];
      } else {
        next_batch = this;
      }
    }
    if (next_batch !== null) {
      old_values.clear();
      next_batch.#process();
    }
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   */
  #traverse(root4, effects, render_effects) {
    root4.f ^= CLEAN;
    var effect2 = root4.first;
    while (effect2 !== null) {
      var flags2 = effect2.f;
      var is_branch = (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) !== 0;
      var is_skippable_branch = is_branch && (flags2 & CLEAN) !== 0;
      var skip =
        is_skippable_branch ||
        (flags2 & INERT) !== 0 ||
        this.#skipped_branches.has(effect2);
      if (!skip && effect2.fn !== null) {
        if (is_branch) {
          effect2.f ^= CLEAN;
        } else if ((flags2 & EFFECT) !== 0) {
          effects.push(effect2);
        } else if (
          async_mode_flag &&
          (flags2 & (RENDER_EFFECT | MANAGED_EFFECT)) !== 0
        ) {
          render_effects.push(effect2);
        } else if (is_dirty(effect2)) {
          if ((flags2 & BLOCK_EFFECT) !== 0)
            this.#maybe_dirty_effects.add(effect2);
          update_effect(effect2);
        }
        var child2 = effect2.first;
        if (child2 !== null) {
          effect2 = child2;
          continue;
        }
      }
      while (effect2 !== null) {
        var next2 = effect2.next;
        if (next2 !== null) {
          effect2 = next2;
          break;
        }
        effect2 = effect2.parent;
      }
    }
  }
  #find_earlier_batch() {
    var batch = this.#prev;
    while (batch !== null) {
      if (!batch.is_fork) {
        for (const [value, [, is_derived]] of this.current) {
          if (batch.current.has(value) && !is_derived) {
            return batch;
          }
        }
      }
      batch = batch.#prev;
    }
    return null;
  }
  /**
   * @param {Batch} batch
   */
  #merge(batch) {
    for (const [source2, value] of batch.current) {
      if (!this.previous.has(source2) && batch.previous.has(source2)) {
        this.previous.set(source2, batch.previous.get(source2));
      }
      this.current.set(source2, value);
    }
    for (const [effect2, deferred2] of batch.async_deriveds) {
      const d = this.async_deriveds.get(effect2);
      if (d) deferred2.promise.then(d.resolve).catch(d.reject);
    }
    batch.async_deriveds.clear();
    this.transfer_effects(batch.#dirty_effects, batch.#maybe_dirty_effects);
    const mark = (value) => {
      var reactions = value.reactions;
      if (reactions === null) return;
      if (
        (value.f & DERIVED) !== 0 &&
        (value.f & (DIRTY | MAYBE_DIRTY)) === 0
      ) {
        return;
      }
      for (const reaction of reactions) {
        var flags2 = reaction.f;
        if ((flags2 & DERIVED) !== 0) {
          mark(
            /** @type {Derived} */
            reaction,
          );
        } else {
          var effect2 =
            /** @type {Effect} */
            reaction;
          if (
            flags2 & (ASYNC | BLOCK_EFFECT) &&
            !this.async_deriveds.has(effect2)
          ) {
            this.#maybe_dirty_effects.delete(effect2);
            set_signal_status(effect2, DIRTY);
            this.schedule(effect2);
          }
        }
      }
    };
    for (const source2 of this.current.keys()) {
      mark(source2);
    }
    this.oncommit(() => batch.discard());
    batch.#unlink();
    current_batch = this;
    this.#process();
  }
  /**
   * @param {Effect[]} effects
   */
  #defer_effects(effects) {
    for (var i = 0; i < effects.length; i += 1) {
      defer_effect(effects[i], this.#dirty_effects, this.#maybe_dirty_effects);
    }
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(source2, value, is_derived = false) {
    if (source2.v !== UNINITIALIZED && !this.previous.has(source2)) {
      this.previous.set(source2, source2.v);
    }
    if ((source2.f & ERROR_VALUE) === 0) {
      this.current.set(source2, [value, is_derived]);
      batch_values?.set(source2, value);
    }
    if (!this.is_fork) {
      source2.v = value;
    }
  }
  activate() {
    current_batch = this;
  }
  deactivate() {
    current_batch = null;
    batch_values = null;
  }
  flush() {
    try {
      if (dev_fallback_default) {
        source_stacks.clear();
      }
      is_processing = true;
      current_batch = this;
      this.#process();
    } finally {
      flush_count = 0;
      last_scheduled_effect = null;
      collected_effects = null;
      legacy_updates = null;
      is_processing = false;
      current_batch = null;
      batch_values = null;
      old_values.clear();
      if (dev_fallback_default) {
        for (const source2 of source_stacks) {
          source2.updated = null;
        }
      }
    }
  }
  discard() {
    for (const fn2 of this.#discard_callbacks) fn2(this);
    this.#discard_callbacks.clear();
    for (const deferred2 of this.async_deriveds.values()) {
      deferred2.reject(OBSOLETE);
    }
    this.#unlink();
    this.#deferred?.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(effect2) {
    this.#new_effects.push(effect2);
  }
  #commit() {
    for (let batch = first_batch; batch !== null; batch = batch.#next) {
      var is_earlier = batch.id < this.id;
      var sources = [];
      for (const [source3, [value, is_derived]] of this.current) {
        if (batch.current.has(source3)) {
          var batch_value =
            /** @type {[any, boolean]} */
            batch.current.get(source3)[0];
          if (is_earlier && value !== batch_value) {
            batch.current.set(source3, [value, is_derived]);
          } else {
            continue;
          }
        }
        sources.push(source3);
      }
      if (is_earlier) {
        for (const [effect2, deferred2] of this.async_deriveds) {
          const d = batch.async_deriveds.get(effect2);
          if (d) deferred2.promise.then(d.resolve).catch(d.reject);
        }
      }
      var current = [...batch.current.keys()].filter(
        (source3) =>
          !(/** @type {[any, boolean]} */ batch.current.get(source3)[1]),
      );
      if (!batch.#started || current.length === 0) continue;
      var others = current.filter((source3) => !this.current.has(source3));
      if (others.length === 0) {
        if (is_earlier) {
          batch.discard();
        }
      } else if (sources.length > 0) {
        if (dev_fallback_default && !batch.#decrement_queued) {
          invariant(
            batch.#scheduled.length === 0,
            "Batch has scheduled effects",
          );
        }
        if (is_earlier) {
          for (const unskipped of this.#unskipped_branches) {
            batch.unskip_effect(unskipped, (e) => {
              if ((e.f & (BLOCK_EFFECT | ASYNC)) !== 0) {
                batch.schedule(e);
              } else {
                batch.#defer_effects([e]);
              }
            });
          }
        }
        batch.activate();
        var marked = /* @__PURE__ */ new Set();
        var checked = /* @__PURE__ */ new Map();
        for (var source2 of sources) {
          mark_effects(source2, others, marked, checked);
        }
        checked = /* @__PURE__ */ new Map();
        var current_unequal = [...batch.current]
          .filter(([c, v1]) => {
            const v2 = this.current.get(c);
            if (!v2) return true;
            return v2[0] !== v1[0] || v2[1] !== v1[1];
          })
          .map(([c]) => c);
        if (current_unequal.length > 0) {
          for (const effect2 of this.#new_effects) {
            if (
              (effect2.f & (DESTROYED | INERT | EAGER_EFFECT)) === 0 &&
              depends_on(effect2, current_unequal, checked)
            ) {
              if ((effect2.f & (ASYNC | BLOCK_EFFECT)) !== 0) {
                set_signal_status(effect2, DIRTY);
                batch.schedule(effect2);
              } else {
                batch.#dirty_effects.add(effect2);
              }
            }
          }
        }
        if (batch.#scheduled.length > 0 && !batch.#decrement_queued) {
          batch.apply();
          for (var root4 of batch.#resolve()) {
            batch.#traverse(root4, [], []);
          }
        }
        batch.deactivate();
      }
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(blocking, effect2) {
    this.#pending += 1;
    if (blocking) {
      let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
      this.#blocking_pending.set(effect2, blocking_pending_count + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(blocking, effect2) {
    this.#pending -= 1;
    if (blocking) {
      let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
      if (blocking_pending_count === 1) {
        this.#blocking_pending.delete(effect2);
      } else {
        this.#blocking_pending.set(effect2, blocking_pending_count - 1);
      }
    }
    if (this.#decrement_queued) return;
    this.#decrement_queued = true;
    queue_micro_task(() => {
      this.#decrement_queued = false;
      if (this.linked) {
        this.flush();
      }
    });
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(dirty_effects, maybe_dirty_effects) {
    for (const e of dirty_effects) {
      this.#dirty_effects.add(e);
    }
    for (const e of maybe_dirty_effects) {
      this.#maybe_dirty_effects.add(e);
    }
    dirty_effects.clear();
    maybe_dirty_effects.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(fn2) {
    this.#commit_callbacks.add(fn2);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(fn2) {
    this.#discard_callbacks.add(fn2);
  }
  settled() {
    return (this.#deferred ??= deferred()).promise;
  }
  static ensure() {
    if (current_batch === null) {
      const batch = (current_batch = new _Batch());
      if (!is_processing && !is_flushing_sync) {
        queue_micro_task(() => {
          if (!batch.#started) {
            batch.flush();
          }
        });
      }
    }
    return current_batch;
  }
  apply() {
    if (
      !async_mode_flag ||
      (!this.is_fork && this.#prev === null && this.#next === null)
    ) {
      batch_values = null;
      return;
    }
    batch_values = /* @__PURE__ */ new Map();
    for (const [source2, [value]] of this.current) {
      batch_values.set(source2, value);
    }
    for (let batch = first_batch; batch !== null; batch = batch.#next) {
      if (batch === this || batch.is_fork) continue;
      var intersects = false;
      if (batch.id < this.id) {
        for (const [source2, [, is_derived]] of batch.current) {
          if (is_derived) continue;
          if (this.current.has(source2)) {
            intersects = true;
            break;
          }
        }
      }
      if (!intersects) {
        for (const [source2, previous] of batch.previous) {
          if (!batch_values.has(source2)) {
            batch_values.set(source2, previous);
          }
        }
      }
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(effect2) {
    last_scheduled_effect = effect2;
    if (
      effect2.b?.is_pending &&
      (effect2.f & (EFFECT | RENDER_EFFECT | MANAGED_EFFECT)) !== 0 &&
      (effect2.f & REACTION_RAN) === 0
    ) {
      effect2.b.defer_effect(effect2);
      return;
    }
    this.#scheduled.push(effect2);
  }
  #unlink() {
    if (!this.linked) return;
    var prev = this.#prev;
    var next2 = this.#next;
    if (prev === null) {
      first_batch = next2;
    } else {
      prev.#next = next2;
    }
    if (next2 === null) {
      last_batch = prev;
    } else {
      next2.#prev = prev;
    }
    this.linked = false;
  }
};
function flushSync(fn2) {
  var was_flushing_sync = is_flushing_sync;
  var prev_previous_batch = previous_batch;
  previous_batch = null;
  is_flushing_sync = true;
  try {
    var result2;
    if (fn2) {
      flushSync();
      result2 = fn2();
    }
    while (true) {
      flush_tasks();
      if (current_batch === null) {
        return (
          /** @type {T} */
          result2
        );
      }
      current_batch.flush();
    }
  } finally {
    is_flushing_sync = was_flushing_sync;
    previous_batch = prev_previous_batch;
  }
}
function infinite_loop_guard() {
  if (dev_fallback_default) {
    var updates = /* @__PURE__ */ new Map();
    for (const source2 of /** @type {Batch} */
    current_batch.current.keys()) {
      for (const [stack2, update2] of source2.updated ?? []) {
        var entry = updates.get(stack2);
        if (!entry) {
          entry = { error: update2.error, count: 0 };
          updates.set(stack2, entry);
        }
        entry.count += update2.count;
      }
    }
    for (const update2 of updates.values()) {
      if (update2.error) {
        console.error(update2.error);
      }
    }
  }
  try {
    effect_update_depth_exceeded();
  } catch (error) {
    if (dev_fallback_default) {
      define_property(error, "stack", { value: "" });
    }
    invoke_error_boundary(error, last_scheduled_effect);
  }
}
var eager_block_effects = null;
function flush_queued_effects(effects) {
  var length = effects.length;
  if (length === 0) return;
  var i = 0;
  while (i < length) {
    var effect2 = effects[i++];
    if ((effect2.f & (DESTROYED | INERT)) === 0 && is_dirty(effect2)) {
      eager_block_effects = /* @__PURE__ */ new Set();
      update_effect(effect2);
      if (
        effect2.deps === null &&
        effect2.first === null &&
        effect2.nodes === null &&
        effect2.teardown === null &&
        effect2.ac === null
      ) {
        unlink_effect(effect2);
      }
      if (eager_block_effects?.size > 0) {
        old_values.clear();
        for (const e of eager_block_effects) {
          if ((e.f & (DESTROYED | INERT)) !== 0) continue;
          const ordered_effects = [e];
          let ancestor = e.parent;
          while (ancestor !== null) {
            if (eager_block_effects.has(ancestor)) {
              eager_block_effects.delete(ancestor);
              ordered_effects.push(ancestor);
            }
            ancestor = ancestor.parent;
          }
          for (let j = ordered_effects.length - 1; j >= 0; j--) {
            const e2 = ordered_effects[j];
            if ((e2.f & (DESTROYED | INERT)) !== 0) continue;
            update_effect(e2);
          }
        }
        eager_block_effects.clear();
      }
    }
  }
  eager_block_effects = null;
}
function mark_effects(value, sources, marked, checked) {
  if (marked.has(value)) return;
  marked.add(value);
  if (value.reactions !== null) {
    for (const reaction of value.reactions) {
      const flags2 = reaction.f;
      if ((flags2 & DERIVED) !== 0) {
        mark_effects(
          /** @type {Derived} */
          reaction,
          sources,
          marked,
          checked,
        );
      } else if (
        (flags2 & (ASYNC | BLOCK_EFFECT)) !== 0 &&
        (flags2 & DIRTY) === 0 &&
        depends_on(reaction, sources, checked)
      ) {
        set_signal_status(reaction, DIRTY);
        schedule_effect(
          /** @type {Effect} */
          reaction,
        );
      }
    }
  }
}
function depends_on(reaction, sources, checked) {
  const depends = checked.get(reaction);
  if (depends !== void 0) return depends;
  if (reaction.deps !== null) {
    for (const dep of reaction.deps) {
      if (includes.call(sources, dep)) {
        return true;
      }
      if (
        (dep.f & DERIVED) !== 0 &&
        depends_on(
          /** @type {Derived} */
          dep,
          sources,
          checked,
        )
      ) {
        checked.set(
          /** @type {Derived} */
          dep,
          true,
        );
        return true;
      }
    }
  }
  checked.set(reaction, false);
  return false;
}
function schedule_effect(effect2) {
  current_batch.schedule(effect2);
}
function reset_branch(effect2, tracked) {
  if ((effect2.f & BRANCH_EFFECT) !== 0 && (effect2.f & CLEAN) !== 0) {
    return;
  }
  if ((effect2.f & DIRTY) !== 0) {
    tracked.d.push(effect2);
  } else if ((effect2.f & MAYBE_DIRTY) !== 0) {
    tracked.m.push(effect2);
  }
  set_signal_status(effect2, CLEAN);
  var e = effect2.first;
  while (e !== null) {
    reset_branch(e, tracked);
    e = e.next;
  }
}
function reset_all(effect2) {
  set_signal_status(effect2, CLEAN);
  var e = effect2.first;
  while (e !== null) {
    reset_all(e);
    e = e.next;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/sources.js
var eager_effects = /* @__PURE__ */ new Set();
var old_values = /* @__PURE__ */ new Map();
function set_eager_effects(v) {
  eager_effects = v;
}
var eager_effects_deferred = false;
function set_eager_effects_deferred() {
  eager_effects_deferred = true;
}
function source(v, stack2) {
  var signal = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v,
    reactions: null,
    equals,
    rv: 0,
    wv: 0,
  };
  if (dev_fallback_default && tracing_mode_flag) {
    signal.created = stack2 ?? get_error("created at");
    signal.updated = null;
    signal.set_during_effect = false;
    signal.trace = null;
  }
  return signal;
}
// @__NO_SIDE_EFFECTS__
function state(v, stack2) {
  const s = source(v, stack2);
  push_reaction_value(s);
  return s;
}
// @__NO_SIDE_EFFECTS__
function mutable_source(initial_value, immutable = false, trackable = true) {
  const s = source(initial_value);
  if (!immutable) {
    s.equals = safe_equals;
  }
  if (
    legacy_mode_flag &&
    trackable &&
    component_context !== null &&
    component_context.l !== null
  ) {
    (component_context.l.s ??= []).push(s);
  }
  return s;
}
function set(source2, value, should_proxy = false) {
  if (
    active_reaction !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
    // to ensure we error if state is set inside an inspect effect
    (!untracking || (active_reaction.f & EAGER_EFFECT) !== 0) &&
    is_runes() &&
    (active_reaction.f & (DERIVED | BLOCK_EFFECT | ASYNC | EAGER_EFFECT)) !==
      0 &&
    (current_sources === null || !current_sources.has(source2))
  ) {
    state_unsafe_mutation();
  }
  let new_value = should_proxy ? proxy(value) : value;
  if (dev_fallback_default) {
    tag_proxy(
      new_value,
      /** @type {string} */
      source2.label,
    );
  }
  return internal_set(source2, new_value, legacy_updates);
}
var seen = null;
var count_deps = 0;
function internal_set(source2, value, updated_during_traversal = null) {
  if (!source2.equals(value)) {
    if (is_destroying_effect) {
      old_values.set(source2, value);
    } else if (!old_values.has(source2)) {
      old_values.set(source2, source2.v);
    }
    var batch = Batch.ensure();
    batch.capture(source2, value);
    if (dev_fallback_default) {
      if (tracing_mode_flag || active_effect !== null) {
        source2.updated ??= /* @__PURE__ */ new Map();
        const count = (source2.updated.get("")?.count ?? 0) + 1;
        source2.updated.set("", {
          error:
            /** @type {any} */
            null,
          count,
        });
        if (tracing_mode_flag || count > 5) {
          const error = get_error("updated at");
          if (error !== null) {
            let entry = source2.updated.get(error.stack);
            if (!entry) {
              entry = { error, count: 0 };
              source2.updated.set(error.stack, entry);
            }
            entry.count++;
          }
        }
      }
      if (active_effect !== null) {
        source2.set_during_effect = true;
      }
    }
    if ((source2.f & DERIVED) !== 0) {
      const derived3 =
        /** @type {Derived} */
        source2;
      if ((source2.f & DIRTY) !== 0) {
        execute_derived(derived3);
      }
      if (batch_values === null) {
        update_derived_status(derived3);
      }
    }
    source2.wv = increment_write_version();
    seen = null;
    count_deps = 0;
    mark_reactions(source2, DIRTY, updated_during_traversal);
    seen = null;
    if (
      is_runes() &&
      active_effect !== null &&
      (active_effect.f & CLEAN) !== 0 &&
      (active_effect.f & (BRANCH_EFFECT | ROOT_EFFECT)) === 0
    ) {
      if (untracked_writes === null) {
        set_untracked_writes([source2]);
      } else {
        untracked_writes.push(source2);
      }
    }
    if (!batch.is_fork && eager_effects.size > 0 && !eager_effects_deferred) {
      flush_eager_effects();
    }
  }
  return value;
}
function flush_eager_effects() {
  eager_effects_deferred = false;
  for (const effect2 of eager_effects) {
    if ((effect2.f & CLEAN) !== 0) {
      set_signal_status(effect2, MAYBE_DIRTY);
    }
    let dirty;
    try {
      dirty = is_dirty(effect2);
    } catch {
      dirty = true;
    }
    if (dirty) {
      update_effect(effect2);
    }
  }
  eager_effects.clear();
}
function increment(source2) {
  set(source2, source2.v + 1);
}
function mark_reactions(signal, status, updated_during_traversal) {
  var reactions = signal.reactions;
  if (reactions === null) return;
  var runes = is_runes();
  var length = reactions.length;
  count_deps += length;
  if (count_deps > 1e5 && seen === null) seen = /* @__PURE__ */ new Set();
  if (seen !== null) {
    if (seen.has(signal)) return;
    seen.add(signal);
  }
  for (var i = 0; i < length; i++) {
    var reaction = reactions[i];
    var flags2 = reaction.f;
    if (!runes && reaction === active_effect) continue;
    var not_dirty = (flags2 & DIRTY) === 0;
    if (not_dirty) {
      set_signal_status(reaction, status);
    }
    if ((flags2 & EAGER_EFFECT) !== 0) {
      eager_effects.add(
        /** @type {Effect} */
        reaction,
      );
    } else if ((flags2 & DERIVED) !== 0) {
      var derived3 =
        /** @type {Derived} */
        reaction;
      batch_values?.delete(derived3);
      mark_reactions(derived3, MAYBE_DIRTY, updated_during_traversal);
    } else if (not_dirty) {
      var effect2 =
        /** @type {Effect} */
        reaction;
      if ((flags2 & BLOCK_EFFECT) !== 0 && eager_block_effects !== null) {
        eager_block_effects.add(effect2);
      }
      if (updated_during_traversal !== null) {
        updated_during_traversal.push(effect2);
      } else {
        schedule_effect(effect2);
      }
    }
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/proxy.js
var regex_is_valid_identifier = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;
function proxy(value) {
  if (
    typeof value !== "object" ||
    value === null ||
    STATE_SYMBOL in value ||
    COMPONENT_SYMBOL in value
  ) {
    return value;
  }
  const prototype = get_prototype_of(value);
  if (prototype !== object_prototype && prototype !== array_prototype) {
    return value;
  }
  var sources = /* @__PURE__ */ new Map();
  var is_proxied_array = is_array(value);
  var version = state(0);
  var stack2 =
    dev_fallback_default && tracing_mode_flag ? get_error("created at") : null;
  var parent_version = update_version;
  var with_parent = (fn2) => {
    if (update_version === parent_version) {
      return fn2();
    }
    var reaction = active_reaction;
    var version2 = update_version;
    set_active_reaction(null);
    set_update_version(parent_version);
    var result2 = fn2();
    set_active_reaction(reaction);
    set_update_version(version2);
    return result2;
  };
  if (is_proxied_array) {
    sources.set(
      "length",
      state(
        /** @type {any[]} */
        value.length,
        stack2,
      ),
    );
    if (dev_fallback_default) {
      value =
        /** @type {any} */
        inspectable_array(
          /** @type {any[]} */
          value,
        );
    }
  }
  var path = "";
  let updating = false;
  function update_path(new_path) {
    if (updating) return;
    updating = true;
    path = new_path;
    tag(version, `${path} version`);
    for (const [prop2, source2] of sources) {
      tag(source2, get_label(path, prop2));
    }
    updating = false;
  }
  return new Proxy(
    /** @type {any} */
    value,
    {
      defineProperty(_, prop2, descriptor) {
        if (
          !("value" in descriptor) ||
          descriptor.configurable === false ||
          descriptor.enumerable === false ||
          descriptor.writable === false
        ) {
          state_descriptors_fixed();
        }
        var s = sources.get(prop2);
        if (s === void 0) {
          with_parent(() => {
            var s2 = state(descriptor.value, stack2);
            sources.set(prop2, s2);
            if (dev_fallback_default && typeof prop2 === "string") {
              tag(s2, get_label(path, prop2));
            }
            return s2;
          });
        } else {
          set(s, descriptor.value, true);
        }
        return true;
      },
      deleteProperty(target, prop2) {
        var s = sources.get(prop2);
        if (s === void 0) {
          if (prop2 in target) {
            const s2 = with_parent(() => state(UNINITIALIZED, stack2));
            sources.set(prop2, s2);
            increment(version);
            if (dev_fallback_default) {
              tag(s2, get_label(path, prop2));
            }
          }
        } else {
          set(s, UNINITIALIZED);
          increment(version);
        }
        return true;
      },
      get(target, prop2, receiver) {
        if (prop2 === STATE_SYMBOL) {
          return value;
        }
        if (dev_fallback_default && prop2 === PROXY_PATH_SYMBOL) {
          return update_path;
        }
        var s = sources.get(prop2);
        var exists = prop2 in target;
        if (
          s === void 0 &&
          (!exists || get_descriptor(target, prop2)?.writable)
        ) {
          s = with_parent(() => {
            var p = proxy(exists ? target[prop2] : UNINITIALIZED);
            var s2 = state(p, stack2);
            if (dev_fallback_default) {
              tag(s2, get_label(path, prop2));
            }
            return s2;
          });
          sources.set(prop2, s);
        }
        if (s !== void 0) {
          var v = get(s);
          return v === UNINITIALIZED ? void 0 : v;
        }
        return Reflect.get(target, prop2, receiver);
      },
      getOwnPropertyDescriptor(target, prop2) {
        this.has?.(target, prop2);
        var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
        var s = sources.get(prop2);
        if (s !== void 0) {
          var value2 = get(s);
          if (value2 === UNINITIALIZED) {
            return void 0;
          }
          if (descriptor && "value" in descriptor) {
            descriptor.value = value2;
          } else {
            return {
              enumerable: true,
              configurable: true,
              value: value2,
              writable: true,
            };
          }
        }
        return descriptor;
      },
      has(target, prop2) {
        if (prop2 === STATE_SYMBOL) {
          return true;
        }
        var s = sources.get(prop2);
        var has =
          (s !== void 0 && s.v !== UNINITIALIZED) || Reflect.has(target, prop2);
        if (
          s !== void 0 ||
          (active_effect !== null &&
            (!has || get_descriptor(target, prop2)?.writable))
        ) {
          if (s === void 0) {
            s = with_parent(() => {
              var p = has ? proxy(target[prop2]) : UNINITIALIZED;
              var s2 = state(p, stack2);
              if (dev_fallback_default) {
                tag(s2, get_label(path, prop2));
              }
              return s2;
            });
            sources.set(prop2, s);
          }
          var value2 = get(s);
          if (value2 === UNINITIALIZED) {
            return false;
          }
        }
        return has;
      },
      set(target, prop2, value2, receiver) {
        var s = sources.get(prop2);
        var has = prop2 in target;
        if (is_proxied_array && prop2 === "length") {
          for (var i = value2; i < /** @type {Source<number>} */ s.v; i += 1) {
            var other_s = sources.get(i + "");
            if (other_s !== void 0) {
              set(other_s, UNINITIALIZED);
            } else if (i in target) {
              other_s = with_parent(() => state(UNINITIALIZED, stack2));
              sources.set(i + "", other_s);
              if (dev_fallback_default) {
                tag(other_s, get_label(path, i));
              }
            }
          }
        }
        if (s === void 0) {
          if (!has || get_descriptor(target, prop2)?.writable) {
            s = with_parent(() => state(void 0, stack2));
            if (dev_fallback_default) {
              tag(s, get_label(path, prop2));
            }
            set(s, proxy(value2));
            sources.set(prop2, s);
          }
        } else {
          has = s.v !== UNINITIALIZED;
          var p = with_parent(() => proxy(value2));
          set(s, p);
        }
        var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
        if (descriptor?.set) {
          descriptor.set.call(receiver, value2);
        }
        if (!has) {
          if (is_proxied_array && typeof prop2 === "string") {
            var ls =
              /** @type {Source<number>} */
              sources.get("length");
            var n = Number(prop2);
            if (Number.isInteger(n) && n >= ls.v) {
              set(ls, n + 1);
            }
          }
          increment(version);
        }
        return true;
      },
      ownKeys(target) {
        get(version);
        var own_keys = Reflect.ownKeys(target).filter((key3) => {
          var source3 = sources.get(key3);
          return source3 === void 0 || source3.v !== UNINITIALIZED;
        });
        for (var [key2, source2] of sources) {
          if (source2.v !== UNINITIALIZED && !(key2 in target)) {
            own_keys.push(key2);
          }
        }
        return own_keys;
      },
      setPrototypeOf() {
        state_prototype_fixed();
      },
    },
  );
}
function get_label(path, prop2) {
  if (typeof prop2 === "symbol")
    return `${path}[Symbol(${prop2.description ?? ""})]`;
  if (regex_is_valid_identifier.test(prop2)) return `${path}.${prop2}`;
  return /^\d+$/.test(prop2) ? `${path}[${prop2}]` : `${path}['${prop2}']`;
}
function get_proxied_value(value) {
  try {
    if (value !== null && typeof value === "object" && STATE_SYMBOL in value) {
      return value[STATE_SYMBOL];
    }
  } catch {}
  return value;
}
var ARRAY_MUTATING_METHODS = /* @__PURE__ */ new Set([
  "copyWithin",
  "fill",
  "pop",
  "push",
  "reverse",
  "shift",
  "sort",
  "splice",
  "unshift",
]);
function inspectable_array(array2) {
  return new Proxy(array2, {
    get(target, prop2, receiver) {
      var value = Reflect.get(target, prop2, receiver);
      if (
        !ARRAY_MUTATING_METHODS.has(
          /** @type {string} */
          prop2,
        )
      ) {
        return value;
      }
      return function (...args2) {
        set_eager_effects_deferred();
        var result2 = value.apply(this, args2);
        flush_eager_effects();
        return result2;
      };
    },
  });
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dev/equality.js
function init_array_prototype_warnings() {
  const array_prototype2 = Array.prototype;
  const cleanup = Array.__svelte_cleanup;
  if (cleanup) {
    cleanup();
  }
  const { indexOf, lastIndexOf, includes: includes2 } = array_prototype2;
  array_prototype2.indexOf = function (item, from_index) {
    const index2 = indexOf.call(this, item, from_index);
    if (index2 === -1) {
      for (let i = from_index ?? 0; i < this.length; i += 1) {
        if (get_proxied_value(this[i]) === item) {
          state_proxy_equality_mismatch("array.indexOf(...)");
          break;
        }
      }
    }
    return index2;
  };
  array_prototype2.lastIndexOf = function (item, from_index) {
    const index2 = lastIndexOf.call(this, item, from_index ?? this.length - 1);
    if (index2 === -1) {
      for (let i = 0; i <= (from_index ?? this.length - 1); i += 1) {
        if (get_proxied_value(this[i]) === item) {
          state_proxy_equality_mismatch("array.lastIndexOf(...)");
          break;
        }
      }
    }
    return index2;
  };
  array_prototype2.includes = function (item, from_index) {
    const has = includes2.call(this, item, from_index);
    if (!has) {
      for (let i = 0; i < this.length; i += 1) {
        if (get_proxied_value(this[i]) === item) {
          state_proxy_equality_mismatch("array.includes(...)");
          break;
        }
      }
    }
    return has;
  };
  Array.__svelte_cleanup = () => {
    array_prototype2.indexOf = indexOf;
    array_prototype2.lastIndexOf = lastIndexOf;
    array_prototype2.includes = includes2;
  };
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/operations.js
var $window;
var $document;
var is_firefox;
var first_child_getter;
var next_sibling_getter;
function init_operations() {
  if ($window !== void 0) {
    return;
  }
  $window = window;
  $document = document;
  is_firefox = /Firefox/.test(navigator.userAgent);
  var element_prototype = Element.prototype;
  var node_prototype = Node.prototype;
  var text_prototype = Text.prototype;
  first_child_getter = get_descriptor(node_prototype, "firstChild").get;
  next_sibling_getter = get_descriptor(node_prototype, "nextSibling").get;
  if (is_extensible(element_prototype)) {
    element_prototype[CLASS_CACHE] = void 0;
    element_prototype[ATTRIBUTES_CACHE] = null;
    element_prototype[STYLE_CACHE] = void 0;
    element_prototype.__e = void 0;
  }
  if (is_extensible(text_prototype)) {
    text_prototype[TEXT_CACHE] = void 0;
  }
  if (dev_fallback_default) {
    element_prototype.__svelte_meta = null;
    init_array_prototype_warnings();
  }
}
function create_text(value = "") {
  return document.createTextNode(value);
}
// @__NO_SIDE_EFFECTS__
function get_first_child(node) {
  return (
    /** @type {TemplateNode | null} */
    first_child_getter.call(node)
  );
}
// @__NO_SIDE_EFFECTS__
function get_next_sibling(node) {
  return (
    /** @type {TemplateNode | null} */
    next_sibling_getter.call(node)
  );
}
function child(node, is_text) {
  if (!hydrating) {
    return /* @__PURE__ */ get_first_child(node);
  }
  var child2 = /* @__PURE__ */ get_first_child(hydrate_node);
  if (child2 === null) {
    child2 = hydrate_node.appendChild(create_text());
  } else if (is_text && child2.nodeType !== TEXT_NODE) {
    var text2 = create_text();
    child2?.before(text2);
    set_hydrate_node(text2);
    return text2;
  }
  if (is_text) {
    merge_text_nodes(
      /** @type {Text} */
      child2,
    );
  }
  set_hydrate_node(child2);
  return child2;
}
function first_child(node, is_text = false) {
  if (!hydrating) {
    var first = /* @__PURE__ */ get_first_child(node);
    if (first instanceof Comment && first.data === "")
      return /* @__PURE__ */ get_next_sibling(first);
    return first;
  }
  if (is_text) {
    if (hydrate_node?.nodeType !== TEXT_NODE) {
      var text2 = create_text();
      hydrate_node?.before(text2);
      set_hydrate_node(text2);
      return text2;
    }
    merge_text_nodes(
      /** @type {Text} */
      hydrate_node,
    );
  }
  return hydrate_node;
}
function only_child(node, is_text = false) {
  if (!hydrating) {
    return /* @__PURE__ */ get_first_child(node);
  }
  var first = child(node, is_text);
  reset(node);
  return first;
}
function sibling(node, count = 1, is_text = false) {
  let next_sibling = hydrating ? hydrate_node : node;
  var last_sibling;
  while (count--) {
    last_sibling = next_sibling;
    next_sibling =
      /** @type {TemplateNode} */
      /* @__PURE__ */ get_next_sibling(next_sibling);
  }
  if (!hydrating) {
    return next_sibling;
  }
  if (is_text) {
    if (next_sibling?.nodeType !== TEXT_NODE) {
      var text2 = create_text();
      if (next_sibling === null) {
        last_sibling?.after(text2);
      } else {
        next_sibling.before(text2);
      }
      set_hydrate_node(text2);
      return text2;
    }
    merge_text_nodes(
      /** @type {Text} */
      next_sibling,
    );
  }
  set_hydrate_node(next_sibling);
  return next_sibling;
}
function clear_text_content(node) {
  node.textContent = "";
}
function should_defer_append() {
  if (!async_mode_flag) return false;
  if (eager_block_effects !== null) return false;
  var flags2 =
    /** @type {Effect} */
    active_effect.f;
  return (flags2 & REACTION_RAN) !== 0;
}
function create_element(tag2, namespace, is3) {
  if (namespace == null || namespace === NAMESPACE_HTML) {
    return (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      is3
        ? document.createElement(tag2, { is: is3 })
        : document.createElement(tag2)
    );
  }
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    is3
      ? document.createElementNS(namespace, tag2, { is: is3 })
      : document.createElementNS(namespace, tag2)
  );
}
function merge_text_nodes(text2) {
  if (
    /** @type {string} */
    text2.nodeValue.length < 65536
  ) {
    return;
  }
  let next2 = text2.nextSibling;
  while (next2 !== null && next2.nodeType === TEXT_NODE) {
    next2.remove();
    text2.nodeValue += /** @type {string} */ next2.nodeValue;
    next2 = text2.nextSibling;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/error-handling.js
var adjustments = /* @__PURE__ */ new WeakMap();
function handle_error(error) {
  var effect2 = active_effect;
  if (effect2 === null) {
    active_reaction.f |= ERROR_VALUE;
    return error;
  }
  if (
    dev_fallback_default &&
    error instanceof Error &&
    !adjustments.has(error)
  ) {
    adjustments.set(error, get_adjustments(error, effect2));
  }
  if ((effect2.f & REACTION_RAN) === 0 && (effect2.f & EFFECT) === 0) {
    if (dev_fallback_default && !effect2.parent && error instanceof Error) {
      apply_adjustments(error);
    }
    throw error;
  }
  invoke_error_boundary(error, effect2);
}
function invoke_error_boundary(error, effect2) {
  if (error === HYDRATION_ERROR) {
    throw error;
  }
  if (effect2 !== null && (effect2.f & DESTROYED) !== 0) {
    return;
  }
  while (effect2 !== null) {
    if (
      (effect2.f & BOUNDARY_EFFECT) !== 0 &&
      (effect2.f & (DESTROYED | DESTROYING)) === 0
    ) {
      if ((effect2.f & REACTION_RAN) === 0) {
        throw error;
      }
      try {
        effect2.b.error(error);
        return;
      } catch (e) {
        error = e;
      }
    }
    effect2 = effect2.parent;
  }
  if (dev_fallback_default && error instanceof Error) {
    apply_adjustments(error);
  }
  throw error;
}
function get_adjustments(error, effect2) {
  const message_descriptor = get_descriptor(error, "message");
  if (message_descriptor && !message_descriptor.configurable) return;
  var indent = is_firefox ? "  " : "	";
  var component_stack = `
${indent}in ${effect2.fn?.name || "<unknown>"}`;
  var context2 = effect2.ctx;
  while (context2 !== null) {
    component_stack += `
${indent}in ${context2.function?.[FILENAME].split("/").pop()}`;
    context2 = context2.p;
  }
  return {
    message:
      error.message +
      `
${component_stack}
`,
    stack: error.stack
      ?.split("\n")
      .filter((line) => !line.includes("svelte/src/internal"))
      .join("\n"),
  };
}
function apply_adjustments(error) {
  const adjusted = adjustments.get(error);
  if (adjusted) {
    define_property(error, "message", {
      value: adjusted.message,
    });
    define_property(error, "stack", {
      value: adjusted.stack,
    });
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/effects.js
function validate_effect(rune) {
  if (active_effect === null) {
    if (active_reaction === null) {
      effect_orphan(rune);
    }
    effect_in_unowned_derived();
  }
  if (is_destroying_effect) {
    effect_in_teardown(rune);
  }
}
function push_effect(effect2, parent_effect) {
  var parent_last = parent_effect.last;
  if (parent_last === null) {
    parent_effect.last = parent_effect.first = effect2;
  } else {
    parent_last.next = effect2;
    effect2.prev = parent_last;
    parent_effect.last = effect2;
  }
}
function create_effect(type, fn2) {
  var parent = active_effect;
  if (dev_fallback_default) {
    while (parent !== null && (parent.f & EAGER_EFFECT) !== 0) {
      parent = parent.parent;
    }
  }
  if (parent !== null && (parent.f & INERT) !== 0) {
    type |= INERT;
  }
  var effect2 = {
    ctx: component_context,
    deps: null,
    nodes: null,
    f: type | DIRTY | CONNECTED,
    first: null,
    fn: fn2,
    last: null,
    next: null,
    parent,
    b: parent && parent.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null,
  };
  if (dev_fallback_default) {
    effect2.component_function = dev_current_component_function;
  }
  current_batch?.register_created_effect(effect2);
  var e = effect2;
  if ((type & EFFECT) !== 0) {
    if (collected_effects !== null) {
      collected_effects.push(effect2);
    } else {
      Batch.ensure().schedule(effect2);
    }
  } else if (fn2 !== null) {
    try {
      update_effect(effect2);
    } catch (e2) {
      destroy_effect(effect2);
      throw e2;
    }
    if (
      e.deps === null &&
      e.teardown === null &&
      e.nodes === null &&
      e.first === e.last && // either `null`, or a singular child
      (e.f & EFFECT_PRESERVED) === 0
    ) {
      e = e.first;
      if (
        (type & BLOCK_EFFECT) !== 0 &&
        (type & EFFECT_TRANSPARENT) !== 0 &&
        e !== null
      ) {
        e.f |= EFFECT_TRANSPARENT;
      }
    }
  }
  if (e !== null) {
    e.parent = parent;
    if (parent !== null) {
      push_effect(e, parent);
    }
    if (
      active_reaction !== null &&
      (active_reaction.f & DERIVED) !== 0 &&
      (type & ROOT_EFFECT) === 0
    ) {
      var derived3 =
        /** @type {Derived} */
        active_reaction;
      (derived3.effects ??= []).push(e);
    }
  }
  return effect2;
}
function effect_tracking() {
  return active_reaction !== null && !untracking;
}
function teardown(fn2) {
  const effect2 = create_effect(RENDER_EFFECT, null);
  set_signal_status(effect2, CLEAN);
  effect2.teardown = fn2;
  return effect2;
}
function user_effect(fn2) {
  validate_effect("$effect");
  if (dev_fallback_default) {
    define_property(fn2, "name", {
      value: "$effect",
    });
  }
  var flags2 =
    /** @type {Effect} */
    active_effect.f;
  var defer =
    !active_reaction &&
    (flags2 & BRANCH_EFFECT) !== 0 &&
    component_context !== null &&
    !component_context.i;
  if (defer) {
    var context2 =
      /** @type {ComponentContext} */
      component_context;
    (context2.e ??= []).push(fn2);
  } else {
    return create_user_effect(fn2);
  }
}
function create_user_effect(fn2) {
  return create_effect(EFFECT | USER_EFFECT, fn2);
}
function effect_root(fn2) {
  Batch.ensure();
  const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn2);
  return () => {
    destroy_effect(effect2);
  };
}
function component_root(fn2) {
  Batch.ensure();
  const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn2);
  return (options = {}) => {
    return new Promise((fulfil) => {
      if (options.outro) {
        pause_effect(effect2, () => {
          destroy_effect(effect2);
          fulfil(void 0);
        });
      } else {
        destroy_effect(effect2);
        fulfil(void 0);
      }
    });
  };
}
function async_effect(fn2) {
  return create_effect(ASYNC | EFFECT_PRESERVED, fn2);
}
function render_effect(fn2, flags2 = 0) {
  return create_effect(RENDER_EFFECT | flags2, fn2);
}
function template_effect(fn2, sync3 = [], async2 = [], blockers = []) {
  flatten(blockers, sync3, async2, (values) => {
    create_effect(RENDER_EFFECT, () => {
      fn2(...values.map(get));
    });
  });
}
function block(fn2, flags2 = 0) {
  var effect2 = create_effect(BLOCK_EFFECT | flags2, fn2);
  if (dev_fallback_default) {
    effect2.dev_stack = dev_stack;
  }
  return effect2;
}
function branch(fn2) {
  return create_effect(BRANCH_EFFECT | EFFECT_PRESERVED, fn2);
}
function execute_effect_teardown(effect2) {
  var teardown2 = effect2.teardown;
  if (teardown2 !== null) {
    const previously_destroying_effect = is_destroying_effect;
    const previous_reaction = active_reaction;
    set_is_destroying_effect(true);
    set_active_reaction(null);
    try {
      teardown2.call(null);
    } catch (error) {
      invoke_error_boundary(error, effect2.parent);
    } finally {
      set_is_destroying_effect(previously_destroying_effect);
      set_active_reaction(previous_reaction);
    }
  }
}
function destroy_effect_children(signal, remove_dom = false) {
  var effect2 = signal.first;
  signal.first = signal.last = null;
  while (effect2 !== null) {
    const controller = effect2.ac;
    if (controller !== null) {
      without_reactive_context(() => {
        controller.abort(STALE_REACTION);
      });
    }
    var next2 = effect2.next;
    if ((effect2.f & ROOT_EFFECT) !== 0) {
      effect2.parent = null;
    } else {
      destroy_effect(effect2, remove_dom);
    }
    effect2 = next2;
  }
}
function destroy_block_effect_children(signal) {
  var effect2 = signal.first;
  while (effect2 !== null) {
    var next2 = effect2.next;
    if ((effect2.f & BRANCH_EFFECT) === 0) {
      destroy_effect(effect2);
    }
    effect2 = next2;
  }
}
function destroy_effect(effect2, remove_dom = true) {
  var removed = false;
  if (
    (remove_dom || (effect2.f & HEAD_EFFECT) !== 0) &&
    effect2.nodes !== null &&
    effect2.nodes.end !== null
  ) {
    remove_effect_dom(
      effect2.nodes.start,
      /** @type {TemplateNode} */
      effect2.nodes.end,
    );
    removed = true;
  }
  effect2.f |= DESTROYING;
  destroy_effect_children(effect2, remove_dom && !removed);
  remove_reactions(effect2, 0);
  var transitions = effect2.nodes && effect2.nodes.t;
  if (transitions !== null) {
    for (const transition2 of transitions) {
      transition2.stop();
    }
  }
  execute_effect_teardown(effect2);
  effect2.f ^= DESTROYING;
  effect2.f |= DESTROYED;
  var parent = effect2.parent;
  if (parent !== null && parent.first !== null) {
    unlink_effect(effect2);
  }
  if (dev_fallback_default) {
    effect2.component_function = null;
  }
  effect2.next =
    effect2.prev =
    effect2.teardown =
    effect2.ctx =
    effect2.deps =
    effect2.fn =
    effect2.nodes =
    effect2.ac =
    effect2.b =
      null;
}
function remove_effect_dom(node, end) {
  while (node !== null) {
    var next2 = node === end ? null : get_next_sibling(node);
    node.remove();
    node = next2;
  }
}
function unlink_effect(effect2) {
  var parent = effect2.parent;
  var prev = effect2.prev;
  var next2 = effect2.next;
  if (prev !== null) prev.next = next2;
  if (next2 !== null) next2.prev = prev;
  if (parent !== null) {
    if (parent.first === effect2) parent.first = next2;
    if (parent.last === effect2) parent.last = prev;
  }
}
function pause_effect(effect2, callback2, destroy = true) {
  var transitions = [];
  effect2.f |= PAUSED;
  pause_children(effect2, transitions, true);
  var fn2 = () => {
    if (destroy) destroy_effect(effect2);
    if (callback2) callback2();
  };
  var remaining = transitions.length;
  if (remaining > 0) {
    var check = () => --remaining || fn2();
    for (var transition2 of transitions) {
      transition2.out(check);
    }
  } else {
    fn2();
  }
}
function pause_children(effect2, transitions, local) {
  if ((effect2.f & INERT) !== 0) return;
  effect2.f ^= INERT;
  var t = effect2.nodes && effect2.nodes.t;
  if (t !== null) {
    for (const transition2 of t) {
      if (transition2.is_global || local) {
        transitions.push(transition2);
      }
    }
  }
  var child2 = effect2.first;
  while (child2 !== null) {
    var sibling2 = child2.next;
    if ((child2.f & ROOT_EFFECT) === 0) {
      var transparent =
        (child2.f & EFFECT_TRANSPARENT) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        ((child2.f & BRANCH_EFFECT) !== 0 && (effect2.f & BLOCK_EFFECT) !== 0);
      pause_children(child2, transitions, transparent ? local : false);
    }
    child2 = sibling2;
  }
}
function resume_effect(effect2) {
  effect2.f &= ~PAUSED;
  resume_children(effect2, true);
}
function resume_children(effect2, local) {
  if ((effect2.f & PAUSED) !== 0) return;
  if ((effect2.f & INERT) === 0) return;
  effect2.f ^= INERT;
  if ((effect2.f & CLEAN) === 0) {
    set_signal_status(effect2, DIRTY);
    Batch.ensure().schedule(effect2);
  }
  var child2 = effect2.first;
  while (child2 !== null) {
    var sibling2 = child2.next;
    var transparent =
      (child2.f & EFFECT_TRANSPARENT) !== 0 || (child2.f & BRANCH_EFFECT) !== 0;
    resume_children(child2, transparent ? local : false);
    child2 = sibling2;
  }
  var t = effect2.nodes && effect2.nodes.t;
  if (t !== null) {
    for (const transition2 of t) {
      if (transition2.is_global || local) {
        transition2.in();
      }
    }
  }
}
function move_effect(effect2, fragment) {
  if (!effect2.nodes) return;
  var node = effect2.nodes.start;
  var end = effect2.nodes.end;
  while (node !== null) {
    var next2 = node === end ? null : get_next_sibling(node);
    fragment.append(node);
    node = next2;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/legacy.js
var captured_signals = null;

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/runtime.js
var is_destroying_effect = false;
function set_is_destroying_effect(value) {
  is_destroying_effect = value;
}
var active_reaction = null;
var untracking = false;
function set_active_reaction(reaction) {
  active_reaction = reaction;
}
var active_effect = null;
function set_active_effect(effect2) {
  active_effect = effect2;
}
var current_sources = null;
function push_reaction_value(value) {
  if (
    active_reaction !== null &&
    ((!async_mode_flag && (active_reaction.f & REACTION_IS_UPDATING) !== 0) ||
      (active_reaction.f & DERIVED) !== 0)
  ) {
    (current_sources ??= /* @__PURE__ */ new Set()).add(value);
  }
}
var new_deps = null;
var skipped_deps = 0;
var untracked_writes = null;
function set_untracked_writes(value) {
  untracked_writes = value;
}
var write_version = 1;
var read_version = 0;
var update_version = read_version;
function set_update_version(value) {
  update_version = value;
}
function increment_write_version() {
  return ++write_version;
}
function is_dirty(reaction) {
  var flags2 = reaction.f;
  if ((flags2 & DIRTY) !== 0) {
    return true;
  }
  if ((flags2 & MAYBE_DIRTY) !== 0) {
    var dependencies =
      /** @type {Value[]} */
      reaction.deps;
    var length = dependencies.length;
    for (var i = 0; i < length; i++) {
      var dependency = dependencies[i];
      if (
        is_dirty(
          /** @type {Derived} */
          dependency,
        )
      ) {
        update_derived(
          /** @type {Derived} */
          dependency,
        );
      }
      if (dependency.wv > reaction.wv) {
        return true;
      }
    }
    if (
      (flags2 & CONNECTED) !== 0 && // During time traveling we don't want to reset the status so that
      // traversal of the graph in the other batches still happens
      batch_values === null
    ) {
      set_signal_status(reaction, CLEAN);
    }
  }
  return false;
}
function schedule_possible_effect_self_invalidation(
  signal,
  effect2,
  root4 = true,
) {
  var reactions = signal.reactions;
  if (reactions === null) return;
  if (
    !async_mode_flag &&
    current_sources !== null &&
    current_sources.has(signal)
  ) {
    return;
  }
  for (var i = 0; i < reactions.length; i++) {
    var reaction = reactions[i];
    if ((reaction.f & DERIVED) !== 0) {
      schedule_possible_effect_self_invalidation(
        /** @type {Derived} */
        reaction,
        effect2,
        false,
      );
    } else if (effect2 === reaction) {
      if (root4) {
        set_signal_status(reaction, DIRTY);
      } else if ((reaction.f & CLEAN) !== 0) {
        set_signal_status(reaction, MAYBE_DIRTY);
      }
      schedule_effect(
        /** @type {Effect} */
        reaction,
      );
    }
  }
}
function update_reaction(reaction) {
  var previous_deps = new_deps;
  var previous_skipped_deps = skipped_deps;
  var previous_untracked_writes = untracked_writes;
  var previous_reaction = active_reaction;
  var previous_sources = current_sources;
  var previous_component_context = component_context;
  var previous_untracking = untracking;
  var previous_update_version = update_version;
  var flags2 = reaction.f;
  new_deps = /** @type {null | Value[]} */ null;
  skipped_deps = 0;
  untracked_writes = null;
  active_reaction =
    (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) === 0 ? reaction : null;
  current_sources = null;
  set_component_context(reaction.ctx);
  untracking = false;
  update_version = ++read_version;
  if (reaction.ac !== null) {
    without_reactive_context(() => {
      reaction.ac.abort(STALE_REACTION);
    });
    reaction.ac = null;
  }
  try {
    reaction.f |= REACTION_IS_UPDATING;
    var fn2 =
      /** @type {Function} */
      reaction.fn;
    var result2 = fn2();
    reaction.f |= REACTION_RAN;
    var deps = update_dependencies(reaction);
    if (
      is_runes() &&
      untracked_writes !== null &&
      !untracking &&
      deps !== null &&
      (reaction.f & (DERIVED | MAYBE_DIRTY | DIRTY)) === 0
    ) {
      for (
        var i = 0;
        i < /** @type {Source[]} */ untracked_writes.length;
        i++
      ) {
        schedule_possible_effect_self_invalidation(
          untracked_writes[i],
          /** @type {Effect} */
          reaction,
        );
      }
    }
    if (previous_reaction !== null && previous_reaction !== reaction) {
      read_version++;
      if (previous_reaction.deps !== null) {
        for (let i2 = 0; i2 < previous_skipped_deps; i2 += 1) {
          previous_reaction.deps[i2].rv = read_version;
        }
      }
      if (previous_deps !== null) {
        for (const dep of previous_deps) {
          dep.rv = read_version;
        }
      }
      if (untracked_writes !== null) {
        if (previous_untracked_writes === null) {
          previous_untracked_writes = untracked_writes;
        } else {
          previous_untracked_writes.push(
            .../** @type {Source[]} */
            untracked_writes,
          );
        }
      }
    }
    if ((reaction.f & ERROR_VALUE) !== 0) {
      reaction.f ^= ERROR_VALUE;
    }
    return result2;
  } catch (error) {
    update_dependencies(reaction);
    return handle_error(error);
  } finally {
    reaction.f ^= REACTION_IS_UPDATING;
    new_deps = previous_deps;
    skipped_deps = previous_skipped_deps;
    untracked_writes = previous_untracked_writes;
    active_reaction = previous_reaction;
    current_sources = previous_sources;
    set_component_context(previous_component_context);
    untracking = previous_untracking;
    update_version = previous_update_version;
  }
}
function update_dependencies(reaction) {
  var deps = reaction.deps;
  var is_fork = current_batch?.is_fork;
  if (new_deps !== null) {
    var i;
    if (!is_fork) {
      remove_reactions(reaction, skipped_deps);
    }
    if (deps !== null && skipped_deps > 0) {
      deps.length = skipped_deps + new_deps.length;
      for (i = 0; i < new_deps.length; i++) {
        deps[skipped_deps + i] = new_deps[i];
      }
    } else {
      reaction.deps = deps = new_deps;
    }
    if (effect_tracking() && (reaction.f & CONNECTED) !== 0) {
      for (i = skipped_deps; i < deps.length; i++) {
        (deps[i].reactions ??= []).push(reaction);
      }
    }
  } else if (!is_fork && deps !== null && skipped_deps < deps.length) {
    remove_reactions(reaction, skipped_deps);
    deps.length = skipped_deps;
  }
  return deps;
}
function remove_reaction(signal, dependency) {
  let reactions = dependency.reactions;
  if (reactions !== null) {
    var index2 = index_of.call(reactions, signal);
    if (index2 !== -1) {
      var new_length = reactions.length - 1;
      if (new_length === 0) {
        reactions = dependency.reactions = null;
      } else {
        reactions[index2] = reactions[new_length];
        reactions.pop();
      }
    }
  }
  if (
    reactions === null &&
    (dependency.f & DERIVED) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
    // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
    // allows us to skip the expensive work of disconnecting and immediately reconnecting it
    (new_deps === null || !includes.call(new_deps, dependency))
  ) {
    var derived3 =
      /** @type {Derived} */
      dependency;
    if ((derived3.f & CONNECTED) !== 0) {
      derived3.f ^= CONNECTED;
    }
    if (derived3.v !== UNINITIALIZED) {
      update_derived_status(derived3);
    }
    if (derived3.ac !== null) {
      without_reactive_context(() => {
        derived3.ac.abort(STALE_REACTION);
        derived3.ac = null;
        set_signal_status(derived3, DIRTY);
      });
    }
    freeze_derived_effects(derived3);
    remove_reactions(derived3, 0);
  }
}
function remove_reactions(signal, start_index) {
  var dependencies = signal.deps;
  if (dependencies === null) return;
  for (var i = start_index; i < dependencies.length; i++) {
    remove_reaction(signal, dependencies[i]);
  }
}
function update_effect(effect2) {
  var flags2 = effect2.f;
  if ((flags2 & DESTROYED) !== 0) {
    return;
  }
  set_signal_status(effect2, CLEAN);
  var previous_effect = active_effect;
  active_effect = effect2;
  if (dev_fallback_default) {
    var previous_component_fn = dev_current_component_function;
    set_dev_current_component_function(effect2.component_function);
    var previous_stack =
      /** @type {any} */
      dev_stack;
    set_dev_stack(effect2.dev_stack ?? dev_stack);
  }
  try {
    if ((flags2 & (BLOCK_EFFECT | MANAGED_EFFECT)) !== 0) {
      destroy_block_effect_children(effect2);
    } else {
      destroy_effect_children(effect2);
    }
    execute_effect_teardown(effect2);
    var teardown2 = update_reaction(effect2);
    effect2.teardown = typeof teardown2 === "function" ? teardown2 : null;
    effect2.wv = write_version;
    if (
      dev_fallback_default &&
      tracing_mode_flag &&
      (effect2.f & DIRTY) !== 0 &&
      effect2.deps !== null
    ) {
      for (var dep of effect2.deps) {
        if (dep.set_during_effect) {
          dep.wv = increment_write_version();
          dep.set_during_effect = false;
        }
      }
    }
  } finally {
    active_effect = previous_effect;
    if (dev_fallback_default) {
      set_dev_current_component_function(previous_component_fn);
      set_dev_stack(previous_stack);
    }
  }
}
function get(signal) {
  var flags2 = signal.f;
  var is_derived = (flags2 & DERIVED) !== 0;
  captured_signals?.add(signal);
  if (active_reaction !== null && !untracking) {
    var destroyed =
      active_effect !== null && (active_effect.f & DESTROYED) !== 0;
    if (
      !destroyed &&
      (current_sources === null || !current_sources.has(signal))
    ) {
      var deps = active_reaction.deps;
      if ((active_reaction.f & REACTION_IS_UPDATING) !== 0) {
        if (signal.rv < read_version) {
          signal.rv = read_version;
          if (
            new_deps === null &&
            deps !== null &&
            deps[skipped_deps] === signal
          ) {
            skipped_deps++;
          } else if (new_deps === null) {
            new_deps = [signal];
          } else {
            new_deps.push(signal);
          }
        }
      } else {
        active_reaction.deps ??= [];
        if (!includes.call(active_reaction.deps, signal)) {
          active_reaction.deps.push(signal);
        }
        var reactions = signal.reactions;
        if (reactions === null) {
          signal.reactions = [active_reaction];
        } else if (!includes.call(reactions, active_reaction)) {
          reactions.push(active_reaction);
        }
      }
    }
  }
  if (dev_fallback_default) {
    if (
      !untracking &&
      reactivity_loss_tracker && // By checking that current/previous batch are null we filter out false positives.
      // reactivity_loss_tracker is only reset after a microtask, so if a flush happens
      // before that, we get warnings for things we shouldn't warn on.
      current_batch === null &&
      previous_batch === null &&
      !reactivity_loss_tracker.warned &&
      (reactivity_loss_tracker.effect.f & REACTION_IS_UPDATING) === 0 &&
      !reactivity_loss_tracker.effect_deps.has(signal)
    ) {
      reactivity_loss_tracker.warned = true;
      await_reactivity_loss(
        /** @type {string} */
        signal.label,
      );
      var trace2 = get_error("traced at");
      if (trace2) console.warn(trace2);
    }
    recent_async_deriveds.delete(signal);
    if (
      tracing_mode_flag &&
      !untracking &&
      tracing_expressions !== null &&
      active_reaction !== null &&
      tracing_expressions.reaction === active_reaction
    ) {
      if (signal.trace) {
        signal.trace();
      } else {
        trace2 = get_error("traced at");
        if (trace2) {
          var entry = tracing_expressions.entries.get(signal);
          if (entry === void 0) {
            entry = { traces: [] };
            tracing_expressions.entries.set(signal, entry);
          }
          var last = entry.traces[entry.traces.length - 1];
          if (trace2.stack !== last?.stack) {
            entry.traces.push(trace2);
          }
        }
      }
    }
  }
  if (is_destroying_effect && old_values.has(signal)) {
    return old_values.get(signal);
  }
  if (is_derived) {
    var derived3 =
      /** @type {Derived} */
      signal;
    if (is_destroying_effect) {
      var value = derived3.v;
      if (
        ((derived3.f & CLEAN) === 0 && derived3.reactions !== null) ||
        depends_on_old_values(derived3)
      ) {
        value = execute_derived(derived3);
      }
      old_values.set(derived3, value);
      return value;
    }
    var should_connect =
      (derived3.f & CONNECTED) === 0 &&
      !untracking &&
      active_reaction !== null &&
      (active_reaction.f & CONNECTED) !== 0;
    var is_new = (derived3.f & REACTION_RAN) === 0;
    if (is_dirty(derived3)) {
      if (should_connect) {
        derived3.f |= CONNECTED;
      }
      update_derived(derived3);
    }
    if (should_connect && !is_new) {
      unfreeze_derived_effects(derived3);
      reconnect(derived3);
    }
  }
  if (batch_values?.has(signal)) {
    return batch_values.get(signal);
  }
  if ((signal.f & ERROR_VALUE) !== 0) {
    throw signal.v;
  }
  return signal.v;
}
function reconnect(derived3) {
  derived3.f |= CONNECTED;
  if (derived3.deps === null) return;
  for (const dep of derived3.deps) {
    var reactions = dep.reactions;
    if (reactions === null) {
      dep.reactions = [derived3];
    } else if (!includes.call(reactions, derived3)) {
      reactions.push(derived3);
    }
    if ((dep.f & DERIVED) !== 0 && (dep.f & CONNECTED) === 0) {
      unfreeze_derived_effects(
        /** @type {Derived} */
        dep,
      );
      reconnect(
        /** @type {Derived} */
        dep,
      );
    }
  }
}
function depends_on_old_values(derived3) {
  if (derived3.v === UNINITIALIZED) return true;
  if (derived3.deps === null) return false;
  for (const dep of derived3.deps) {
    if (old_values.has(dep)) {
      return true;
    }
    if (
      (dep.f & DERIVED) !== 0 &&
      depends_on_old_values(
        /** @type {Derived} */
        dep,
      )
    ) {
      return true;
    }
  }
  return false;
}
function untrack(fn2) {
  var previous_untracking = untracking;
  try {
    untracking = true;
    return fn2();
  } finally {
    untracking = previous_untracking;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/utils.js
var DOM_BOOLEAN_ATTRIBUTES = [
  "allowfullscreen",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "disabled",
  "formnovalidate",
  "indeterminate",
  "inert",
  "ismap",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "seamless",
  "selected",
  "webkitdirectory",
  "defer",
  "disablepictureinpicture",
  "disableremoteplayback",
];
var DOM_PROPERTIES = [
  ...DOM_BOOLEAN_ATTRIBUTES,
  "formNoValidate",
  "isMap",
  "noModule",
  "playsInline",
  "readOnly",
  "value",
  "volume",
  "defaultValue",
  "defaultChecked",
  "srcObject",
  "noValidate",
  "allowFullscreen",
  "disablePictureInPicture",
  "disableRemotePlayback",
];
var PASSIVE_EVENTS = ["touchstart", "touchmove"];
function is_passive_event(name) {
  return PASSIVE_EVENTS.includes(name);
}
var STATE_CREATION_RUNES =
  /** @type {const} */
  ["$state", "$state.raw", "$derived", "$derived.by"];
var RUNES =
  /** @type {const} */
  [
    ...STATE_CREATION_RUNES,
    "$state.eager",
    "$state.snapshot",
    "$props",
    "$props.id",
    "$bindable",
    "$effect",
    "$effect.pre",
    "$effect.tracking",
    "$effect.root",
    "$effect.pending",
    "$inspect",
    "$inspect().with",
    "$inspect.trace",
    "$host",
  ];

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var event_symbol = /* @__PURE__ */ Symbol("events");
var all_registered_events = /* @__PURE__ */ new Set();
var root_event_handles = /* @__PURE__ */ new Set();
function delegated(event_name, element2, handler) {
  (element2[event_symbol] ??= {})[event_name] = handler;
}
function delegate(events) {
  for (var i = 0; i < events.length; i++) {
    all_registered_events.add(events[i]);
  }
  for (var fn2 of root_event_handles) {
    fn2(events);
  }
}
var last_propagated_event = null;
var last_propagated_event_clear_scheduled = false;
function handle_event_propagation(event2) {
  var handler_element = this;
  var owner_document =
    /** @type {Node} */
    handler_element.ownerDocument;
  var event_name = event2.type;
  var path = event2.composedPath?.() || [];
  var current_target =
    /** @type {null | Element} */
    path[0] || event2.target;
  last_propagated_event = event2;
  if (!last_propagated_event_clear_scheduled) {
    last_propagated_event_clear_scheduled = true;
    setTimeout(() => {
      last_propagated_event_clear_scheduled = false;
      last_propagated_event = null;
    });
  }
  var path_idx = 0;
  var handled_at = last_propagated_event === event2 && event2[event_symbol];
  if (handled_at) {
    var at_idx = path.indexOf(handled_at);
    if (
      at_idx !== -1 &&
      (handler_element === document ||
        handler_element === /** @type {any} */ window)
    ) {
      event2[event_symbol] = handler_element;
      return;
    }
    var handler_idx = path.indexOf(handler_element);
    if (handler_idx === -1) {
      return;
    }
    if (at_idx <= handler_idx) {
      path_idx = at_idx;
    }
  }
  current_target = /** @type {Element} */ path[path_idx] || event2.target;
  if (current_target === handler_element) return;
  define_property(event2, "currentTarget", {
    configurable: true,
    get() {
      return current_target || owner_document;
    },
  });
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  set_active_reaction(null);
  set_active_effect(null);
  try {
    var throw_error;
    var other_errors = [];
    while (current_target !== null) {
      if (current_target === handler_element) break;
      try {
        var delegated2 = current_target[event_symbol]?.[event_name];
        if (
          delegated2 != null &&
          (!(/** @type {any} */ current_target.disabled) || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            event2.target === current_target)
        ) {
          delegated2.call(current_target, event2);
        }
      } catch (error) {
        if (throw_error) {
          other_errors.push(error);
        } else {
          throw_error = error;
        }
      }
      if (event2.cancelBubble) break;
      path_idx++;
      current_target =
        path_idx < path.length
          ? /** @type {Element} */
            path[path_idx]
          : null;
    }
    if (throw_error) {
      for (let error of other_errors) {
        queueMicrotask(() => {
          throw error;
        });
      }
      throw throw_error;
    }
  } finally {
    event2[event_symbol] = handler_element;
    delete event2.currentTarget;
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var policy =
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes &&
  /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy(
    "svelte-trusted-html",
    {
      /** @param {string} html */
      createHTML: (html2) => {
        return html2;
      },
    },
  );
function create_trusted_html(html2) {
  return (
    /** @type {string} */
    policy?.createHTML(html2) ?? html2
  );
}
function create_fragment_from_html(html2) {
  var elem = create_element("template");
  elem.innerHTML = create_trusted_html(html2.replaceAll("<!>", "<!---->"));
  return elem.content;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/template.js
function assign_nodes(start, end) {
  var effect2 =
    /** @type {Effect} */
    active_effect;
  if (effect2.nodes === null) {
    effect2.nodes = { start, end, a: null, t: null };
  }
}
// @__NO_SIDE_EFFECTS__
function from_html(content, flags2) {
  var is_fragment = (flags2 & TEMPLATE_FRAGMENT) !== 0;
  var use_import_node = (flags2 & TEMPLATE_USE_IMPORT_NODE) !== 0;
  var node;
  var has_start = !content.startsWith("<!>");
  return () => {
    if (hydrating) {
      assign_nodes(hydrate_node, null);
      return hydrate_node;
    }
    if (node === void 0) {
      node = create_fragment_from_html(has_start ? content : "<!>" + content);
      if (!is_fragment)
        node = /** @type {TemplateNode} */ get_first_child(node);
    }
    var clone =
      /** @type {TemplateNode} */
      use_import_node || is_firefox
        ? document.importNode(node, true)
        : node.cloneNode(true);
    if (is_fragment) {
      var start =
        /** @type {TemplateNode} */
        get_first_child(clone);
      var end =
        /** @type {TemplateNode} */
        clone.lastChild;
      assign_nodes(start, end);
    } else {
      assign_nodes(clone, clone);
    }
    return clone;
  };
}
// @__NO_SIDE_EFFECTS__
function from_namespace(content, flags2, ns = "svg") {
  var has_start = !content.startsWith("<!>");
  var is_fragment = (flags2 & TEMPLATE_FRAGMENT) !== 0;
  var wrapped = `<${ns}>${has_start ? content : "<!>" + content}</${ns}>`;
  var node;
  return () => {
    if (hydrating) {
      assign_nodes(hydrate_node, null);
      return hydrate_node;
    }
    if (!node) {
      var fragment =
        /** @type {DocumentFragment} */
        create_fragment_from_html(wrapped);
      var root4 =
        /** @type {Element} */
        get_first_child(fragment);
      if (is_fragment) {
        node = document.createDocumentFragment();
        while (get_first_child(root4)) {
          node.appendChild(
            /** @type {TemplateNode} */
            get_first_child(root4),
          );
        }
      } else {
        node = /** @type {Element} */ get_first_child(root4);
      }
    }
    var clone =
      /** @type {TemplateNode} */
      node.cloneNode(true);
    if (is_fragment) {
      var start =
        /** @type {TemplateNode} */
        get_first_child(clone);
      var end =
        /** @type {TemplateNode} */
        clone.lastChild;
      assign_nodes(start, end);
    } else {
      assign_nodes(clone, clone);
    }
    return clone;
  };
}
// @__NO_SIDE_EFFECTS__
function from_svg(content, flags2) {
  return /* @__PURE__ */ from_namespace(content, flags2, "svg");
}
function text(value = "") {
  if (!hydrating) {
    var t = create_text(value + "");
    assign_nodes(t, t);
    return t;
  }
  var node = hydrate_node;
  if (node.nodeType !== TEXT_NODE) {
    node.before((node = create_text()));
    set_hydrate_node(node);
  } else {
    merge_text_nodes(
      /** @type {Text} */
      node,
    );
  }
  assign_nodes(node, node);
  return node;
}
function comment() {
  if (hydrating) {
    assign_nodes(hydrate_node, null);
    return hydrate_node;
  }
  var frag = document.createDocumentFragment();
  var start = document.createComment("");
  var anchor = create_text();
  frag.append(start, anchor);
  assign_nodes(start, anchor);
  return frag;
}
function append(anchor, dom) {
  if (hydrating) {
    var effect2 =
      /** @type {Effect & { nodes: EffectNodes }} */
      active_effect;
    if ((effect2.f & REACTION_RAN) === 0 || effect2.nodes.end === null) {
      effect2.nodes.end = hydrate_node;
    }
    hydrate_next();
    return;
  }
  if (anchor === null) {
    return;
  }
  anchor.before(
    /** @type {Node} */
    dom,
  );
}
function props_id() {
  if (
    hydrating &&
    hydrate_node &&
    hydrate_node.nodeType === COMMENT_NODE &&
    hydrate_node.textContent?.startsWith(`$`)
  ) {
    const id = hydrate_node.textContent.substring(1);
    hydrate_next();
    return id;
  }
  (window.__svelte ??= {}).uid ??= 1;
  return `c${window.__svelte.uid++}`;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/reactivity/create-subscriber.js
function createSubscriber(start) {
  let subscribers = 0;
  let version = source(0);
  let stop;
  if (dev_fallback_default) {
    tag(version, "createSubscriber version");
  }
  return () => {
    if (effect_tracking()) {
      get(version);
      render_effect(() => {
        if (subscribers === 0) {
          stop = untrack(() => start(() => increment(version)));
        }
        subscribers += 1;
        return () => {
          queue_micro_task(() => {
            subscribers -= 1;
            if (subscribers === 0) {
              stop?.();
              stop = void 0;
              increment(version);
            }
          });
        };
      });
    }
  };
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var flags = EFFECT_TRANSPARENT | EFFECT_PRESERVED;
function boundary(node, props, children, transform_error) {
  new Boundary(node, props, children, transform_error);
}
var Boundary = class {
  /** @type {Boundary | null} */
  parent;
  is_pending = false;
  /**
   * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
   * Inherited from parent boundary, or defaults to identity.
   * @type {(error: unknown) => unknown}
   */
  transform_error;
  /** @type {TemplateNode} */
  #anchor;
  /** @type {TemplateNode | null} */
  #hydrate_open = hydrating ? hydrate_node : null;
  /** @type {BoundaryProps} */
  #props;
  /** @type {((anchor: Node) => void)} */
  #children;
  /** @type {Effect} */
  #effect;
  /** @type {Effect | null} */
  #main_effect = null;
  /** @type {Effect | null} */
  #pending_effect = null;
  /** @type {Effect | null} */
  #failed_effect = null;
  /** @type {DocumentFragment | null} */
  #offscreen_fragment = null;
  #local_pending_count = 0;
  #pending_count = 0;
  #pending_count_update_queued = false;
  /** @type {Set<Effect>} */
  #dirty_effects = /* @__PURE__ */ new Set();
  /** @type {Set<Effect>} */
  #maybe_dirty_effects = /* @__PURE__ */ new Set();
  /**
   * A source containing the number of pending async deriveds/expressions.
   * Only created if `$effect.pending()` is used inside the boundary,
   * otherwise updating the source results in needless `Batch.ensure()`
   * calls followed by no-op flushes
   * @type {Source<number> | null}
   */
  #effect_pending = null;
  #effect_pending_subscriber = createSubscriber(() => {
    this.#effect_pending = source(this.#local_pending_count);
    if (dev_fallback_default) {
      tag(this.#effect_pending, "$effect.pending()");
    }
    return () => {
      this.#effect_pending = null;
    };
  });
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(node, props, children, transform_error) {
    this.#anchor = node;
    this.#props = props;
    this.#children = (anchor) => {
      var effect2 =
        /** @type {Effect} */
        active_effect;
      effect2.b = this;
      effect2.f |= BOUNDARY_EFFECT;
      children(anchor);
    };
    this.parent = /** @type {Effect} */ active_effect.b;
    this.transform_error =
      transform_error ?? this.parent?.transform_error ?? ((e) => e);
    this.#effect = block(() => {
      if (hydrating) {
        const comment_data = read_hydration_instruction(
          /** @type {TemplateNode} */
          this.#hydrate_open,
        );
        hydrate_next();
        const server_rendered_pending = comment_data === HYDRATION_START_ELSE;
        const server_rendered_failed = comment_data.startsWith(
          HYDRATION_START_FAILED,
        );
        if (server_rendered_failed) {
          const serialized_error = JSON.parse(
            comment_data.slice(HYDRATION_START_FAILED.length),
          );
          this.#hydrate_failed_content(serialized_error);
        } else if (server_rendered_pending) {
          this.#hydrate_pending_content();
        } else {
          this.#hydrate_resolved_content();
        }
      } else {
        this.#render();
      }
    }, flags);
    if (hydrating) {
      this.#anchor = hydrate_node;
    }
  }
  #hydrate_resolved_content() {
    try {
      this.#main_effect = branch(() => this.#children(this.#anchor));
    } catch (error) {
      this.error(error);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #hydrate_failed_content(error) {
    const failed = this.#props.failed;
    const { reset: reset2, invoke_onerror } = this.#create_reset(error);
    queue_micro_task(invoke_onerror);
    if (!failed) return;
    this.#failed_effect = branch(() => {
      failed(
        this.#anchor,
        () => error,
        () => reset2,
      );
    });
  }
  /**
   * Creates the `reset` function for a failed boundary, along with a function
   * that invokes `onerror` with it (if provided)
   * @param {unknown} error
   * @returns {{ reset: () => void, invoke_onerror: () => void }}
   */
  #create_reset(error) {
    var did_reset = false;
    var calling_on_error = false;
    const reset2 = () => {
      if (this.#is_destroyed()) return;
      if (did_reset) {
        svelte_boundary_reset_noop();
        return;
      }
      did_reset = true;
      if (calling_on_error) {
        svelte_boundary_reset_onerror();
      }
      if (this.#failed_effect !== null) {
        pause_effect(this.#failed_effect, () => {
          this.#failed_effect = null;
        });
      }
      this.#run(() => {
        this.#render();
      });
    };
    const invoke_onerror = () => {
      if (this.#is_destroyed()) return;
      try {
        calling_on_error = true;
        this.#props.onerror?.(error, reset2);
        calling_on_error = false;
      } catch (err) {
        invoke_error_boundary(err, this.#effect && this.#effect.parent);
      }
    };
    return { reset: reset2, invoke_onerror };
  }
  #is_destroyed() {
    return (this.#effect.f & (DESTROYED | DESTROYING)) !== 0;
  }
  #hydrate_pending_content() {
    const pending2 = this.#props.pending;
    if (!pending2) return;
    this.is_pending = true;
    this.#pending_effect = branch(() => pending2(this.#anchor));
    queue_micro_task(() => {
      if (this.#is_destroyed()) return;
      var fragment = (this.#offscreen_fragment =
        document.createDocumentFragment());
      var anchor = create_text();
      var handled = false;
      fragment.append(anchor);
      this.#main_effect = this.#run(() => {
        try {
          return branch(() => this.#children(anchor));
        } catch (error) {
          try {
            this.error(error);
            handled = true;
          } catch (error2) {
            invoke_error_boundary(error2, this.#effect.parent);
          }
          return null;
        }
      });
      if (this.#main_effect === null) {
        this.#offscreen_fragment = null;
        if (handled)
          this.#resolve(
            /** @type {Batch} */
            current_batch,
          );
        return;
      }
      if (this.#pending_count === 0) {
        this.#anchor.before(fragment);
        this.#offscreen_fragment = null;
        pause_effect(
          /** @type {Effect} */
          this.#pending_effect,
          () => {
            this.#pending_effect = null;
          },
        );
        this.#resolve(
          /** @type {Batch} */
          current_batch,
        );
      }
    });
  }
  #render() {
    try {
      this.is_pending = this.has_pending_snippet();
      this.#pending_count = 0;
      this.#local_pending_count = 0;
      this.#main_effect = branch(() => {
        this.#children(this.#anchor);
      });
      if (this.#pending_count > 0) {
        var fragment = (this.#offscreen_fragment =
          document.createDocumentFragment());
        move_effect(this.#main_effect, fragment);
        const pending2 =
          /** @type {(anchor: Node) => void} */
          this.#props.pending;
        this.#pending_effect = branch(() => pending2(this.#anchor));
      } else {
        this.#resolve(
          /** @type {Batch} */
          current_batch,
        );
      }
    } catch (error) {
      this.error(error);
    }
  }
  /**
   * @param {Batch} batch
   */
  #resolve(batch) {
    this.is_pending = false;
    batch.transfer_effects(this.#dirty_effects, this.#maybe_dirty_effects);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(effect2) {
    defer_effect(effect2, this.#dirty_effects, this.#maybe_dirty_effects);
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!this.#props.pending;
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #run(fn2) {
    var previous_effect = active_effect;
    var previous_reaction = active_reaction;
    var previous_ctx = component_context;
    set_active_effect(this.#effect);
    set_active_reaction(this.#effect);
    set_component_context(this.#effect.ctx);
    try {
      Batch.ensure();
      return fn2();
    } finally {
      set_active_effect(previous_effect);
      set_active_reaction(previous_reaction);
      set_component_context(previous_ctx);
    }
  }
  /**
   * Updates the pending count associated with the currently visible pending snippet,
   * if any, such that we can replace the snippet with content once work is done
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  #update_pending_count(d, batch) {
    if (!this.has_pending_snippet()) {
      if (this.parent) {
        this.parent.#update_pending_count(d, batch);
      }
      return;
    }
    this.#pending_count += d;
    if (this.#pending_count === 0) {
      this.#resolve(batch);
      if (this.#pending_effect) {
        pause_effect(this.#pending_effect, () => {
          this.#pending_effect = null;
        });
      }
      if (this.#offscreen_fragment) {
        this.#anchor.before(this.#offscreen_fragment);
        this.#offscreen_fragment = null;
      }
    }
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(d, batch) {
    this.#update_pending_count(d, batch);
    this.#local_pending_count += d;
    if (!this.#effect_pending || this.#pending_count_update_queued) return;
    this.#pending_count_update_queued = true;
    queue_micro_task(() => {
      this.#pending_count_update_queued = false;
      if (this.#effect_pending) {
        internal_set(this.#effect_pending, this.#local_pending_count);
      }
    });
  }
  get_effect_pending() {
    this.#effect_pending_subscriber();
    return get(
      /** @type {Source<number>} */
      this.#effect_pending,
    );
  }
  /** @param {unknown} error */
  error(error) {
    if (error === HYDRATION_ERROR) {
      throw error;
    }
    if (!this.#props.onerror && !this.#props.failed) {
      throw error;
    }
    if (current_batch?.is_fork) {
      if (this.#main_effect) current_batch.skip_effect(this.#main_effect);
      if (this.#pending_effect) current_batch.skip_effect(this.#pending_effect);
      if (this.#failed_effect) current_batch.skip_effect(this.#failed_effect);
      current_batch.oncommit(() => {
        if (!this.#is_destroyed()) this.#handle_error(error);
      });
    } else {
      this.#handle_error(error);
    }
  }
  /**
   * @param {unknown} error
   */
  #handle_error(error) {
    if (this.#main_effect) {
      destroy_effect(this.#main_effect);
      this.#main_effect = null;
    }
    if (this.#pending_effect) {
      destroy_effect(this.#pending_effect);
      this.#pending_effect = null;
    }
    if (this.#failed_effect) {
      destroy_effect(this.#failed_effect);
      this.#failed_effect = null;
    }
    if (hydrating) {
      set_hydrate_node(
        /** @type {TemplateNode} */
        this.#hydrate_open,
      );
      next();
      set_hydrate_node(skip_nodes());
    }
    let failed = this.#props.failed;
    const handle_error_result = (transformed_error) => {
      if (this.#is_destroyed()) return;
      const { reset: reset2, invoke_onerror } =
        this.#create_reset(transformed_error);
      invoke_onerror();
      if (failed && !this.#is_destroyed()) {
        this.#failed_effect = this.#run(() => {
          try {
            return branch(() => {
              var effect2 =
                /** @type {Effect} */
                active_effect;
              effect2.b = this;
              effect2.f |= BOUNDARY_EFFECT;
              failed(
                this.#anchor,
                () => transformed_error,
                () => reset2,
              );
            });
          } catch (error2) {
            invoke_error_boundary(
              error2,
              /** @type {Effect} */
              this.#effect.parent,
            );
            return null;
          }
        });
      }
    };
    queue_micro_task(() => {
      if (this.#is_destroyed()) return;
      var result2;
      try {
        result2 = this.transform_error(error);
      } catch (e) {
        invoke_error_boundary(e, this.#effect && this.#effect.parent);
        return;
      }
      if (
        result2 !== null &&
        typeof result2 === "object" &&
        typeof (/** @type {any} */ result2.then) === "function"
      ) {
        result2.then(
          handle_error_result,
          /** @param {unknown} e */
          (e) => invoke_error_boundary(e, this.#effect && this.#effect.parent),
        );
      } else {
        handle_error_result(result2);
      }
    });
  }
};

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/render.js
var should_intro = true;
function set_text(text2, value) {
  var str = value == null ? "" : typeof value === "object" ? `${value}` : value;
  if (str !== /** @type {any} */ (text2[TEXT_CACHE] ??= text2.nodeValue)) {
    text2[TEXT_CACHE] = str;
    text2.nodeValue = `${str}`;
  }
}
function mount(component2, options) {
  return _mount(component2, options);
}
function hydrate(component2, options) {
  init_operations();
  options.intro = options.intro ?? false;
  const target = options.target;
  const was_hydrating = hydrating;
  const previous_hydrate_node = hydrate_node;
  try {
    var anchor = get_first_child(target);
    while (
      anchor &&
      (anchor.nodeType !== COMMENT_NODE ||
        /** @type {Comment} */
        anchor.data !== HYDRATION_START)
    ) {
      anchor = get_next_sibling(anchor);
    }
    if (!anchor) {
      throw HYDRATION_ERROR;
    }
    set_hydrating(true);
    set_hydrate_node(
      /** @type {Comment} */
      anchor,
    );
    const instance = _mount(component2, { ...options, anchor });
    set_hydrating(false);
    return (
      /**  @type {Exports} */
      instance
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message
        .split("\n")
        .some((line) => line.startsWith("https://svelte.dev/e/"))
    ) {
      throw error;
    }
    if (error !== HYDRATION_ERROR) {
      console.warn("Failed to hydrate: ", error);
    }
    if (options.recover === false) {
      hydration_failed();
    }
    init_operations();
    clear_text_content(target);
    set_hydrating(false);
    return mount(component2, options);
  } finally {
    set_hydrating(was_hydrating);
    set_hydrate_node(previous_hydrate_node);
  }
}
var listeners = /* @__PURE__ */ new Map();
function _mount(
  Component,
  {
    target,
    anchor,
    props = {},
    events,
    context: context2,
    intro = true,
    transformError,
  },
) {
  init_operations();
  var component2 = void 0;
  var unmount2 = component_root(() => {
    var anchor_node = anchor ?? target.appendChild(create_text());
    boundary(
      /** @type {TemplateNode} */
      anchor_node,
      {
        pending: () => {},
      },
      (anchor_node2) => {
        push({});
        var ctx =
          /** @type {ComponentContext} */
          component_context;
        if (context2) ctx.c = context2;
        if (events) {
          props.$$events = events;
        }
        if (hydrating) {
          assign_nodes(
            /** @type {TemplateNode} */
            anchor_node2,
            null,
          );
        }
        should_intro = intro;
        component2 = Component(anchor_node2, props) || mark_as_component();
        should_intro = true;
        if (hydrating) {
          active_effect.nodes.end = hydrate_node;
          if (
            hydrate_node === null ||
            hydrate_node.nodeType !== COMMENT_NODE ||
            /** @type {Comment} */
            hydrate_node.data !== HYDRATION_END
          ) {
            hydration_mismatch();
            throw HYDRATION_ERROR;
          }
        }
        pop();
      },
      transformError,
    );
    var registered_events = /* @__PURE__ */ new Set();
    var event_handle = (events2) => {
      for (var i = 0; i < events2.length; i++) {
        var event_name = events2[i];
        if (registered_events.has(event_name)) continue;
        registered_events.add(event_name);
        var passive2 = is_passive_event(event_name);
        for (const node of [target, document]) {
          var counts = listeners.get(node);
          if (counts === void 0) {
            counts = /* @__PURE__ */ new Map();
            listeners.set(node, counts);
          }
          var count = counts.get(event_name);
          if (count === void 0) {
            node.addEventListener(event_name, handle_event_propagation, {
              passive: passive2,
            });
            counts.set(event_name, 1);
          } else {
            counts.set(event_name, count + 1);
          }
        }
      }
    };
    event_handle(array_from(all_registered_events));
    root_event_handles.add(event_handle);
    return () => {
      for (var event_name of registered_events) {
        for (const node of [target, document]) {
          var counts =
            /** @type {Map<string, number>} */
            listeners.get(node);
          var count =
            /** @type {number} */
            counts.get(event_name);
          if (--count == 0) {
            node.removeEventListener(event_name, handle_event_propagation);
            counts.delete(event_name);
            if (counts.size === 0) {
              listeners.delete(node);
            }
          } else {
            counts.set(event_name, count);
          }
        }
      }
      root_event_handles.delete(event_handle);
      if (anchor_node !== anchor) {
        anchor_node.parentNode?.removeChild(anchor_node);
      }
    };
  });
  mounted_components.set(component2, unmount2);
  return component2;
}
var mounted_components = /* @__PURE__ */ new WeakMap();
function unmount(component2, options) {
  const fn2 = mounted_components.get(component2);
  if (fn2) {
    mounted_components.delete(component2);
    return fn2(options);
  }
  if (dev_fallback_default) {
    lifecycle_double_unmount();
  }
  return Promise.resolve();
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/branches.js
var BranchManager = class {
  /** @type {TemplateNode} */
  anchor;
  /** @type {Map<Batch, Key>} */
  #batches = /* @__PURE__ */ new Map();
  /**
   * Map of keys to effects that are currently rendered in the DOM.
   * These effects are visible and actively part of the document tree.
   * Example:
   * ```
   * {#if condition}
   * 	foo
   * {:else}
   * 	bar
   * {/if}
   * ```
   * Can result in the entries `true->Effect` and `false->Effect`
   * @type {Map<Key, Effect>}
   */
  #onscreen = /* @__PURE__ */ new Map();
  /**
   * Similar to #onscreen with respect to the keys, but contains branches that are not yet
   * in the DOM, because their insertion is deferred.
   * @type {Map<Key, Branch>}
   */
  #offscreen = /* @__PURE__ */ new Map();
  /**
   * Keys of effects that are currently outroing
   * @type {Set<Key>}
   */
  #outroing = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #transition = true;
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(anchor, transition2 = true) {
    this.anchor = anchor;
    this.#transition = transition2;
  }
  /**
   * @param {Batch} batch
   */
  #commit = (batch) => {
    if (!this.#batches.has(batch)) return;
    var key2 =
      /** @type {Key} */
      this.#batches.get(batch);
    var onscreen = this.#onscreen.get(key2);
    if (onscreen) {
      resume_effect(onscreen);
      this.#outroing.delete(key2);
    } else {
      var offscreen = this.#offscreen.get(key2);
      if (offscreen) {
        resume_effect(offscreen.effect);
        this.#onscreen.set(key2, offscreen.effect);
        this.#offscreen.delete(key2);
        if (dev_fallback_default) {
          offscreen.fragment.lastChild[HMR_ANCHOR] = this.anchor;
        }
        offscreen.fragment.lastChild.remove();
        this.anchor.before(offscreen.fragment);
        onscreen = offscreen.effect;
      }
    }
    for (const [b, k] of this.#batches) {
      this.#batches.delete(b);
      if (b === batch) {
        break;
      }
      const offscreen2 = this.#offscreen.get(k);
      if (offscreen2) {
        destroy_effect(offscreen2.effect);
        this.#offscreen.delete(k);
      }
    }
    for (const [k, effect2] of this.#onscreen) {
      if (k === key2 || this.#outroing.has(k)) continue;
      const on_destroy = () => {
        const keys = Array.from(this.#batches.values());
        if (keys.includes(k)) {
          var fragment = document.createDocumentFragment();
          move_effect(effect2, fragment);
          fragment.append(create_text());
          this.#offscreen.set(k, { effect: effect2, fragment });
        } else {
          destroy_effect(effect2);
        }
        this.#outroing.delete(k);
        this.#onscreen.delete(k);
      };
      if (this.#transition || !onscreen) {
        this.#outroing.add(k);
        pause_effect(effect2, on_destroy, false);
      } else {
        on_destroy();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #discard = (batch) => {
    this.#batches.delete(batch);
    const keys = Array.from(this.#batches.values());
    for (const [k, branch2] of this.#offscreen) {
      if (!keys.includes(k)) {
        destroy_effect(branch2.effect);
        this.#offscreen.delete(k);
      }
    }
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(key2, fn2) {
    var batch =
      /** @type {Batch} */
      current_batch;
    var defer = should_defer_append();
    if (fn2 && !this.#onscreen.has(key2) && !this.#offscreen.has(key2)) {
      if (defer) {
        var fragment = document.createDocumentFragment();
        var target = create_text();
        fragment.append(target);
        this.#offscreen.set(key2, {
          effect: branch(() => fn2(target)),
          fragment,
        });
      } else {
        this.#onscreen.set(
          key2,
          branch(() => fn2(this.anchor)),
        );
      }
    }
    this.#batches.set(batch, key2);
    if (defer) {
      for (const [k, effect2] of this.#onscreen) {
        if (k === key2) {
          batch.unskip_effect(effect2);
        } else {
          batch.skip_effect(effect2);
        }
      }
      for (const [k, branch2] of this.#offscreen) {
        if (k === key2) {
          batch.unskip_effect(branch2.effect);
        } else {
          batch.skip_effect(branch2.effect);
        }
      }
      batch.oncommit(this.#commit);
      batch.ondiscard(this.#discard);
    } else {
      if (hydrating) {
        this.anchor = hydrate_node;
      }
      this.#commit(batch);
    }
  }
};

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function if_block(node, fn2, elseif = false) {
  var marker;
  if (hydrating) {
    marker = hydrate_node;
    hydrate_next();
  }
  var branches = new BranchManager(node);
  var flags2 = elseif ? EFFECT_TRANSPARENT : 0;
  function update_branch(key2, fn3) {
    if (hydrating) {
      var data = read_hydration_instruction(
        /** @type {TemplateNode} */
        marker,
      );
      if (key2 !== parseInt(data.substring(1))) {
        var anchor = skip_nodes();
        set_hydrate_node(anchor);
        branches.anchor = anchor;
        set_hydrating(false);
        branches.ensure(key2, fn3);
        set_hydrating(true);
        return;
      }
    }
    branches.ensure(key2, fn3);
  }
  block(() => {
    var has_branch = false;
    fn2((fn3, key2 = 0) => {
      has_branch = true;
      update_branch(key2, fn3);
    });
    if (!has_branch) {
      update_branch(-1, null);
    }
  }, flags2);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/each.js
function index(_, i) {
  return i;
}
function pause_effects(state2, to_destroy, controlled_anchor) {
  var transitions = [];
  var length = to_destroy.length;
  var group;
  var remaining = to_destroy.length;
  for (var i = 0; i < length; i++) {
    let effect2 = to_destroy[i];
    pause_effect(
      effect2,
      () => {
        if (group) {
          group.pending.delete(effect2);
          group.done.add(effect2);
          if (group.pending.size === 0) {
            var groups =
              /** @type {Set<EachOutroGroup>} */
              state2.outrogroups;
            destroy_effects(state2, array_from(group.done));
            groups.delete(group);
            if (groups.size === 0) {
              state2.outrogroups = null;
            }
          }
        } else {
          remaining -= 1;
        }
      },
      false,
    );
  }
  if (remaining === 0) {
    var fast_path =
      transitions.length === 0 &&
      controlled_anchor !== null &&
      state2.pending.size === 0;
    if (fast_path) {
      var anchor =
        /** @type {Element} */
        controlled_anchor;
      var parent_node =
        /** @type {Element} */
        anchor.parentNode;
      clear_text_content(parent_node);
      parent_node.append(anchor);
      state2.items.clear();
    }
    destroy_effects(state2, to_destroy, !fast_path);
  } else {
    group = {
      pending: new Set(to_destroy),
      done: /* @__PURE__ */ new Set(),
    };
    (state2.outrogroups ??= /* @__PURE__ */ new Set()).add(group);
  }
}
function destroy_effects(state2, to_destroy, remove_dom = true) {
  var preserved_effects;
  if (state2.pending.size > 0) {
    preserved_effects = /* @__PURE__ */ new Set();
    for (const keys of state2.pending.values()) {
      for (const key2 of keys) {
        preserved_effects.add(
          /** @type {EachItem} */
          state2.items.get(key2).e,
        );
      }
    }
  }
  for (var i = 0; i < to_destroy.length; i++) {
    var e = to_destroy[i];
    if (preserved_effects?.has(e)) {
      e.f |= EFFECT_OFFSCREEN;
      const fragment = document.createDocumentFragment();
      move_effect(e, fragment);
    } else {
      destroy_effect(to_destroy[i], remove_dom);
    }
  }
}
var offscreen_anchor;
function each(
  node,
  flags2,
  get_collection,
  get_key,
  render_fn,
  fallback_fn = null,
) {
  var anchor = node;
  var items = /* @__PURE__ */ new Map();
  var is_controlled = (flags2 & EACH_IS_CONTROLLED) !== 0;
  if (is_controlled) {
    var parent_node =
      /** @type {Element} */
      node;
    anchor = hydrating
      ? set_hydrate_node(get_first_child(parent_node))
      : parent_node.appendChild(create_text());
  }
  if (hydrating) {
    hydrate_next();
  }
  var fallback2 = null;
  var each_array = derived_safe_equal(() => {
    var collection = get_collection();
    return (
      /** @type {V[]} */
      is_array(collection)
        ? collection
        : collection == null
          ? []
          : array_from(collection)
    );
  });
  if (dev_fallback_default) {
    tag(each_array, "{#each ...}");
  }
  var pending2 = /* @__PURE__ */ new Map();
  var first_run = true;
  function commit(batch) {
    if ((state2.effect.f & DESTROYED) !== 0) {
      return;
    }
    state2.pending.delete(batch);
    var array2 = get(each_array);
    state2.fallback = fallback2;
    reconcile(state2, array2, anchor, flags2, get_key);
    if (fallback2 !== null) {
      if (array2.length === 0) {
        if ((fallback2.f & EFFECT_OFFSCREEN) === 0) {
          resume_effect(fallback2);
        } else {
          fallback2.f ^= EFFECT_OFFSCREEN;
          move(fallback2, null, anchor);
        }
      } else {
        pause_effect(fallback2, () => {
          fallback2 = null;
        });
      }
    }
  }
  function discard(batch) {
    state2.pending.delete(batch);
  }
  var effect2 = block(() => {
    var array2 =
      /** @type {V[]} */
      get(each_array);
    var length = array2.length;
    let mismatch = false;
    if (hydrating) {
      var is_else = read_hydration_instruction(anchor) === HYDRATION_START_ELSE;
      if (is_else !== (length === 0)) {
        anchor = skip_nodes();
        set_hydrate_node(anchor);
        set_hydrating(false);
        mismatch = true;
      }
    }
    var keys = /* @__PURE__ */ new Set();
    var batch =
      /** @type {Batch} */
      current_batch;
    var defer = should_defer_append();
    for (var index2 = 0; index2 < length; index2 += 1) {
      if (
        hydrating &&
        hydrate_node.nodeType === COMMENT_NODE &&
        /** @type {Comment} */
        hydrate_node.data === HYDRATION_END
      ) {
        anchor = /** @type {Comment} */ hydrate_node;
        mismatch = true;
        set_hydrating(false);
      }
      var value = array2[index2];
      var key2 = get_key(value, index2);
      if (dev_fallback_default) {
        var key_again = get_key(value, index2);
        if (key2 !== key_again) {
          each_key_volatile(String(index2), String(key2), String(key_again));
        }
      }
      var item = first_run ? null : items.get(key2);
      if (item) {
        if (item.v) internal_set(item.v, value);
        if (item.i) internal_set(item.i, index2);
        if (defer) {
          batch.unskip_effect(item.e);
        }
      } else {
        item = create_item(
          items,
          first_run ? anchor : (offscreen_anchor ??= create_text()),
          value,
          key2,
          index2,
          render_fn,
          flags2,
          get_collection,
        );
        if (!first_run) {
          item.e.f |= EFFECT_OFFSCREEN;
        }
        items.set(key2, item);
      }
      keys.add(key2);
    }
    if (length === 0 && fallback_fn && !fallback2) {
      if (first_run) {
        fallback2 = branch(() => fallback_fn(anchor));
      } else {
        fallback2 = branch(() =>
          fallback_fn((offscreen_anchor ??= create_text())),
        );
        fallback2.f |= EFFECT_OFFSCREEN;
      }
    }
    if (length > keys.size) {
      if (dev_fallback_default) {
        validate_each_keys(array2, get_key);
      } else {
        each_key_duplicate("", "", "");
      }
    }
    if (hydrating && length > 0) {
      set_hydrate_node(skip_nodes());
    }
    if (!first_run) {
      pending2.set(batch, keys);
      if (defer) {
        for (const [key3, item2] of items) {
          if (!keys.has(key3)) {
            batch.skip_effect(item2.e);
          }
        }
        batch.oncommit(commit);
        batch.ondiscard(discard);
      } else {
        commit(batch);
      }
    }
    if (mismatch) {
      set_hydrating(true);
    }
    get(each_array);
  });
  var state2 = {
    effect: effect2,
    flags: flags2,
    items,
    pending: pending2,
    outrogroups: null,
    fallback: fallback2,
  };
  first_run = false;
  if (hydrating) {
    anchor = hydrate_node;
  }
}
function skip_to_branch(effect2) {
  while (effect2 !== null && (effect2.f & BRANCH_EFFECT) === 0) {
    effect2 = effect2.next;
  }
  return effect2;
}
function reconcile(state2, array2, anchor, flags2, get_key) {
  var is_animated = (flags2 & EACH_IS_ANIMATED) !== 0;
  var length = array2.length;
  var items = state2.items;
  var current = skip_to_branch(state2.effect.first);
  var seen3;
  var prev = null;
  var to_animate;
  var matched = [];
  var stashed = [];
  var value;
  var key2;
  var effect2;
  var i;
  if (is_animated) {
    for (i = 0; i < length; i += 1) {
      value = array2[i];
      key2 = get_key(value, i);
      effect2 = /** @type {EachItem} */ items.get(key2).e;
      if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
        effect2.nodes?.a?.measure();
        (to_animate ??= /* @__PURE__ */ new Set()).add(effect2);
      }
    }
  }
  for (i = 0; i < length; i += 1) {
    value = array2[i];
    key2 = get_key(value, i);
    effect2 = /** @type {EachItem} */ items.get(key2).e;
    if (state2.outrogroups !== null) {
      for (const group of state2.outrogroups) {
        group.pending.delete(effect2);
        group.done.delete(effect2);
      }
    }
    if ((effect2.f & INERT) !== 0) {
      resume_effect(effect2);
      if (is_animated) {
        effect2.nodes?.a?.unfix();
        (to_animate ??= /* @__PURE__ */ new Set()).delete(effect2);
      }
    }
    if ((effect2.f & EFFECT_OFFSCREEN) !== 0) {
      effect2.f ^= EFFECT_OFFSCREEN;
      if (effect2 === current) {
        move(effect2, null, anchor);
      } else {
        var next2 = prev ? prev.next : current;
        if (effect2 === state2.effect.last) {
          state2.effect.last = effect2.prev;
        }
        if (effect2.prev) effect2.prev.next = effect2.next;
        if (effect2.next) effect2.next.prev = effect2.prev;
        link(state2, prev, effect2);
        link(state2, effect2, next2);
        move(effect2, next2, anchor);
        prev = effect2;
        matched = [];
        stashed = [];
        current = skip_to_branch(prev.next);
        continue;
      }
    }
    if (effect2 !== current) {
      if (seen3 !== void 0 && seen3.has(effect2)) {
        if (matched.length < stashed.length) {
          var start = stashed[0];
          var j;
          prev = start.prev;
          var a = matched[0];
          var b = matched[matched.length - 1];
          for (j = 0; j < matched.length; j += 1) {
            move(matched[j], start, anchor);
          }
          for (j = 0; j < stashed.length; j += 1) {
            seen3.delete(stashed[j]);
          }
          link(state2, a.prev, b.next);
          link(state2, prev, a);
          link(state2, b, start);
          current = start;
          prev = b;
          i -= 1;
          matched = [];
          stashed = [];
        } else {
          seen3.delete(effect2);
          move(effect2, current, anchor);
          link(state2, effect2.prev, effect2.next);
          link(
            state2,
            effect2,
            prev === null ? state2.effect.first : prev.next,
          );
          link(state2, prev, effect2);
          prev = effect2;
        }
        continue;
      }
      matched = [];
      stashed = [];
      while (current !== null && current !== effect2) {
        (seen3 ??= /* @__PURE__ */ new Set()).add(current);
        stashed.push(current);
        current = skip_to_branch(current.next);
      }
      if (current === null) {
        continue;
      }
    }
    if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
      matched.push(effect2);
    }
    prev = effect2;
    current = skip_to_branch(effect2.next);
  }
  if (state2.outrogroups !== null) {
    for (const group of state2.outrogroups) {
      if (group.pending.size === 0) {
        destroy_effects(state2, array_from(group.done));
        state2.outrogroups?.delete(group);
      }
    }
    if (state2.outrogroups.size === 0) {
      state2.outrogroups = null;
    }
  }
  if (current !== null || seen3 !== void 0) {
    var to_destroy = [];
    if (seen3 !== void 0) {
      for (effect2 of seen3) {
        if ((effect2.f & INERT) === 0) {
          to_destroy.push(effect2);
        }
      }
    }
    while (current !== null) {
      if ((current.f & INERT) === 0 && current !== state2.fallback) {
        to_destroy.push(current);
      }
      current = skip_to_branch(current.next);
    }
    var destroy_length = to_destroy.length;
    if (destroy_length > 0) {
      var controlled_anchor =
        (flags2 & EACH_IS_CONTROLLED) !== 0 && length === 0 ? anchor : null;
      if (is_animated) {
        for (i = 0; i < destroy_length; i += 1) {
          to_destroy[i].nodes?.a?.measure();
        }
        for (i = 0; i < destroy_length; i += 1) {
          to_destroy[i].nodes?.a?.fix();
        }
      }
      pause_effects(state2, to_destroy, controlled_anchor);
    }
  }
  if (is_animated) {
    queue_micro_task(() => {
      if (to_animate === void 0) return;
      for (effect2 of to_animate) {
        effect2.nodes?.a?.apply();
      }
    });
  }
}
function create_item(
  items,
  anchor,
  value,
  key2,
  index2,
  render_fn,
  flags2,
  get_collection,
) {
  var v =
    (flags2 & EACH_ITEM_REACTIVE) !== 0
      ? (flags2 & EACH_ITEM_IMMUTABLE) === 0
        ? mutable_source(value, false, false)
        : source(value)
      : null;
  var i = (flags2 & EACH_INDEX_REACTIVE) !== 0 ? source(index2) : null;
  if (dev_fallback_default && v) {
    v.trace = () => {
      get_collection()[i?.v ?? index2];
    };
  }
  return {
    v,
    i,
    e: branch(() => {
      render_fn(anchor, v ?? value, i ?? index2, get_collection);
      return () => {
        items.delete(key2);
      };
    }),
  };
}
function move(effect2, next2, anchor) {
  if (!effect2.nodes) return;
  var node = effect2.nodes.start;
  var end = effect2.nodes.end;
  var dest =
    next2 && (next2.f & EFFECT_OFFSCREEN) === 0
      ? /** @type {EffectNodes} */
        next2.nodes.start
      : anchor;
  while (node !== null) {
    var next_node =
      /** @type {TemplateNode} */
      get_next_sibling(node);
    dest.before(node);
    if (node === end) {
      return;
    }
    node = next_node;
  }
}
function link(state2, prev, next2) {
  if (prev === null) {
    state2.effect.first = next2;
  } else {
    prev.next = next2;
  }
  if (next2 === null) {
    state2.effect.last = prev;
  } else {
    next2.prev = prev;
  }
}
function validate_each_keys(array2, key_fn) {
  const keys = /* @__PURE__ */ new Map();
  const length = array2.length;
  for (let i = 0; i < length; i++) {
    const key2 = key_fn(array2[i], i);
    if (keys.has(key2)) {
      const a = String(keys.get(key2));
      const b = String(i);
      let k = String(key2);
      if (k.startsWith("[object ")) k = null;
      each_key_duplicate(a, b, k);
    }
    keys.set(key2, i);
  }
}

// node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
function r(e) {
  var t,
    f,
    n = "";
  if ("string" == typeof e || "number" == typeof e) n += e;
  else if ("object" == typeof e)
    if (Array.isArray(e)) {
      var o = e.length;
      for (t = 0; t < o; t++)
        e[t] && (f = r(e[t])) && (n && (n += " "), (n += f));
    } else for (f in e) e[f] && (n && (n += " "), (n += f));
  return n;
}
function clsx() {
  for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++)
    (e = arguments[f]) && (t = r(e)) && (n && (n += " "), (n += t));
  return n;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/shared/attributes.js
function clsx2(value) {
  if (typeof value === "object") {
    return clsx(value);
  } else {
    return value ?? "";
  }
}
var whitespace = [..." 	\n\r\f\xA0\v\uFEFF"];
function to_class(value, hash3, directives) {
  var classname = value == null ? "" : "" + value;
  if (hash3) {
    classname = classname ? classname + " " + hash3 : hash3;
  }
  if (directives) {
    for (var key2 of Object.keys(directives)) {
      if (directives[key2]) {
        classname = classname ? classname + " " + key2 : key2;
      } else if (classname.length) {
        var len = key2.length;
        var a = 0;
        while ((a = classname.indexOf(key2, a)) >= 0) {
          var b = a + len;
          if (
            (a === 0 || whitespace.includes(classname[a - 1])) &&
            (b === classname.length || whitespace.includes(classname[b]))
          ) {
            classname =
              (a === 0 ? "" : classname.substring(0, a)) +
              classname.substring(b + 1);
          } else {
            a = b;
          }
        }
      }
    }
  }
  return classname === "" ? null : classname;
}
function append_styles(styles, important = false) {
  var separator = important ? " !important;" : ";";
  var css = "";
  for (var key2 of Object.keys(styles)) {
    var value = styles[key2];
    if (value != null && value !== "") {
      css += " " + key2 + ": " + value + separator;
    }
  }
  return css;
}
function to_css_name(name) {
  if (name[0] !== "-" || name[1] !== "-") {
    return name.toLowerCase();
  }
  return name;
}
function to_style(value, styles) {
  if (styles) {
    var new_style = "";
    var normal_styles;
    var important_styles;
    if (Array.isArray(styles)) {
      normal_styles = styles[0];
      important_styles = styles[1];
    } else {
      normal_styles = styles;
    }
    if (value) {
      value = String(value)
        .replaceAll(/\/\*.*?\*\//g, "")
        .trim();
      var in_str = false;
      var in_apo = 0;
      var in_comment = false;
      var reserved_names = [];
      if (normal_styles) {
        reserved_names.push(...Object.keys(normal_styles).map(to_css_name));
      }
      if (important_styles) {
        reserved_names.push(...Object.keys(important_styles).map(to_css_name));
      }
      var start_index = 0;
      var name_index = -1;
      const len = value.length;
      for (var i = 0; i < len; i++) {
        var c = value[i];
        if (in_comment) {
          if (c === "/" && value[i - 1] === "*") {
            in_comment = false;
          }
        } else if (in_str) {
          if (in_str === c) {
            in_str = false;
          }
        } else if (c === "/" && value[i + 1] === "*") {
          in_comment = true;
        } else if (c === '"' || c === "'") {
          in_str = c;
        } else if (c === "(") {
          in_apo++;
        } else if (c === ")") {
          in_apo--;
        }
        if (!in_comment && in_str === false && in_apo === 0) {
          if (c === ":" && name_index === -1) {
            name_index = i;
          } else if (c === ";" || i === len - 1) {
            if (name_index !== -1) {
              var name = to_css_name(
                value.substring(start_index, name_index).trim(),
              );
              if (!reserved_names.includes(name)) {
                if (c !== ";") {
                  i++;
                }
                var property = value.substring(start_index, i).trim();
                new_style += " " + property + ";";
              }
            }
            start_index = i + 1;
            name_index = -1;
          }
        }
      }
    }
    if (normal_styles) {
      new_style += append_styles(normal_styles);
    }
    if (important_styles) {
      new_style += append_styles(important_styles, true);
    }
    new_style = new_style.trim();
    return new_style === "" ? null : new_style;
  }
  return value == null ? null : String(value);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function set_class(dom, is_html, value, hash3, prev_classes, next_classes) {
  var prev =
    /** @type {any} */
    dom[CLASS_CACHE];
  if (hydrating || prev !== value || prev === void 0) {
    var next_class_name = to_class(value, hash3, next_classes);
    if (!hydrating || next_class_name !== dom.getAttribute("class")) {
      if (next_class_name == null) {
        dom.removeAttribute("class");
      } else if (is_html) {
        dom.className = next_class_name;
      } else {
        dom.setAttribute("class", next_class_name);
      }
    }
    dom[CLASS_CACHE] = value;
  } else if (next_classes && prev_classes !== next_classes) {
    for (var key2 in next_classes) {
      var is_present = !!next_classes[key2];
      if (prev_classes == null || is_present !== !!prev_classes[key2]) {
        dom.classList.toggle(key2, is_present);
      }
    }
  }
  return next_classes;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/style.js
function update_styles(dom, prev = {}, next2, priority) {
  for (var key2 in next2) {
    var value = next2[key2];
    if (prev[key2] !== value) {
      if (next2[key2] == null) {
        dom.style.removeProperty(key2);
      } else {
        dom.style.setProperty(key2, value, priority);
      }
    }
  }
}
function set_style(dom, value, prev_styles, next_styles) {
  var prev =
    /** @type {any} */
    dom[STYLE_CACHE];
  if (hydrating || prev !== value) {
    var next_style_attr = to_style(value, next_styles);
    if (!hydrating || next_style_attr !== dom.getAttribute("style")) {
      if (next_style_attr == null) {
        dom.removeAttribute("style");
      } else {
        dom.style.cssText = next_style_attr;
      }
    }
    dom[STYLE_CACHE] = value;
  } else if (next_styles) {
    if (Array.isArray(next_styles)) {
      update_styles(dom, prev_styles?.[0], next_styles[0]);
      update_styles(dom, prev_styles?.[1], next_styles[1], "important");
    } else {
      update_styles(dom, prev_styles, next_styles);
    }
  }
  return next_styles;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var IS_CUSTOM_ELEMENT = /* @__PURE__ */ Symbol("is custom element");
var IS_HTML = /* @__PURE__ */ Symbol("is html");
var LINK_TAG = IS_XHTML ? "link" : "LINK";
function set_attribute2(element2, attribute, value, skip_warning) {
  var attributes = get_attributes(element2);
  if (hydrating) {
    attributes[attribute] = element2.getAttribute(attribute);
    if (
      attribute === "src" ||
      attribute === "srcset" ||
      (attribute === "href" && element2.nodeName === LINK_TAG)
    ) {
      if (!skip_warning) {
        check_src_in_dev_hydration(element2, attribute, value ?? "");
      }
      return;
    }
  }
  if (attributes[attribute] === (attributes[attribute] = value)) return;
  if (attribute === "loading") {
    element2[LOADING_ATTR_SYMBOL] = value;
  }
  if (value == null) {
    element2.removeAttribute(attribute);
  } else if (
    typeof value !== "string" &&
    get_setters(element2).has(attribute)
  ) {
    element2[attribute] = value;
  } else {
    element2.setAttribute(attribute, value);
  }
}
function get_attributes(element2) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    element2[ATTRIBUTES_CACHE] ??= {
      [IS_CUSTOM_ELEMENT]: element2.nodeName.includes("-"),
      [IS_HTML]: element2.namespaceURI === NAMESPACE_HTML,
    }
  );
}
var setters_cache = /* @__PURE__ */ new Map();
function get_setters(element2) {
  var cache_key = element2.getAttribute("is") || element2.nodeName;
  var setters = setters_cache.get(cache_key);
  if (setters) return setters;
  setters_cache.set(cache_key, (setters = /* @__PURE__ */ new Set()));
  var descriptors;
  var proto = element2;
  var element_proto = Element.prototype;
  while (element_proto !== proto) {
    descriptors = get_descriptors(proto);
    for (var key2 in descriptors) {
      if (
        descriptors[key2].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
        key2 !== "innerHTML" &&
        key2 !== "textContent" &&
        key2 !== "innerText"
      ) {
        setters.add(key2);
      }
    }
    proto = get_prototype_of(proto);
  }
  return setters;
}
function check_src_in_dev_hydration(element2, attribute, value) {
  if (!dev_fallback_default) return;
  if (attribute === "srcset" && srcset_url_equal(element2, value)) return;
  if (src_url_equal(element2.getAttribute(attribute) ?? "", value)) return;
  hydration_attribute_changed(
    attribute,
    element2.outerHTML.replace(element2.innerHTML, element2.innerHTML && "..."),
    String(value),
  );
}
function src_url_equal(element_src, url) {
  if (element_src === url) return true;
  return (
    new URL(element_src, document.baseURI).href ===
    new URL(url, document.baseURI).href
  );
}
function split_srcset(srcset) {
  return srcset.split(",").map((src) => src.trim().split(" ").filter(Boolean));
}
function srcset_url_equal(element2, srcset) {
  var element_urls = split_srcset(element2.srcset);
  var urls = split_srcset(srcset);
  return (
    urls.length === element_urls.length &&
    urls.every(
      ([url, width], i) =>
        width === element_urls[i][1] && // We need to test both ways because Vite will create an a full URL with
        // `new URL(asset, import.meta.url).href` for the client when `base: './'`, and the
        // relative URLs inside srcset are not automatically resolved to absolute URLs by
        // browsers (in contrast to img.src). This means both SSR and DOM code could
        // contain relative or absolute URLs.
        (src_url_equal(element_urls[i][0], url) ||
          src_url_equal(url, element_urls[i][0])),
    )
  );
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/store/utils.js
function subscribe_to_store(store, run4, invalidate) {
  if (store == null) {
    run4(void 0);
    if (invalidate) invalidate(void 0);
    return noop;
  }
  const unsub = untrack(() =>
    store.subscribe(
      run4,
      // @ts-expect-error
      invalidate,
    ),
  );
  return unsub.unsubscribe ? () => unsub.unsubscribe() : unsub;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/store/shared/index.js
var subscriber_queue = [];
function writable(value, start = noop) {
  let stop = null;
  const subscribers = /* @__PURE__ */ new Set();
  function set2(new_value) {
    if (safe_not_equal(value, new_value)) {
      value = new_value;
      if (stop) {
        const run_queue = !subscriber_queue.length;
        for (const subscriber of subscribers) {
          subscriber[1]();
          subscriber_queue.push(subscriber, value);
        }
        if (run_queue) {
          for (let i = 0; i < subscriber_queue.length; i += 2) {
            subscriber_queue[i][0](subscriber_queue[i + 1]);
          }
          subscriber_queue.length = 0;
        }
      }
    }
  }
  function update2(fn2) {
    set2(
      fn2(
        /** @type {T} */
        value,
      ),
    );
  }
  function subscribe(run4, invalidate = noop) {
    const subscriber = [run4, invalidate];
    subscribers.add(subscriber);
    if (subscribers.size === 1) {
      stop = start(set2, update2) || noop;
    }
    run4(
      /** @type {T} */
      value,
    );
    return () => {
      subscribers.delete(subscriber);
      if (subscribers.size === 0 && stop) {
        stop();
        stop = null;
      }
    };
  }
  return { set: set2, update: update2, subscribe };
}
function get2(store) {
  let value;
  subscribe_to_store(store, (_) => (value = _))();
  return value;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/store.js
var is_store_binding = false;
function capture_store_binding(fn2) {
  var previous_is_store_binding = is_store_binding;
  try {
    is_store_binding = false;
    return [fn2(), is_store_binding];
  } finally {
    is_store_binding = previous_is_store_binding;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/props.js
function prop(props, key2, flags2, fallback2) {
  var runes = !legacy_mode_flag || (flags2 & PROPS_IS_RUNES) !== 0;
  var bindable = (flags2 & PROPS_IS_BINDABLE) !== 0;
  var lazy = (flags2 & PROPS_IS_LAZY_INITIAL) !== 0;
  var fallback_value =
    /** @type {V} */
    fallback2;
  var fallback_dirty = true;
  var fallback_signal =
    /** @type {Derived<V> | undefined} */
    void 0;
  var get_fallback = () => {
    if (lazy && runes) {
      fallback_signal ??= derived(
        /** @type {() => V} */
        fallback2,
      );
      return get(fallback_signal);
    }
    if (fallback_dirty) {
      fallback_dirty = false;
      fallback_value = lazy
        ? untrack(
            /** @type {() => V} */
            fallback2,
          )
        : /** @type {V} */
          fallback2;
    }
    return fallback_value;
  };
  let setter;
  if (bindable) {
    var is_entry_props = STATE_SYMBOL in props || LEGACY_PROPS in props;
    setter =
      get_descriptor(props, key2)?.set ??
      (is_entry_props && key2 in props ? (v) => (props[key2] = v) : void 0);
  }
  var initial_value;
  var is_store_sub = false;
  if (bindable) {
    [initial_value, is_store_sub] = capture_store_binding(
      () =>
        /** @type {V} */
        props[key2],
    );
  } else {
    initial_value = /** @type {V} */ props[key2];
  }
  if (initial_value === void 0 && fallback2 !== void 0) {
    initial_value = get_fallback();
    if (setter) {
      if (runes) props_invalid_value(key2);
      setter(initial_value);
    }
  }
  var getter;
  if (runes) {
    getter = () => {
      var value =
        /** @type {V} */
        props[key2];
      if (value === void 0) return get_fallback();
      fallback_dirty = true;
      return value;
    };
  } else {
    getter = () => {
      var value =
        /** @type {V} */
        props[key2];
      if (value !== void 0) {
        fallback_value = /** @type {V} */ void 0;
      }
      return value === void 0 ? fallback_value : value;
    };
  }
  if (runes && (flags2 & PROPS_IS_UPDATED) === 0) {
    return getter;
  }
  if (setter) {
    var legacy_parent = props.$$legacy;
    return (
      /** @type {() => V} */
      (
        function (value, mutation) {
          if (arguments.length > 0) {
            if (!runes || !mutation || legacy_parent || is_store_sub) {
              setter(mutation ? getter() : value);
            }
            return value;
          }
          return getter();
        }
      )
    );
  }
  var overridden = false;
  var d = ((flags2 & PROPS_IS_IMMUTABLE) !== 0 ? derived : derived_safe_equal)(
    () => {
      overridden = false;
      return getter();
    },
  );
  if (dev_fallback_default) {
    d.label = key2;
  }
  if (bindable) get(d);
  var parent_effect =
    /** @type {Effect} */
    active_effect;
  return (
    /** @type {() => V} */
    (
      function (value, mutation) {
        if (arguments.length > 0) {
          const new_value = mutation
            ? get(d)
            : runes && bindable
              ? proxy(value)
              : value;
          set(d, new_value);
          overridden = true;
          if (fallback_value !== void 0) {
            fallback_value = new_value;
          }
          return value;
        }
        if (
          (is_destroying_effect && overridden) ||
          (parent_effect.f & DESTROYED) !== 0
        ) {
          return d.v;
        }
        return get(d);
      }
    )
  );
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/legacy/legacy-client.js
function createClassComponent(options) {
  return new Svelte4Component(options);
}
var Svelte4Component = class {
  /** @type {any} */
  #events;
  /** @type {Record<string, any>} */
  #instance;
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(options) {
    var sources = /* @__PURE__ */ new Map();
    var add_source = (key2, value) => {
      var s = mutable_source(value, false, false);
      sources.set(key2, s);
      return s;
    };
    const props = new Proxy(
      { ...(options.props || {}), $$events: {} },
      {
        get(target, prop2) {
          return get(
            sources.get(prop2) ?? add_source(prop2, Reflect.get(target, prop2)),
          );
        },
        has(target, prop2) {
          if (prop2 === LEGACY_PROPS) return true;
          get(
            sources.get(prop2) ?? add_source(prop2, Reflect.get(target, prop2)),
          );
          return Reflect.has(target, prop2);
        },
        set(target, prop2, value) {
          set(sources.get(prop2) ?? add_source(prop2, value), value);
          return Reflect.set(target, prop2, value);
        },
      },
    );
    this.#instance = (options.hydrate ? hydrate : mount)(options.component, {
      target: options.target,
      anchor: options.anchor,
      props,
      context: options.context,
      intro: options.intro ?? false,
      recover: options.recover,
      transformError: options.transformError,
    });
    if (
      !async_mode_flag &&
      (!options?.props?.$$host || options.sync === false)
    ) {
      flushSync();
    }
    this.#events = props.$$events;
    for (const key2 of Object.keys(this.#instance)) {
      if (key2 === "$set" || key2 === "$destroy" || key2 === "$on") continue;
      define_property(this, key2, {
        get() {
          return this.#instance[key2];
        },
        /** @param {any} value */
        set(value) {
          this.#instance[key2] = value;
        },
        enumerable: true,
      });
    }
    this.#instance.$set =
      /** @param {Record<string, any>} next */
      (next2) => {
        Object.assign(props, next2);
      };
    this.#instance.$destroy = () => {
      unmount(this.#instance);
    };
  }
  /** @param {Record<string, any>} props */
  $set(props) {
    this.#instance.$set(props);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(event2, callback2) {
    this.#events[event2] = this.#events[event2] || [];
    const cb = (...args2) => callback2.call(this, ...args2);
    this.#events[event2].push(cb);
    return () => {
      this.#events[event2] = this.#events[event2].filter(
        /** @param {any} fn */
        (fn2) => fn2 !== cb,
      );
    };
  }
  $destroy() {
    this.#instance.$destroy();
  }
};

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/custom-element.js
var SvelteElement;
if (typeof HTMLElement === "function") {
  SvelteElement = class extends HTMLElement {
    /** The Svelte component constructor */
    $$ctor;
    /** Slots */
    $$s;
    /** @type {any} The Svelte component instance */
    $$c;
    /** Whether or not the custom element is connected */
    $$cn = false;
    /** @type {Record<string, any>} Component props data */
    $$d = {};
    /** `true` if currently in the process of reflecting component props back to attributes */
    $$r = false;
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    $$p_d = {};
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    $$l = {};
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    $$l_u = /* @__PURE__ */ new Map();
    /** @type {any} The managed render effect for reflecting attributes */
    $$me;
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    $$shadowRoot = null;
    /**
     * @param {*} $$componentCtor
     * @param {*} $$slots
     * @param {ShadowRootInit | undefined} shadow_root_init
     */
    constructor($$componentCtor, $$slots, shadow_root_init) {
      super();
      this.$$ctor = $$componentCtor;
      this.$$s = $$slots;
      if (shadow_root_init) {
        this.$$shadowRoot = this.attachShadow(shadow_root_init);
      }
    }
    /**
     * @param {string} type
     * @param {EventListenerOrEventListenerObject} listener
     * @param {boolean | AddEventListenerOptions} [options]
     */
    addEventListener(type, listener, options) {
      this.$$l[type] = this.$$l[type] || [];
      this.$$l[type].push(listener);
      if (this.$$c) {
        const unsub = this.$$c.$on(type, listener);
        this.$$l_u.set(listener, unsub);
      }
      super.addEventListener(type, listener, options);
    }
    /**
     * @param {string} type
     * @param {EventListenerOrEventListenerObject} listener
     * @param {boolean | AddEventListenerOptions} [options]
     */
    removeEventListener(type, listener, options) {
      super.removeEventListener(type, listener, options);
      if (this.$$c) {
        const unsub = this.$$l_u.get(listener);
        if (unsub) {
          unsub();
          this.$$l_u.delete(listener);
        }
      }
    }
    async connectedCallback() {
      this.$$cn = true;
      if (!this.$$c) {
        let create_slot = function (name) {
          return (anchor) => {
            const slot2 = create_element("slot");
            if (name !== "default") slot2.name = name;
            append(anchor, slot2);
          };
        };
        await Promise.resolve();
        if (!this.$$cn || this.$$c) {
          return;
        }
        const $$slots = {};
        const existing_slots = get_custom_elements_slots(this);
        for (const name of this.$$s) {
          if (name in existing_slots) {
            if (name === "default" && !this.$$d.children) {
              this.$$d.children = create_slot(name);
              $$slots.default = true;
            } else {
              $$slots[name] = create_slot(name);
            }
          }
        }
        for (const attribute of this.attributes) {
          const name = this.$$g_p(attribute.name);
          if (!(name in this.$$d)) {
            this.$$d[name] = get_custom_element_value(
              name,
              attribute.value,
              this.$$p_d,
              "toProp",
            );
          }
        }
        for (const key2 in this.$$p_d) {
          if (!(key2 in this.$$d) && this[key2] !== void 0) {
            this.$$d[key2] = this[key2];
            delete this[key2];
          }
        }
        this.$$c = createClassComponent({
          component: this.$$ctor,
          target: this.$$shadowRoot || this,
          props: {
            ...this.$$d,
            $$slots,
            $$host: this,
          },
        });
        this.$$me = effect_root(() => {
          render_effect(() => {
            this.$$r = true;
            for (const key2 of object_keys(this.$$c)) {
              if (!this.$$p_d[key2]?.reflect) continue;
              this.$$d[key2] = this.$$c[key2];
              const attribute_value = get_custom_element_value(
                key2,
                this.$$d[key2],
                this.$$p_d,
                "toAttribute",
              );
              if (attribute_value == null) {
                this.removeAttribute(this.$$p_d[key2].attribute || key2);
              } else {
                this.setAttribute(
                  this.$$p_d[key2].attribute || key2,
                  attribute_value,
                );
              }
            }
            this.$$r = false;
          });
        });
        for (const type in this.$$l) {
          for (const listener of this.$$l[type]) {
            const unsub = this.$$c.$on(type, listener);
            this.$$l_u.set(listener, unsub);
          }
        }
        this.$$l = {};
      }
    }
    // We don't need this when working within Svelte code, but for compatibility of people using this outside of Svelte
    // and setting attributes through setAttribute etc, this is helpful
    /**
     * @param {string} attr
     * @param {string} _oldValue
     * @param {string} newValue
     */
    attributeChangedCallback(attr2, _oldValue, newValue) {
      if (this.$$r) return;
      attr2 = this.$$g_p(attr2);
      this.$$d[attr2] = get_custom_element_value(
        attr2,
        newValue,
        this.$$p_d,
        "toProp",
      );
      this.$$c?.$set({ [attr2]: this.$$d[attr2] });
    }
    disconnectedCallback() {
      this.$$cn = false;
      Promise.resolve().then(() => {
        if (!this.$$cn && this.$$c) {
          this.$$c.$destroy();
          this.$$me();
          this.$$c = void 0;
        }
      });
    }
    /**
     * @param {string} attribute_name
     */
    $$g_p(attribute_name) {
      return (
        object_keys(this.$$p_d).find(
          (key2) =>
            this.$$p_d[key2].attribute === attribute_name ||
            (!this.$$p_d[key2].attribute &&
              key2.toLowerCase() === attribute_name),
        ) || attribute_name
      );
    }
  };
}
function get_custom_element_value(prop2, value, props_definition, transform3) {
  const type = props_definition[prop2]?.type;
  value =
    type === "Boolean" && typeof value !== "boolean" ? value != null : value;
  if (!transform3 || !props_definition[prop2]) {
    return value;
  } else if (transform3 === "toAttribute") {
    switch (type) {
      case "Object":
      case "Array":
        return value == null ? null : JSON.stringify(value);
      case "Boolean":
        return value ? "" : null;
      case "Number":
        return value == null ? null : value;
      default:
        return value;
    }
  } else {
    switch (type) {
      case "Object":
      case "Array":
        return value && JSON.parse(value);
      case "Boolean":
        return value;
      // conversion already handled above
      case "Number":
        return value != null ? +value : value;
      default:
        return value;
    }
  }
}
function get_custom_elements_slots(element2) {
  const result2 = {};
  element2.childNodes.forEach((node) => {
    result2[
      /** @type {Element} node */
      node.slot || "default"
    ] = true;
  });
  return result2;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/index-client.js
if (dev_fallback_default) {
  let throw_rune_error = function (rune) {
    if (!(rune in globalThis)) {
      let value;
      Object.defineProperty(globalThis, rune, {
        configurable: true,
        // eslint-disable-next-line getter-return
        get: () => {
          if (value !== void 0) {
            return value;
          }
          rune_outside_svelte(rune);
        },
        set: (v) => {
          value = v;
        },
      });
    }
  };
  throw_rune_error("$state");
  throw_rune_error("$effect");
  throw_rune_error("$derived");
  throw_rune_error("$inspect");
  throw_rune_error("$props");
  throw_rune_error("$bindable");
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/store/index-client.js
function fromStore(store) {
  let value =
    /** @type {V} */
    void 0;
  const subscribe = createSubscriber((update2) => {
    let ran = false;
    const unsubscribe = store.subscribe((v) => {
      value = v;
      if (ran) update2();
    });
    ran = true;
    return unsubscribe;
  });
  function current() {
    if (effect_tracking()) {
      subscribe();
      return value;
    }
    return get2(store);
  }
  if ("set" in store) {
    return {
      get current() {
        return current();
      },
      set current(v) {
        store.set(v);
      },
    };
  }
  return {
    get current() {
      return current();
    },
  };
}

// custom_components/kompromiss/frontend/src/card.css
var card_default =
  ':host {\n  display: block;\n}\n\n.kc-root {\n  --kc-less: #0e93c9;\n  --kc-more: #d6393f;\n  --kc-cheap: #00b894;\n  --kc-dear: #9c8a00;\n  --kc-ink: var(--primary-text-color, #212121);\n  --kc-muted: var(--secondary-text-color, #666);\n  --kc-surface: var(--ha-card-background, var(--card-background-color, #fff));\n  --kc-rule: color-mix(in srgb, var(--kc-ink) 12%, transparent);\n\n  padding: 16px;\n  color: var(--kc-ink);\n  font-family: var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);\n  font-variant-numeric: tabular-nums;\n}\n\n.kc-root[data-mode="dark"] {\n  --kc-less: #147cbb;\n  --kc-more: #ec4f52;\n  --kc-cheap: #00a888;\n  --kc-dear: #b39a10;\n}\n\n@media (forced-colors: active) {\n  .kc-root[data-mode] {\n    --kc-less: Highlight;\n    --kc-more: CanvasText;\n    --kc-cheap: CanvasText;\n    --kc-dear: Highlight;\n  }\n}\n\n:where(.kc-root) p {\n  margin: 0;\n}\n\n.kc-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  margin-bottom: 0.625rem;\n}\n\n.kc-header h2 {\n  margin: 0;\n  color: var(--kc-muted);\n  font-size: 0.875rem;\n  font-weight: 500;\n  line-height: 1.4;\n}\n\n.kc-footer a:focus-visible {\n  outline: 2px solid var(--primary-color, #03a9f4);\n  outline-offset: 2px;\n}\n\n.kc-heading {\n  font-size: 1.375rem;\n  font-weight: 500;\n  line-height: 1.25;\n  letter-spacing: -0.01em;\n  text-wrap: balance;\n}\n\n.kc-detail {\n  margin-top: 0.375rem;\n  color: var(--kc-muted);\n  font-size: 0.9375rem;\n  line-height: 1.45;\n}\n\n.kc-gap {\n  --kc-direction: var(--kc-less);\n\n  margin: 1.25rem 0 0.25rem;\n}\n\n.kc-gap[data-mode="more"] {\n  --kc-direction: var(--kc-more);\n}\n\n.kc-gap-track {\n  position: relative;\n  height: 1rem;\n}\n\n.kc-gap-track::before {\n  position: absolute;\n  top: 50%;\n  right: 0;\n  left: 0;\n  height: 1px;\n  background: var(--kc-rule);\n  content: "";\n}\n\n.kc-gap-band {\n  position: absolute;\n  top: calc(50% - 3px);\n  height: 6px;\n  border-radius: 3px;\n  background: color-mix(in srgb, var(--kc-direction) 45%, transparent);\n}\n\n.kc-gap-mark {\n  position: absolute;\n  top: 50%;\n  box-sizing: border-box;\n  border-radius: 50%;\n  transform: translate(-50%, -50%);\n}\n\n.kc-gap-mark[data-kind="outdoor"] {\n  width: 0.75rem;\n  height: 0.75rem;\n  border: 2px solid var(--kc-muted);\n  background: var(--kc-surface);\n}\n\n.kc-gap-mark[data-kind="sent"] {\n  width: 1rem;\n  height: 1rem;\n  border: 2px solid var(--kc-surface);\n  background: var(--kc-direction);\n}\n\n.kc-gap-labels {\n  display: grid;\n  margin-top: 0.25rem;\n}\n\n.kc-gap-label {\n  display: flex;\n  flex-direction: column;\n  gap: 0.125rem;\n}\n\n.kc-gap-label[data-side="left"] {\n  grid-column: 1;\n  align-items: flex-end;\n  padding-right: 0.25rem;\n  text-align: right;\n}\n\n.kc-gap-label[data-side="right"] {\n  grid-column: 3;\n  align-items: flex-start;\n  padding-left: 0.25rem;\n}\n\n.kc-gap-value {\n  font-size: 1rem;\n  font-weight: 600;\n  white-space: nowrap;\n  text-decoration-line: underline;\n  text-decoration-thickness: 3px;\n  text-underline-offset: 0.22em;\n  text-decoration-skip-ink: none;\n}\n\n.kc-gap-label[data-kind="sent"] .kc-gap-value {\n  text-decoration-color: var(--kc-direction);\n}\n\n.kc-gap-label[data-kind="outdoor"] .kc-gap-value {\n  text-decoration-color: var(--kc-muted);\n  text-decoration-style: dashed;\n  text-decoration-thickness: 2px;\n}\n\n.kc-gap-caption {\n  color: var(--kc-muted);\n  font-size: 0.8125rem;\n  line-height: 1.3;\n}\n\n.kc-line {\n  margin-top: 1rem;\n  color: var(--kc-muted);\n  font-size: 0.9375rem;\n  line-height: 1.45;\n}\n\n.kc-sentence + .kc-sentence::before {\n  content: " ";\n}\n\n.kc-plan + .kc-line {\n  margin-top: 0.5rem;\n}\n\n.kc-value {\n  color: var(--kc-ink);\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.kc-value[data-series="outdoor"] {\n  text-decoration-line: underline;\n  text-decoration-color: var(--kc-muted);\n  text-decoration-style: dashed;\n  text-decoration-thickness: 2px;\n  text-underline-offset: 0.22em;\n  text-decoration-skip-ink: none;\n}\n\n.kc-plan {\n  margin: 0.75rem 0 0;\n}\n\n.kc-plan svg {\n  display: block;\n  width: 100%;\n  height: 3rem;\n  overflow: visible;\n}\n\n.kc-plan svg[data-prices="true"] {\n  height: 5.25rem;\n}\n\n.kc-plan-more {\n  --kc-series: var(--kc-more);\n}\n\n.kc-plan-less {\n  --kc-series: var(--kc-less);\n}\n\n.kc-plan-dear {\n  --kc-series: var(--kc-dear);\n}\n\n.kc-plan-cheap {\n  --kc-series: var(--kc-cheap);\n}\n\n.kc-plan-area {\n  fill: color-mix(in srgb, var(--kc-series) 22%, transparent);\n}\n\n.kc-plan-step {\n  fill: none;\n  stroke: var(--kc-series);\n  stroke-linejoin: round;\n  stroke-width: 2px;\n  vector-effect: non-scaling-stroke;\n}\n\n.kc-plan-zero {\n  stroke: var(--kc-rule);\n  stroke-width: 1px;\n  vector-effect: non-scaling-stroke;\n}\n\n.kc-plan-average {\n  stroke: var(--kc-muted);\n  stroke-dasharray: 4 3;\n  stroke-width: 1px;\n  vector-effect: non-scaling-stroke;\n}\n\n.kc-plan-ticks {\n  position: relative;\n  height: 1rem;\n  margin-top: 0.25rem;\n  color: var(--kc-muted);\n  font-size: 0.75rem;\n}\n\n.kc-plan-ticks span {\n  position: absolute;\n  top: 0;\n  white-space: nowrap;\n}\n\n.kc-plan-ticks span[data-align="middle"] {\n  transform: translateX(-50%);\n}\n\n.kc-plan-ticks span[data-align="end"] {\n  transform: translateX(-100%);\n}\n\n.kc-plan-past {\n  fill: color-mix(in srgb, var(--kc-ink) 4%, transparent);\n}\n\n.kc-plan-now {\n  stroke: var(--kc-muted);\n  stroke-dasharray: 2 2;\n  stroke-width: 1px;\n  vector-effect: non-scaling-stroke;\n}\n\n.kc-plan-legend {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.25rem 0.875rem;\n  margin: 0.375rem 0 0;\n  padding: 0;\n  color: var(--kc-muted);\n  font-size: 0.75rem;\n  list-style: none;\n}\n\n.kc-plan-legend li {\n  display: flex;\n  align-items: center;\n  gap: 0.375rem;\n}\n\n.kc-plan-legend span {\n  width: 0.75rem;\n  height: 0.5rem;\n  border-top: 2px solid var(--kc-series);\n  background: color-mix(in srgb, var(--kc-series) 22%, transparent);\n}\n\n.kc-plan-legend [data-kind="more"] {\n  --kc-series: var(--kc-more);\n}\n\n.kc-plan-legend [data-kind="less"] {\n  --kc-series: var(--kc-less);\n}\n\n.kc-plan-legend [data-kind="dear"] {\n  --kc-series: var(--kc-dear);\n}\n\n.kc-plan-legend [data-kind="cheap"] {\n  --kc-series: var(--kc-cheap);\n}\n\n.kc-footer {\n  margin-top: 1rem;\n  padding-top: 0.75rem;\n  border-top: 1px solid var(--kc-rule);\n  font-size: 0.875rem;\n}\n\n.kc-footer a {\n  border-radius: 2px;\n  color: var(--primary-color, #03a9f4);\n  font-weight: 500;\n  text-decoration: none;\n}\n\n.kc-footer a:hover {\n  text-decoration: underline;\n}\n';

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/version.js
var PUBLIC_VERSION = "5";

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/disclose-version.js
if (typeof window !== "undefined") {
  ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(
    PUBLIC_VERSION,
  );
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Pipeable.js
var pipeArguments = (self2, args2) => {
  let ret = self2;
  for (let i = 0; i < args2.length; i++) ret = args2[i](ret);
  return ret;
};
var Prototype = {
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var Class = /* @__PURE__ */ (function () {
  function PipeableBase() {}
  PipeableBase.prototype = Prototype;
  return PipeableBase;
})();

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Function.js
var dual = function (arity, body) {
  switch (arity) {
    case 0:
    case 1:
      throw new RangeError(`Invalid arity ${arity}`);
    case 2:
      return function (a, b) {
        if (arguments.length >= 2) {
          return body(a, b);
        }
        return function (self2) {
          return body(self2, a);
        };
      };
    case 3:
      return function (a, b, c) {
        if (arguments.length >= 3) {
          return body(a, b, c);
        }
        return function (self2) {
          return body(self2, a, b);
        };
      };
  }
  return function () {
    if (
      typeof arity === "function" ? arity(arguments) : arguments.length >= arity
    ) {
      return body.apply(this, arguments);
    }
    const args2 = Array.prototype.slice.call(arguments);
    return (self2) => body(self2, ...args2);
  };
};
var identity = (a) => a;
var constant = (value) => () => value;
var constFalse = /* @__PURE__ */ constant(false);
var constNull = /* @__PURE__ */ constant(null);
var constUndefined = /* @__PURE__ */ constant(void 0);
var constVoid = constUndefined;
function memoize(f) {
  const cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    const cached2 = cache2.get(a);
    if (cached2 !== void 0) return cached2;
    const result2 = f(a);
    cache2.set(a, result2);
    return result2;
  };
}
function memoizeIdempotent(f) {
  const cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    const cached2 = cache2.get(a);
    if (cached2 !== void 0) return cached2;
    const result2 = f(a);
    cache2.set(a, result2);
    if (result2 !== a) {
      cache2.set(result2, result2);
    }
    return result2;
  };
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/equal.js
var errorSiteKeys = [
  "line",
  "column",
  "sourceURL",
  "originalLine",
  "originalColumn",
];
var ownKeys = (obj) => {
  const names = Object.getOwnPropertyNames(obj);
  const syms = Object.getOwnPropertySymbols(obj);
  return syms.length > 0 ? [...names, ...syms] : names;
};
var getAllObjectKeys = (obj) => {
  const own = ownKeys(obj);
  const proto = Object.getPrototypeOf(obj);
  if (proto === Object.prototype || proto === null) return own;
  const keys = new Set(own);
  if (obj instanceof Error) {
    keys.delete("stack");
    for (const key2 of errorSiteKeys) {
      if (!Object.prototype.propertyIsEnumerable.call(obj, key2))
        keys.delete(key2);
    }
  }
  let current = proto;
  while (current !== null && current !== Object.prototype) {
    for (const key2 of ownKeys(current)) keys.add(key2);
    current = Object.getPrototypeOf(current);
  }
  if (
    typeof obj.constructor === "function" &&
    proto === obj.constructor.prototype
  ) {
    keys.delete("constructor");
  }
  return keys;
};
var byReferenceInstances = /* @__PURE__ */ new WeakSet();
var objectKind = (u) =>
  Array.isArray(u)
    ? 5
    : ArrayBuffer.isView(u)
      ? u instanceof DataView
        ? 7
        : 6
      : Object.getPrototypeOf(u) === Object.prototype
        ? 0
        : u instanceof Date
          ? 1
          : u instanceof RegExp
            ? 2
            : u instanceof Map
              ? 3
              : u instanceof Set
                ? 4
                : u instanceof ArrayBuffer
                  ? 8
                  : typeof SharedArrayBuffer !== "undefined" &&
                      u instanceof SharedArrayBuffer
                    ? 9
                    : 0;
var toBytes = (u, kind) => {
  try {
    return kind === 7
      ? new Uint8Array(u.buffer, u.byteOffset, u.byteLength)
      : new Uint8Array(u);
  } catch {
    return void 0;
  }
};
var backEdges = 0;
var addBackEdge = () => {
  backEdges++;
};
var hashCache = /* @__PURE__ */ new WeakMap();
var mix = (h) => {
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  return h ^ (h >>> 16);
};
var combine = (self2, b) =>
  mix(Math.imul(self2, 2654435761) + Math.imul(b, 2246822507));

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/predicate.js
var hasProperty = (self2, property) =>
  ((typeof self2 === "object" && self2 !== null) ||
    typeof self2 === "function") &&
  property in self2;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Hash.js
var symbol = "~effect/Hash";
var hash2 = (self2) => {
  switch (typeof self2) {
    case "number":
      return number(self2);
    case "bigint":
      return string(self2.toString(10));
    case "string":
      return string(self2);
    case "function":
    case "object": {
      if (self2 === null) {
        break;
      }
      const kind = objectKind(self2);
      if (kind === 1) {
        if (Number.isNaN(self2.getTime())) {
          return string("Invalid Date");
        }
        return string(self2.toISOString());
      } else if (kind === 2) {
        return string(self2.toString());
      } else {
        if (byReferenceInstances.has(self2)) {
          return random(self2);
        }
        const cached2 = hashCache.get(self2);
        if (cached2 !== void 0) {
          return cached2;
        }
        if (visitedObjects.has(self2)) {
          addBackEdge();
          return string("[Circular]");
        }
        visitedObjects.add(self2);
        const seen3 = backEdges;
        let h;
        try {
          if (isHash(self2)) {
            h = self2[symbol]();
          } else if (typeof self2 === "function") {
            h = random(self2);
          } else if (kind >= 7) {
            const bytes = toBytes(self2, kind);
            h = bytes === void 0 ? random(self2) : hashIndexed(bytes);
          } else if (kind >= 5) {
            h = hashIndexed(self2);
          } else if (kind === 3) {
            h = hashUnordered(mapSeed, self2, hashMapEntry);
          } else if (kind === 4) {
            h = hashUnordered(setSeed, self2, hashSetElement);
          } else {
            h = structure(self2);
          }
        } finally {
          visitedObjects.delete(self2);
        }
        if (seen3 === backEdges) {
          hashCache.set(self2, h);
        }
        return h;
      }
    }
  }
  return optimize(mix(string(String(self2))));
};
var random = (self2) => {
  let h = randomHashCache.get(self2);
  if (h === void 0) {
    randomHashCache.set(
      self2,
      (h = optimize((Math.random() * 4294967296) | 0)),
    );
  }
  return h;
};
var combine2 = /* @__PURE__ */ dual(2, combine);
var optimize = (n) => (n & 3221225471) | ((n >>> 1) & 1073741824);
var isHash = (u) => hasProperty(u, symbol) && typeof u[symbol] === "function";
var float64 = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8));
var number = (n) => {
  const h = n | 0;
  if (h === n) {
    return optimize(h);
  }
  float64.setFloat64(0, n !== n ? NaN : n);
  return optimize(combine(float64.getInt32(0), float64.getInt32(4)));
};
var string = (str) => {
  let h = 5381,
    i = str.length;
  while (i) {
    h = (h * 33) ^ str.charCodeAt(--i);
  }
  return optimize(h);
};
var structureKeys = (o, keys) =>
  hashUnordered(12289, keys, (key2) => combine(hash2(key2), hash2(o[key2])));
var structure = (o) => structureKeys(o, getAllObjectKeys(o));
var hashUnordered = (seed, iter, f) => {
  let h = seed;
  for (const element2 of iter) {
    h ^= f(element2);
  }
  return optimize(h);
};
var array = (arr) => {
  let h = 6151;
  for (const element2 of arr) {
    h = combine(h, hash2(element2));
  }
  return optimize(h);
};
var hashIndexed = (arr) => {
  let h = 6151;
  for (let i = 0; i < arr.length; i++) {
    h = combine(h, hash2(arr[i]));
  }
  return optimize(h);
};
var mapSeed = /* @__PURE__ */ string("Map");
var setSeed = /* @__PURE__ */ string("Set");
var hashMapEntry = ([k, v]) => combine(hash2(k), hash2(v));
var hashSetElement = (element2) => combine(setSeed, hash2(element2));
var randomHashCache = /* @__PURE__ */ new WeakMap();
var visitedObjects = /* @__PURE__ */ new WeakSet();

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Equal.js
var symbol2 = "~effect/Equal";
function equals3() {
  if (arguments.length === 1) {
    return (self2) => compareBoth(self2, arguments[0]);
  }
  return compareBoth(arguments[0], arguments[1]);
}
function compareBoth(self2, that) {
  if (self2 == null || that == null) return self2 === that;
  const selfType = typeof self2;
  if (selfType !== "object" && selfType !== "function") {
    return self2 === that || (self2 !== self2 && that !== that);
  }
  if (self2 === that) {
    if (pathLeft.length > 0 && !hashCache.has(self2)) hash2(self2);
    return true;
  }
  if (
    selfType !== typeof that ||
    byReferenceInstances.has(self2) ||
    byReferenceInstances.has(that)
  ) {
    return false;
  }
  return compareObjects(self2, that);
}
function compareObjects(self2, that) {
  const depth = pathLeft.length;
  const prev = seen2.get(self2);
  if (prev === that) return true;
  let known;
  if (!depth || prev !== void 0) {
    known = results.get(self2);
    const cached2 = known?.get(that);
    if (cached2 !== void 0) return cached2;
  }
  let revisited = false;
  for (let i = depth; i-- > 0;) {
    const sameLeft = pathLeft[i] === self2;
    if (sameLeft || pathRight[i] === that) {
      addBackEdge();
      if (sameLeft && pathRight[i] === that) return true;
      revisited = true;
    }
  }
  if (revisited && hash2(self2) !== hash2(that)) return false;
  const seenBack = backEdges;
  pathLeft.push(self2);
  pathRight.push(that);
  let result2;
  try {
    result2 = compareStructure(self2, that);
  } finally {
    pathLeft.pop();
    pathRight.pop();
    if (!depth) seen2.clear();
  }
  if (seenBack !== backEdges) return result2 && hash2(self2) === hash2(that);
  if (depth && prev === void 0) {
    if (result2) seen2.set(self2, that);
  } else {
    if (!known) results.set(self2, (known = /* @__PURE__ */ new WeakMap()));
    known.set(that, result2);
  }
  return result2;
}
var pathLeft = [];
var pathRight = [];
var seen2 = /* @__PURE__ */ new Map();
var results = /* @__PURE__ */ new WeakMap();
function compareStructure(self2, that) {
  const selfHash = hashCache.get(self2);
  if (selfHash !== void 0 && selfHash !== (hashCache.get(that) ?? selfHash))
    return false;
  const kind = objectKind(self2);
  if (kind === 1 || kind === 2) {
    if (objectKind(that) !== kind) return false;
    if (kind === 2) return self2.toString() === that.toString();
    if (hash2(self2) !== hash2(that)) return false;
    const a = self2.getTime();
    const b = that.getTime();
    return a === b || (a !== a && b !== b);
  }
  const bothEquals = isEqual(self2);
  if (
    bothEquals !== isEqual(that) ||
    (typeof self2 === "function" && !bothEquals)
  ) {
    return false;
  }
  if (
    (bothEquals || isHash(self2) || isHash(that)) &&
    hash2(self2) !== hash2(that)
  ) {
    return false;
  }
  if (bothEquals) {
    return self2[symbol2](that);
  }
  if (kind !== objectKind(that)) {
    return false;
  }
  if (kind >= 7) {
    const selfBytes = toBytes(self2, kind);
    const thatBytes = toBytes(that, kind);
    return (
      selfBytes !== void 0 &&
      thatBytes !== void 0 &&
      compareTypedArrays(selfBytes, thatBytes)
    );
  } else if (kind === 5) {
    return compareArrays(self2, that);
  } else if (kind === 6) {
    return (
      self2.byteLength === that.byteLength && compareTypedArrays(self2, that)
    );
  } else if (kind === 3) {
    return (
      self2.size === that.size &&
      compareHashed(self2, that, entryHash, equalEntries)
    );
  } else if (kind === 4) {
    return (
      self2.size === that.size && compareHashed(self2, that, hash2, compareBoth)
    );
  }
  return compareRecords(self2, that);
}
function compareArrays(self2, that) {
  if (self2.length !== that.length) {
    return false;
  }
  for (let i = 0; i < self2.length; i++) {
    if (!compareBoth(self2[i], that[i])) {
      return false;
    }
  }
  return true;
}
function compareTypedArrays(self2, that) {
  if (self2.length !== that.length) {
    return false;
  }
  for (let i = 0; i < self2.length; i++) {
    if (self2[i] !== that[i]) {
      return false;
    }
  }
  return true;
}
function compareRecords(self2, that) {
  const selfKeys = getAllObjectKeys(self2);
  const thatKeys = getAllObjectKeys(that);
  const thatIsSet = thatKeys instanceof Set;
  if (
    (selfKeys instanceof Set ? selfKeys.size : selfKeys.length) !==
    (thatIsSet ? thatKeys.size : thatKeys.length)
  ) {
    return false;
  }
  for (const key2 of selfKeys) {
    if (
      !(thatIsSet ? thatKeys.has(key2) : Object.hasOwn(that, key2)) ||
      !compareBoth(self2[key2], that[key2])
    ) {
      return false;
    }
  }
  return true;
}
function compareHashed(self2, that, hashOf, equivalent) {
  const groups = /* @__PURE__ */ new Map();
  let remaining = 0;
  for (const item of that) {
    const h = hashOf(item);
    const group = groups.get(h);
    if (group) group.push(item);
    else groups.set(h, [item]);
    remaining++;
  }
  outer: for (const item of self2) {
    const group = groups.get(hashOf(item));
    if (group) {
      for (let i = 0; i < group.length; i++) {
        if (equivalent(item, group[i])) {
          group[i] = group[group.length - 1];
          group.pop();
          remaining--;
          continue outer;
        }
      }
    }
    return false;
  }
  return remaining === 0;
}
var entryHash = (entry) => hash2(entry[0]);
var equalEntries = (self2, that) =>
  compareBoth(self2[0], that[0]) && compareBoth(self2[1], that[1]);
var isEqual = (u) =>
  hasProperty(u, symbol2) && typeof u[symbol2] === "function";

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/record.js
function ownEnumerableKeys(self2) {
  const keys = Object.keys(self2);
  for (const key2 of Object.getOwnPropertySymbols(self2)) {
    if (Object.prototype.propertyIsEnumerable.call(self2, key2)) {
      keys.push(key2);
    }
  }
  return keys;
}
function assignProperty(self2, key2, value) {
  if (key2 === "__proto__") {
    Object.defineProperty(self2, key2, {
      value,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  } else {
    self2[key2] = value;
  }
}
function assignProperties(self2, source2) {
  if (!Object.hasOwn(source2, "__proto__")) {
    Object.assign(self2, source2);
    return;
  }
  for (const key2 of ownEnumerableKeys(source2)) {
    assignProperty(self2, key2, source2[key2]);
  }
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Predicate.js
function isString(input) {
  return typeof input === "string";
}
function isNumber(input) {
  return typeof input === "number";
}
function isBoolean(input) {
  return typeof input === "boolean";
}
function isSymbol(input) {
  return typeof input === "symbol";
}
function isPropertyKey(u) {
  return isString(u) || isNumber(u) || isSymbol(u);
}
function isFunction(input) {
  return typeof input === "function";
}
function isNotNullish(input) {
  return input != null;
}
function isUnknown(_) {
  return true;
}
function isObjectKeyword(input) {
  return (typeof input === "object" && input !== null) || isFunction(input);
}
var hasProperty2 = /* @__PURE__ */ dual(2, hasProperty);
function isIterable(input) {
  return hasProperty2(input, Symbol.iterator) || isString(input);
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Redactable.js
var symbolRedactable = /* @__PURE__ */ Symbol.for("~effect/Redactable");
var isRedactable = (u) => hasProperty2(u, symbolRedactable);
function redact(u) {
  if (isRedactable(u)) return getRedacted(u);
  return u;
}
function getRedacted(redactable) {
  return redactable[symbolRedactable](
    globalThis[currentFiberTypeId]?.context ?? emptyContext,
  );
}
var currentFiberTypeId = "~effect/Fiber/currentFiber";
var emptyMap = /* @__PURE__ */ new Map();
var emptyContext = {
  "~effect/Context": {},
  base: emptyMap,
  depth: 0,
  mapUnsafe: emptyMap,
  pipe() {
    return pipeArguments(this, arguments);
  },
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Formatter.js
function format(input, options) {
  const space = options?.space ?? 0;
  const ancestors = /* @__PURE__ */ new WeakSet();
  const gap = !space
    ? ""
    : typeof space === "number"
      ? " ".repeat(space)
      : space;
  const ind = (d) => gap.repeat(d);
  const wrap = (v, body) => {
    const ctor = v?.constructor;
    return ctor && ctor !== Object.prototype.constructor && ctor.name
      ? `${ctor.name}(${body})`
      : body;
  };
  const ownKeys2 = (o) => {
    try {
      return Reflect.ownKeys(o);
    } catch {
      return ["[ownKeys threw]"];
    }
  };
  function recur(v, d = 0) {
    try {
      return recurUnsafe(v, d);
    } catch {
      if ((typeof v === "object" && v !== null) || typeof v === "function")
        ancestors.delete(v);
      return "[inspection threw]";
    }
  }
  function recurUnsafe(v, d = 0) {
    if (typeof v === "string") return JSON.stringify(v);
    if (
      typeof v === "number" ||
      v == null ||
      typeof v === "boolean" ||
      typeof v === "symbol"
    )
      return String(v);
    if (typeof v === "bigint") return String(v) + "n";
    if (typeof v === "object" || typeof v === "function") {
      if (ancestors.has(v)) return CIRCULAR;
      ancestors.add(v);
      let output;
      if (symbolRedactable in v) {
        output = recur(getRedacted(v), d);
      } else if (Array.isArray(v)) {
        output =
          !gap || v.length <= 1
            ? `[${v.map((x) => recur(x, d)).join(",")}]`
            : `[
${ind(d + 1)}${v.map((x) => recur(x, d + 1)).join(",\n" + ind(d + 1))}
${ind(d)}]`;
      } else if (v instanceof Date) {
        output = formatDate(v);
      } else if (
        !options?.ignoreToString &&
        hasProperty(v, "toString") &&
        typeof v["toString"] === "function" &&
        v["toString"] !== Object.prototype.toString &&
        v["toString"] !== Array.prototype.toString
      ) {
        const s = safeToString(v);
        output =
          v instanceof Error && v.cause !== void 0
            ? `${s} (cause: ${recur(v.cause, d)})`
            : s;
      } else if (Symbol.iterator in v) {
        output = `${v.constructor.name}(${recur(Array.from(v), d)})`;
      } else {
        const keys = ownKeys2(v);
        if (!gap || keys.length <= 1) {
          const body = `{${keys.map((k) => `${formatPropertyKey(k)}:${recur(safeGet(v, k), d)}`).join(",")}}`;
          output = wrap(v, body);
        } else {
          const body = `{
${keys.map((k) => `${ind(d + 1)}${formatPropertyKey(k)}: ${recur(safeGet(v, k), d + 1)}`).join(",\n")}
${ind(d)}}`;
          output = wrap(v, body);
        }
      }
      ancestors.delete(v);
      return output;
    }
    return String(v);
  }
  return recur(input, 0);
}
var CIRCULAR = "[Circular]";
function formatPropertyKey(name) {
  return typeof name === "string" ? JSON.stringify(name) : String(name);
}
function formatPath(path) {
  return path.map((key2) => `[${formatPropertyKey(key2)}]`).join("");
}
function formatDate(date) {
  try {
    return date.toISOString();
  } catch {
    return "Invalid Date";
  }
}
function safeToString(input) {
  try {
    const s = input.toString();
    return typeof s === "string" ? s : String(s);
  } catch {
    return "[toString threw]";
  }
}
function safeGet(input, key2) {
  try {
    return input[key2];
  } catch {
    return "[property access threw]";
  }
}
function formatJson(input, options) {
  const ancestors = [];
  let sources;
  return (
    JSON.stringify(
      input,
      function (key2, value) {
        const original = Object.getOwnPropertyDescriptor(
          sources?.get(this) ?? this,
          key2,
        )?.value;
        const redacted = hasProperty(original, symbolRedactable)
          ? redact(original)
          : redact(value);
        if (typeof redacted === "bigint") {
          return format(redacted);
        }
        if (typeof redacted !== "object" || redacted === null) {
          return redacted;
        }
        const current =
          redacted instanceof Error && !hasProperty(redacted, "toJSON")
            ? {
                ...redacted,
                name: redacted.name,
                message: redacted.message,
              }
            : redacted;
        while (
          ancestors.length > 0 &&
          ancestors[ancestors.length - 1] !== this
        ) {
          ancestors.pop();
        }
        if (ancestors.includes(redacted)) {
          return void 0;
        }
        ancestors.push(redacted);
        if (current !== redacted) {
          ancestors.push(current);
        }
        if (!hasGetter(current) || isJsonPrimitiveWrapper(current)) {
          return current;
        }
        const view = redactingView(current);
        (sources ??= /* @__PURE__ */ new WeakMap()).set(view, current);
        ancestors.push(view);
        return view;
      },
      options?.space,
    ) ?? "null"
  );
}
var lookupGetter = Object.prototype.__lookupGetter__;
function hasGetter(object) {
  const keys = Object.getOwnPropertyNames(object);
  for (let i = 0; i < keys.length; i++) {
    const getter =
      lookupGetter !== void 0
        ? lookupGetter.call(object, keys[i])
        : Object.getOwnPropertyDescriptor(object, keys[i])?.get;
    if (getter !== void 0) {
      return true;
    }
  }
  return false;
}
function redactingView(object) {
  const view = Array.isArray(object) ? [] : {};
  const keys = Array.isArray(object)
    ? Array.from(
        {
          length: object.length,
        },
        (_, i) => String(i),
      )
    : Object.keys(object);
  for (const key2 of keys) {
    Object.defineProperty(view, key2, {
      enumerable: true,
      get: () => {
        const value = Reflect.get(object, key2);
        return Object.getOwnPropertyDescriptor(object, key2)?.get !== void 0
          ? redact(value)
          : value;
      },
    });
  }
  return view;
}
function isJsonPrimitiveWrapper(object) {
  for (const valueOf of [
    Number.prototype.valueOf,
    Boolean.prototype.valueOf,
    String.prototype.valueOf,
  ]) {
    try {
      Reflect.apply(valueOf, object, []);
      return true;
    } catch {}
  }
  return false;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Inspectable.js
var NodeInspectSymbol = /* @__PURE__ */ Symbol.for(
  "nodejs.util.inspect.custom",
);
var toJson = (input) => {
  try {
    input = redact(input);
    if (
      hasProperty2(input, "toJSON") &&
      isFunction(input["toJSON"]) &&
      input["toJSON"].length === 0
    ) {
      return input.toJSON();
    } else if (Array.isArray(input)) {
      return input.map(toJson);
    }
    return input;
  } catch {
    return "[toJSON threw]";
  }
};
var toStringUnknown = (u, whitespace2 = 2) => {
  if (typeof u === "string") {
    return u;
  }
  try {
    return typeof u === "object"
      ? formatJson(u, {
          space: whitespace2,
        })
      : format(u, {
          space: whitespace2,
        });
  } catch {
    return String(u);
  }
};
var BaseProto = {
  toJSON() {
    return toJson(this);
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  toString() {
    return format(this.toJSON());
  },
};
var Class2 = class {
  /**
   * Node.js custom inspection method.
   *
   * **When to use**
   *
   * Use to expose the class JSON representation to Node.js inspection.
   *
   * @since 2.0.0
   */
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  /**
   * Returns a formatted string representation of this object.
   *
   * **When to use**
   *
   * Use to format the class JSON representation as a string.
   *
   * @since 2.0.0
   */
  toString() {
    return format(this.toJSON());
  }
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/stackTraceLimit.js
var isStackTraceLimitWritable = () => {
  const desc = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
  if (desc === void 0) {
    return Object.isExtensible(Error);
  }
  return Object.hasOwn(desc, "writable")
    ? desc.writable === true
    : desc.set !== void 0;
};
var canWriteStackTraceLimit = /* @__PURE__ */ isStackTraceLimitWritable();
var getStackTraceLimit = () => Error.stackTraceLimit;
var setStackTraceLimit = (value) => {
  if (canWriteStackTraceLimit) {
    Error.stackTraceLimit = value;
  }
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Utils.js
var SingleShotGen = class {
  constructor(self2) {
    this.value = self2;
    this.done = false;
  }
  /**
   * Yields the stored value once, then completes with the value sent back in.
   *
   * **When to use**
   *
   * Use to advance a `SingleShotGen` through its single yield and completion
   * step.
   *
   * @since 2.0.0
   */
  next(a) {
    if (this.done) {
      this.value = a;
      return this;
    }
    this.done = true;
    return {
      value: this.value,
      done: false,
    };
  }
};
var pickInternalCall = () => {
  const InternalTypeId = "~effect/Utils/internal";
  const standard = {
    [InternalTypeId]: (body) => {
      return body();
    },
  };
  const forced = {
    [InternalTypeId]: (body) => {
      try {
        return body();
      } finally {
      }
    },
  };
  const limit = getStackTraceLimit();
  if (limit === 0) return forced[InternalTypeId];
  setStackTraceLimit(2);
  const error = standard[InternalTypeId](() => new Error());
  setStackTraceLimit(limit);
  return error.stack?.includes(InternalTypeId) === true
    ? standard[InternalTypeId]
    : forced[InternalTypeId];
};
var internalCall = /* @__PURE__ */ pickInternalCall();

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/core.js
var EffectTypeId = `~effect/Effect`;
var ExitTypeId = `~effect/Exit`;
var effectVariance = {
  _A: identity,
  _E: identity,
  _R: identity,
};
var identifier = `${EffectTypeId}/identifier`;
var args = `${EffectTypeId}/args`;
var evaluate = `${EffectTypeId}/evaluate`;
var contA = `${EffectTypeId}/successCont`;
var contE = `${EffectTypeId}/failureCont`;
var contAll = `${EffectTypeId}/ensureCont`;
var Yield = /* @__PURE__ */ Symbol.for("effect/Effect/Yield");
var PipeInspectableProto = {
  pipe() {
    return pipeArguments(this, arguments);
  },
  toJSON() {
    return {
      ...this,
    };
  },
  toString() {
    return format(this.toJSON(), {
      ignoreToString: true,
      space: 2,
    });
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
};
var StructuralProto = {
  [symbol]() {
    return structureKeys(this, ownEnumerableKeys(this));
  },
  [symbol2](that) {
    const selfKeys = ownEnumerableKeys(this);
    if (selfKeys.length !== ownEnumerableKeys(that).length) return false;
    for (const key2 of selfKeys) {
      if (
        !Object.prototype.propertyIsEnumerable.call(that, key2) ||
        !equals3(this[key2], that[key2])
      ) {
        return false;
      }
    }
    return true;
  },
};
var EffectProto = {
  [EffectTypeId]: effectVariance,
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  },
};
var isEffect = (u) => hasProperty(u, EffectTypeId);
var isExit = (u) => hasProperty(u, ExitTypeId);
var CauseTypeId = "~effect/Cause";
var CauseReasonTypeId = "~effect/Cause/Reason";
var isCause = (self2) => hasProperty(self2, CauseTypeId);
var CauseImpl = class {
  constructor(failures) {
    this[CauseTypeId] = CauseTypeId;
    this.reasons = failures;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  toJSON() {
    return {
      _id: "Cause",
      reasons: this.reasons.map((f) => f.toJSON()),
    };
  }
  toString() {
    return `Cause(${format(this.reasons)})`;
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  [symbol2](that) {
    return (
      isCause(that) &&
      this.reasons.length === that.reasons.length &&
      this.reasons.every((e, i) => equals3(e, that.reasons[i]))
    );
  }
  [symbol]() {
    return array(this.reasons);
  }
};
var annotationsMap = /* @__PURE__ */ new WeakMap();
var annotateReasonMap = (reason, annotations, options) => {
  if (annotations.size === 0) return reason;
  const overwrite = options?.overwrite === true;
  const newAnnotations = new Map(reason.annotations);
  for (const [key2, value] of annotations) {
    if (overwrite || !newAnnotations.has(key2)) {
      newAnnotations.set(key2, value);
    }
  }
  if (!overwrite && newAnnotations.size === reason.annotations.size)
    return reason;
  const self2 = Object.assign(
    Object.create(Object.getPrototypeOf(reason)),
    reason,
  );
  self2.annotations = newAnnotations;
  return self2;
};
var ReasonBase = class {
  constructor(_tag, annotations, originalError) {
    if (
      annotations !== constEmptyAnnotations &&
      typeof originalError === "object" &&
      originalError !== null &&
      annotations.size > 0
    ) {
      const prevAnnotations = annotationsMap.get(originalError);
      if (prevAnnotations) {
        annotations = new Map([...prevAnnotations, ...annotations]);
      }
      annotationsMap.set(originalError, annotations);
    }
    this[CauseReasonTypeId] = CauseReasonTypeId;
    this.annotations = annotations;
    this._tag = _tag;
  }
  annotate(annotations, options) {
    return annotateReasonMap(this, annotations.mapUnsafe, options);
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  [NodeInspectSymbol]() {
    return this.toString();
  }
};
var constEmptyAnnotations = /* @__PURE__ */ new Map();
var Fail = class extends ReasonBase {
  constructor(error, annotations = constEmptyAnnotations) {
    super("Fail", annotations, error);
    this.error = error;
  }
  toString() {
    return `Fail(${format(this.error)})`;
  }
  toJSON() {
    return {
      _tag: "Fail",
      error: this.error,
    };
  }
  [symbol2](that) {
    return (
      isFailReason(that) &&
      equals3(this.error, that.error) &&
      equals3(this.annotations, that.annotations)
    );
  }
  [symbol]() {
    const error = hash2(this.error);
    return combine(combine(hash2(this.annotations), error), string(this._tag));
  }
};
var causeFromReasons = (reasons) => new CauseImpl(reasons);
var dedupeReasons = (self2, that) => {
  const buckets = /* @__PURE__ */ new Map();
  const out = [];
  for (const reason of self2.concat(that)) {
    const hash3 = hash2(reason);
    const bucket = buckets.get(hash3);
    if (bucket === void 0) {
      buckets.set(hash3, [reason]);
    } else if (bucket.some((previous) => equals3(previous, reason))) {
      continue;
    } else {
      bucket.push(reason);
    }
    out.push(reason);
  }
  return out;
};
var causeCombine = /* @__PURE__ */ dual(2, (self2, that) => {
  if (self2.reasons.length === 0) {
    return that;
  } else if (that.reasons.length === 0) {
    return self2;
  }
  const reasons = dedupeReasons(self2.reasons, that.reasons);
  return reasons.length === self2.reasons.length &&
    reasons.every((reason, i) => reason === self2.reasons[i])
    ? self2
    : new CauseImpl(reasons);
});
var causeAddInterrupts = (self2, interrupts) => {
  const reasons = self2.reasons.slice();
  for (const reason of interrupts.reasons) {
    if (
      isInterruptReason(reason) &&
      !reasons.some(
        (r2) =>
          isInterruptReason(r2) &&
          r2.fiberId === reason.fiberId &&
          r2.annotations === reason.annotations,
      )
    ) {
      reasons.push(reason);
    }
  }
  return reasons.length === self2.reasons.length
    ? self2
    : new CauseImpl(reasons);
};
var causeEmpty = /* @__PURE__ */ new CauseImpl([]);
var causeFail = (error) => new CauseImpl([new Fail(error)]);
var Die = class extends ReasonBase {
  constructor(defect, annotations = constEmptyAnnotations) {
    super("Die", annotations, defect);
    this.defect = defect;
  }
  toString() {
    return `Die(${format(this.defect)})`;
  }
  toJSON() {
    return {
      _tag: "Die",
      defect: this.defect,
    };
  }
  [symbol2](that) {
    return (
      isDieReason(that) &&
      equals3(this.defect, that.defect) &&
      equals3(this.annotations, that.annotations)
    );
  }
  [symbol]() {
    const defect = hash2(this.defect);
    return combine(combine(hash2(this.annotations), defect), string(this._tag));
  }
};
var causeDie = (defect) => new CauseImpl([new Die(defect)]);
var causeAnnotateMap = (self2, annotations, options) => {
  if (annotations.size === 0) return self2;
  return new CauseImpl(
    self2.reasons.map((f) => annotateReasonMap(f, annotations, options)),
  );
};
var isFailReason = (self2) => self2._tag === "Fail";
var isDieReason = (self2) => self2._tag === "Die";
var isInterruptReason = (self2) => self2._tag === "Interrupt";
function defaultEvaluate(_fiber) {
  return exitDie(`Effect.evaluate: Not implemented`);
}
var makePrimitiveProto = (options) => ({
  ...EffectProto,
  toJSON() {
    return {
      _id: "Effect",
      op: this[identifier],
      ...(args in this
        ? {
            args: this[args],
          }
        : void 0),
    };
  },
  [identifier]: options.op,
  [evaluate]: options[evaluate] ?? defaultEvaluate,
  [contA]: options[contA],
  [contE]: options[contE],
  [contAll]: options[contAll],
});
var makePrimitive = (options) => {
  const Proto2 = makePrimitiveProto(options);
  const PrimitiveImpl = function (value) {
    this[args] = value;
  };
  PrimitiveImpl.prototype = Proto2;
  return function (value) {
    return new PrimitiveImpl(value);
  };
};
var makeExit = (options) => {
  const opHash = string(options.op);
  const Proto2 = {
    [ExitTypeId]: ExitTypeId,
    _tag: options.op,
    get [options.prop]() {
      return this[args];
    },
    ...EffectProto,
    [identifier]: options.op,
    [evaluate]: options[evaluate],
    toString() {
      return `${options.op}(${format(this[args])})`;
    },
    toJSON() {
      return {
        _id: "Exit",
        _tag: options.op,
        [options.prop]: this[args],
      };
    },
    [symbol2](that) {
      return (
        isExit(that) &&
        that._tag === this._tag &&
        equals3(this[args], that[args])
      );
    },
    [symbol]() {
      return combine(opHash, hash2(this[args]));
    },
  };
  const ExitPrimitive = function (value) {
    this[args] = value;
  };
  ExitPrimitive.prototype = Proto2;
  return function (value) {
    return new ExitPrimitive(value);
  };
};
var exitSucceed = /* @__PURE__ */ makeExit({
  op: "Success",
  prop: "value",
  [evaluate](fiber2) {
    const cont = fiber2.getCont(contA);
    return cont
      ? cont[contA](this[args], fiber2, this)
      : fiber2.yieldWith(this);
  },
});
var StackTraceKey = "effect/Cause/StackTrace";
var InterruptorStackTrace = {
  key: "effect/Cause/InterruptorStackTrace",
};
var needsStackFrame = (cause) => {
  for (let i = 0; i < cause.reasons.length; i++) {
    if (!cause.reasons[i].annotations.has(StackTraceKey)) return true;
  }
  return false;
};
var exitFailCause = /* @__PURE__ */ makeExit({
  op: "Failure",
  prop: "cause",
  [evaluate](fiber2) {
    let cause = this[args];
    let annotated = false;
    if (fiber2.cache.stackFrame && needsStackFrame(cause)) {
      cause = causeAnnotateMap(
        cause,
        /* @__PURE__ */ new Map([[StackTraceKey, fiber2.cache.stackFrame]]),
      );
      annotated = true;
    }
    let cont = fiber2.getCont(contE);
    const interruptedCause = fiber2._interruptedCause;
    if (interruptedCause && fiber2.interruptible) {
      let skippedHandler = false;
      while (cont && fiber2.interruptible) {
        skippedHandler ||= identifier in cont;
        cont = fiber2.getCont(contE);
      }
      if (skippedHandler) {
        cause = causeFromReasons(
          cause.reasons.filter((reason) => reason._tag !== "Fail"),
        );
      }
      cause = causeAddInterrupts(cause, interruptedCause);
      annotated = true;
    }
    return cont
      ? cont[contE](cause, fiber2, annotated ? void 0 : this)
      : fiber2.yieldWith(annotated ? exitFailCause(cause) : this);
  },
});
var exitFail = (e) => exitFailCause(causeFail(e));
var exitDie = (defect) => exitFailCause(causeDie(defect));
var withFiber = /* @__PURE__ */ makePrimitive({
  op: "WithFiber",
  [evaluate](fiber2) {
    return this[args](fiber2);
  },
});
var withFiberSucceed = /* @__PURE__ */ makePrimitive({
  op: "WithFiberSucceed",
  [evaluate](fiber2) {
    const value = this[args](fiber2);
    const cont = fiber2.getCont(contA);
    return cont
      ? cont[contA](value, fiber2)
      : fiber2.yieldWith(exitSucceed(value));
  },
});
var YieldableError = /* @__PURE__ */ (function () {
  class YieldableError2 extends globalThis.Error {}
  const proto = /* @__PURE__ */ makePrimitiveProto({
    op: "YieldableError",
    [evaluate]() {
      return exitFail(this);
    },
  });
  delete proto.toString;
  Object.assign(YieldableError2.prototype, proto);
  return YieldableError2;
})();
var Error2 = /* @__PURE__ */ (function () {
  const plainArgsSymbol = /* @__PURE__ */ Symbol.for(
    "effect/Data/Error/plainArgs",
  );
  return class Base extends YieldableError {
    constructor(args2) {
      super(
        args2?.message,
        args2?.cause
          ? {
              cause: args2.cause,
            }
          : void 0,
      );
      if (args2) {
        assignProperties(this, args2);
        Object.defineProperty(this, plainArgsSymbol, {
          value: args2,
          enumerable: false,
        });
      }
    }
    toJSON() {
      return {
        ...this[plainArgsSymbol],
        ...this,
      };
    }
  };
})();
var TaggedError = (tag2) => {
  class Base extends Error2 {
    _tag = tag2;
  }
  Base.prototype.name = tag2;
  return Base;
};
var NoSuchElementErrorTypeId = "~effect/Cause/NoSuchElementError";
var NoSuchElementError = class
  extends /* @__PURE__ */ TaggedError("NoSuchElementError")
{
  [NoSuchElementErrorTypeId] = NoSuchElementErrorTypeId;
  constructor(message) {
    super({
      message,
    });
  }
};
var DoneTypeId = "~effect/Cause/Done";
var isDone = (u) => hasProperty(u, DoneTypeId);
var DoneVoid = {
  [DoneTypeId]: DoneTypeId,
  _tag: "Done",
  value: void 0,
};
var Done = (value) => {
  if (value === void 0) return DoneVoid;
  return {
    [DoneTypeId]: DoneTypeId,
    _tag: "Done",
    value,
  };
};
var doneVoid = /* @__PURE__ */ exitFail(DoneVoid);
var done = (value) => {
  if (value === void 0) return doneVoid;
  return exitFail(Done(value));
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Effectable.js
var Prototype2 = (options) =>
  makePrimitiveProto({
    op: options.label,
    [evaluate]: options.evaluate,
  });

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/fiberCachedKeys.js
var SchedulerKey = "effect/Scheduler";
var MaxOpsBeforeYieldKey = "effect/Scheduler/MaxOpsBeforeYield";
var PreventSchedulerYieldKey = "effect/Scheduler/PreventSchedulerYield";
var TracerKey = "effect/Tracer";
var ParentSpanKey = "effect/Tracer/ParentSpan";
var TracerEnabledKey = "effect/References/TracerEnabled";
var CurrentStackFrameKey = "effect/References/CurrentStackFrame";
var CurrentLogLevelKey = "effect/References/CurrentLogLevel";
var MinimumLogLevelKey = "effect/References/MinimumLogLevel";
var FiberRuntimeMetricsKey = "effect/Metric/FiberRuntimeMetrics";
var SupervisorKey = "effect/Supervisor";
var defaultMaxOpsBeforeYield = 2048;
var defaultPreventSchedulerYield = false;
var defaultTracerEnabled = true;
var defaultCurrentLogLevel = "Info";
var defaultMinimumLogLevel = "Info";
var runtimeKeys = [
  SchedulerKey,
  TracerKey,
  TracerEnabledKey,
  ParentSpanKey,
  CurrentLogLevelKey,
  MinimumLogLevelKey,
  CurrentStackFrameKey,
  FiberRuntimeMetricsKey,
  SupervisorKey,
  MaxOpsBeforeYieldKey,
  PreventSchedulerYieldKey,
];
var fiberCachedKeys = /* @__PURE__ */ new Set(runtimeKeys);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/option.js
var TypeId = "~effect/Option";
var CommonProto = {
  [TypeId]: {
    _A: (_) => _,
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  },
};
var SomeProto = /* @__PURE__ */ Object.defineProperty(
  /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto), {
    _tag: "Some",
    _op: "Some",
    [symbol2](that) {
      return isOption(that) && isSome(that) && equals3(this.value, that.value);
    },
    [symbol]() {
      return combine2(hash2(this._tag))(hash2(this.value));
    },
    toString() {
      return `some(${format(this.value)})`;
    },
    toJSON() {
      return {
        _id: "Option",
        _tag: this._tag,
        value: toJson(this.value),
      };
    },
  }),
  "valueOrUndefined",
  {
    get() {
      return this.value;
    },
  },
);
var NoneHash = /* @__PURE__ */ hash2("None");
var NoneProto = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ Object.create(CommonProto),
  {
    _tag: "None",
    _op: "None",
    valueOrUndefined: void 0,
    [symbol2](that) {
      return isOption(that) && isNone(that);
    },
    [symbol]() {
      return NoneHash;
    },
    toString() {
      return `none()`;
    },
    toJSON() {
      return {
        _id: "Option",
        _tag: this._tag,
      };
    },
  },
);
var isOption = (input) => hasProperty2(input, TypeId);
var isNone = (fa) => fa._tag === "None";
var isSome = (fa) => fa._tag === "Some";
var none = /* @__PURE__ */ Object.create(NoneProto);
var SomeImpl = function (value) {
  this.value = value;
};
SomeImpl.prototype = SomeProto;
var some = (value) => new SomeImpl(value);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/result.js
var TypeId2 = "~effect/Result";
var CommonProto2 = {
  [TypeId2]: {
    /* v8 ignore next 2 */
    _A: (_) => _,
    _E: (_) => _,
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  },
};
var SuccessProto = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ Object.create(CommonProto2),
  {
    _tag: "Success",
    _op: "Success",
    [symbol2](that) {
      return (
        isResult(that) && isSuccess(that) && equals3(this.success, that.success)
      );
    },
    [symbol]() {
      return combine2(hash2(this._tag))(hash2(this.success));
    },
    toString() {
      return `success(${format(this.success)})`;
    },
    toJSON() {
      return {
        _id: "Result",
        _tag: this._tag,
        success: toJson(this.success),
      };
    },
  },
);
var FailureProto = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ Object.create(CommonProto2),
  {
    _tag: "Failure",
    _op: "Failure",
    [symbol2](that) {
      return (
        isResult(that) && isFailure(that) && equals3(this.failure, that.failure)
      );
    },
    [symbol]() {
      return combine2(hash2(this._tag))(hash2(this.failure));
    },
    toString() {
      return `failure(${format(this.failure)})`;
    },
    toJSON() {
      return {
        _id: "Result",
        _tag: this._tag,
        failure: toJson(this.failure),
      };
    },
  },
);
var isResult = (input) => hasProperty2(input, TypeId2);
var isFailure = (result2) => result2._tag === "Failure";
var isSuccess = (result2) => result2._tag === "Success";
var FailureImpl = function (failure) {
  this.failure = failure;
};
FailureImpl.prototype = FailureProto;
var fail = (failure) => new FailureImpl(failure);
var SuccessImpl = function (success) {
  this.success = success;
};
SuccessImpl.prototype = SuccessProto;
var succeed = (success) => new SuccessImpl(success);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Order.js
function make(compare) {
  return (self2, that) => (self2 === that ? 0 : compare(self2, that));
}
var Number2 = /* @__PURE__ */ make((self2, that) => {
  if (globalThis.Number.isNaN(self2) && globalThis.Number.isNaN(that)) return 0;
  if (globalThis.Number.isNaN(self2)) return -1;
  if (globalThis.Number.isNaN(that)) return 1;
  return self2 < that ? -1 : 1;
});
var mapInput = /* @__PURE__ */ dual(2, (self2, f) =>
  make((b1, b2) => self2(f(b1), f(b2))),
);
var isGreaterThan = (O) => dual(2, (self2, that) => O(self2, that) === 1);
var min = (O) =>
  dual(2, (self2, that) =>
    self2 === that || O(self2, that) < 1 ? self2 : that,
  );

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Option.js
var none2 = () => none;
var some2 = some;
var isNone2 = isNone;
var match = /* @__PURE__ */ dual(2, (self2, { onNone, onSome }) =>
  isNone2(self2) ? onNone() : onSome(self2.value),
);
var getOrElse = /* @__PURE__ */ dual(2, (self2, onNone) =>
  isNone2(self2) ? onNone() : self2.value,
);
var getOrNull = /* @__PURE__ */ getOrElse(constNull);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Context.js
var ServiceTypeId = "~effect/Context/Service";
var Service = function () {
  function KeyClass() {}
  const self2 = KeyClass;
  Object.setPrototypeOf(self2, ServiceProto);
  const init2 = (key2, options) => {
    self2.key = key2;
    if (options?.defaultValue) {
      self2[ReferenceTypeId] = ReferenceTypeId;
      self2.defaultValue = options.defaultValue;
    }
    if (options?.make) {
      self2.make = options.make;
    }
    if (options?.fiberCached) {
      fiberCachedKeys.add(key2);
    }
    return self2;
  };
  return arguments.length > 0 ? init2(arguments[0], arguments[1]) : init2;
};
var ServiceProto = /* @__PURE__ */ Object.assign(
  {
    [ServiceTypeId]: ServiceTypeId,
  },
  /* @__PURE__ */ Prototype2({
    label: "Service",
    evaluate(fiber2) {
      return exitSucceed(get3(fiber2.context, this));
    },
  }),
  {
    toJSON() {
      return {
        _id: "Service",
        key: this.key,
      };
    },
    of(self2) {
      return self2;
    },
    context(self2) {
      return make2(this, self2);
    },
    use(f) {
      return withFiber((fiber2) => f(get3(fiber2.context, this)));
    },
    useSync(f) {
      return withFiber((fiber2) => exitSucceed(f(get3(fiber2.context, this))));
    },
  },
);
var ReferenceTypeId = "~effect/Context/Reference";
var TypeId3 = "~effect/Context";
var FlattenAfterBaseHits = 8;
var makeFlat = (cacheRoot, base, maxDepth) => {
  const self2 = Object.create(Proto);
  self2.cacheRoot = cacheRoot ?? {};
  self2.base = base;
  self2.depth = 0;
  self2.maxDepth = maxDepth;
  return self2;
};
var makeOverlay = (cacheRoot, base, overlay, depth, maxDepth) => {
  const self2 = Object.create(OverlayProto);
  self2.cacheRoot = cacheRoot ?? {};
  self2.base = base;
  self2.overlay = overlay;
  self2.depth = depth;
  self2._flat = void 0;
  self2.baseHits = 0;
  self2.maxDepth = maxDepth;
  return self2;
};
var applyOverlays = (map6, overlay) => {
  if (!overlay) return;
  applyOverlays(map6, overlay.parent);
  map6.set(overlay.key, overlay.value);
};
var replaceOverlay = (overlay, key2, value) => {
  let target = overlay;
  while (target !== void 0 && target.key !== key2) target = target.parent;
  if (target === void 0) return void 0;
  const replaced = {
    key: key2,
    value,
    parent: target.parent,
  };
  let head3;
  let tail;
  for (let node = overlay; node !== target; node = node.parent) {
    const copy2 = {
      key: node.key,
      value: node.value,
      parent: replaced,
    };
    if (tail === void 0) head3 = copy2;
    else tail.parent = copy2;
    tail = copy2;
  }
  return head3 ?? replaced;
};
var flatten2 = (self2) => {
  if (self2._flat) return self2._flat;
  if (!self2.overlay) return (self2._flat = self2.base);
  const map6 = new Map(self2.base);
  applyOverlays(map6, self2.overlay);
  return (self2._flat = map6);
};
var copyMap = (self2) => {
  const map6 = new Map(self2._flat ?? self2.base);
  if (!self2._flat) applyOverlays(map6, self2.overlay);
  return map6;
};
var notFound = /* @__PURE__ */ Symbol();
var lookup = (self2, key2) => {
  const impl = self2;
  if (impl.overlay !== void 0) return overlayLookup(impl, key2);
  const value = impl.base.get(key2);
  return value === void 0 && !impl.base.has(key2) ? notFound : value;
};
var overlayLookup = (self2, key2) => {
  for (let overlay = self2.overlay; overlay; overlay = overlay.parent) {
    if (overlay.key === key2) return overlay.value;
  }
  const value = self2.base.get(key2);
  if (value === void 0 && !self2.base.has(key2)) return notFound;
  if (
    ++self2.baseHits >= self2.base.size &&
    self2.baseHits >= FlattenAfterBaseHits
  ) {
    self2.base = self2.mapUnsafe;
    self2.overlay = void 0;
    self2.depth = 0;
  }
  return value;
};
var makeUnsafe = (mapUnsafe, options) => {
  const maxDepth = options?.maxDepth;
  return makeFlat(
    void 0,
    mapUnsafe,
    Number.isInteger(maxDepth) && maxDepth >= 0 ? maxDepth : 8,
  );
};
var Proto = {
  get mapUnsafe() {
    return this.base;
  },
  ...PipeInspectableProto,
  [TypeId3]: {
    _Services: identity,
  },
  toJSON() {
    return {
      _id: "Context",
      services: Array.from(this.mapUnsafe, ([key2, value]) => ({
        key: key2,
        value,
      })),
    };
  },
  [symbol2](that) {
    if (!isContext(that)) return false;
    const self2 = this.mapUnsafe;
    const other = that.mapUnsafe;
    if (self2.size !== other.size) return false;
    for (const [key2, value] of self2) {
      if (!other.has(key2) || !equals3(value, other.get(key2))) return false;
    }
    return true;
  },
  [symbol]() {
    return number(this.mapUnsafe.size);
  },
};
var OverlayProto = /* @__PURE__ */ Object.create(Proto, {
  mapUnsafe: {
    get() {
      return flatten2(this);
    },
    enumerable: true,
    configurable: true,
  },
});
var hasSameCache = (self2, that) => self2.cacheRoot === that.cacheRoot;
var isContext = (u) => hasProperty(u, TypeId3);
var isReference = (u) => !!u[ReferenceTypeId];
var empty = () => emptyContext2;
var emptyContext2 = /* @__PURE__ */ makeUnsafe(/* @__PURE__ */ new Map());
var make2 = (key2, service2) =>
  makeUnsafe(/* @__PURE__ */ new Map([[key2.key, service2]]));
var add = /* @__PURE__ */ dual(3, (self2, key2, service2) =>
  addUnsafe(self2, key2.key, service2),
);
var addUnsafe = (self2, key2, service2) => {
  const impl = self2;
  const cacheRoot = fiberCachedKeys.has(key2) ? void 0 : impl.cacheRoot;
  const overlay = replaceOverlay(impl.overlay, key2, service2);
  if (overlay !== void 0) {
    return makeOverlay(
      cacheRoot,
      impl.base,
      overlay,
      impl.depth,
      impl.maxDepth,
    );
  }
  if (impl.depth >= impl.maxDepth) {
    const map6 = copyMap(impl);
    map6.set(key2, service2);
    return makeFlat(cacheRoot, map6, impl.maxDepth);
  }
  return makeOverlay(
    cacheRoot,
    impl.base,
    {
      key: key2,
      value: service2,
      parent: impl.overlay,
    },
    impl.depth + 1,
    impl.maxDepth,
  );
};
var getOrUndefinedUnsafe = (self2, key2) => {
  const value = lookup(self2, key2);
  return value === notFound ? void 0 : value;
};
var getUnsafe = /* @__PURE__ */ dual(2, (self2, service2) => {
  const value = lookup(self2, service2.key);
  if (value === notFound) {
    if (isReference(service2)) return getDefaultValue(service2);
    throw serviceNotFoundError(service2);
  }
  return value;
});
var get3 = getUnsafe;
var defaultValueCacheKey = "~effect/Context/defaultValue";
var getDefaultValue = (ref) => {
  if (defaultValueCacheKey in ref) {
    return ref[defaultValueCacheKey];
  }
  return (ref[defaultValueCacheKey] = ref.defaultValue());
};
var getReferenceUnsafe = (self2, ref) => {
  const value = lookup(self2, ref.key);
  return value === notFound ? getDefaultValue(ref) : value;
};
var ServiceNotFoundErrorTypeId = "~effect/Context/ServiceNotFoundError";
var serviceNotFoundError = (service2) => {
  const error = Object.assign(
    new Error(`Service not found${service2.key ? `: ${service2.key}` : ""}`),
    {
      key: service2.key,
    },
  );
  Object.defineProperty(error, ServiceNotFoundErrorTypeId, {
    value: ServiceNotFoundErrorTypeId,
  });
  if (error.stack) {
    const lines = error.stack.split("\n");
    lines.splice(1, 3);
    error.stack = lines.join("\n");
  }
  return error;
};
var merge = /* @__PURE__ */ dual(2, (self2, that) => {
  const impl = self2;
  if (impl.overlay === void 0 && impl.base.size === 0) return that;
  const right = that.mapUnsafe;
  if (right.size === 0) return self2;
  let cacheRoot = isContext(impl.cacheRoot) ? void 0 : impl.cacheRoot;
  right.forEach((_, key2) => {
    if (fiberCachedKeys.has(key2)) cacheRoot = void 0;
  });
  if (right.size <= impl.maxDepth) {
    const entries = /* @__PURE__ */ new Map();
    applyOverlays(entries, impl.overlay);
    right.forEach((value, key2) => entries.set(key2, value));
    let overlay;
    for (const [key2, value] of entries) {
      if (entries.size > impl.maxDepth || impl.base.has(key2)) {
        overlay = void 0;
        break;
      }
      overlay = {
        key: key2,
        value,
        parent: overlay,
      };
    }
    if (overlay)
      return makeOverlay(
        cacheRoot,
        impl.base,
        overlay,
        entries.size,
        impl.maxDepth,
      );
  }
  const map6 = copyMap(impl);
  right.forEach((value, key2) => map6.set(key2, value));
  return makeFlat(cacheRoot, map6, impl.maxDepth);
});
var Reference = Service;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Duration.js
var TypeId4 = "~effect/Duration";
var bigint0 = /* @__PURE__ */ BigInt(0);
var bigint1 = /* @__PURE__ */ BigInt(1);
var bigint2 = /* @__PURE__ */ BigInt(2);
var bigint10 = /* @__PURE__ */ BigInt(10);
var bigint1e3 = /* @__PURE__ */ BigInt(1e3);
var bigint1e6 = /* @__PURE__ */ BigInt(1e6);
var bigint1e9 = /* @__PURE__ */ BigInt(1e9);
var bigintNanosPerMinute = /* @__PURE__ */ BigInt(6e10);
var bigintNanosPerHour = /* @__PURE__ */ BigInt(36e11);
var bigintNanosPerDay = /* @__PURE__ */ BigInt(864e11);
var bigintNanosPerWeek = /* @__PURE__ */ BigInt(6048e11);
var roundTiesAwayFromZero = (input) =>
  BigInt(Math.sign(input) * Math.round(Math.abs(input)));
var roundMillisToNanos = (millis2) =>
  Number.isInteger(millis2)
    ? BigInt(millis2) * bigint1e6
    : roundTiesAwayFromZero(millis2 * 1e6);
var fromNanosNumber = (nanos2) =>
  make3(Number.isFinite(nanos2) ? roundTiesAwayFromZero(nanos2) : nanos2);
var nanosToUnit = (nanos2, divisor) => {
  const value = Number(nanos2);
  if (Number.isFinite(value)) return value / divisor;
  const scale = BigInt(divisor);
  return Number(nanos2 / scale) + Number(nanos2 % scale) / divisor;
};
var parseNanos = (input, scale) => {
  const decimalIndex = input.indexOf(".");
  if (decimalIndex === -1) return BigInt(input) * scale;
  const isNegative = input[0] === "-";
  const fractional = input.slice(decimalIndex + 1);
  const fractionalScale = bigint10 ** BigInt(fractional.length);
  const scaled =
    (BigInt(input.slice(isNegative ? 1 : 0, decimalIndex)) * fractionalScale +
      BigInt(fractional)) *
    scale;
  return divideTiesAwayFromZero(isNegative ? -scaled : scaled, fractionalScale);
};
var divideTiesAwayFromZero = (numerator, denominator) => {
  const absolute = numerator < bigint0 ? -numerator : numerator;
  const rounded =
    absolute / denominator +
    ((absolute % denominator) * bigint2 >= denominator ? bigint1 : bigint0);
  return numerator < bigint0 ? -rounded : rounded;
};
var fromMillisString = (input, scale) => {
  const millis2 = Number(input) * scale;
  if (!Number.isFinite(millis2)) return make3(millis2);
  const nanos2 = parseNanos(input, BigInt(scale) * bigint1e6);
  return make3(
    Number.isInteger(millis2) && BigInt(millis2) * bigint1e6 === nanos2
      ? millis2
      : nanos2,
  );
};
var DURATION_REGEXP =
  /^(-?\d+(?:\.\d+)?)\s+(nanos?|micros?|millis?|seconds?|minutes?|hours?|days?|weeks?)$/;
var fromInputUnsafe = (input) => {
  switch (typeof input) {
    case "number":
      return millis(input);
    case "bigint":
      return nanos(input);
    case "string": {
      if (input === "Infinity") {
        return infinity;
      }
      if (input === "-Infinity") {
        return negativeInfinity;
      }
      const match5 = DURATION_REGEXP.exec(input);
      if (!match5) break;
      const [_, valueStr, unit] = match5;
      if (unit === "nano" || unit === "nanos") {
        return nanos(parseNanos(valueStr, bigint1));
      }
      if (unit === "micro" || unit === "micros") {
        return nanos(parseNanos(valueStr, bigint1e3));
      }
      switch (unit) {
        case "milli":
        case "millis":
          return fromMillisString(valueStr, 1);
        case "second":
        case "seconds":
          return fromMillisString(valueStr, 1e3);
        case "minute":
        case "minutes":
          return fromMillisString(valueStr, 6e4);
        case "hour":
        case "hours":
          return fromMillisString(valueStr, 36e5);
        case "day":
        case "days":
          return fromMillisString(valueStr, 864e5);
        case "week":
        case "weeks":
          return fromMillisString(valueStr, 6048e5);
      }
      break;
    }
    case "object": {
      if (input === null) break;
      if (TypeId4 in input) return input;
      if (Array.isArray(input)) {
        if (input.length !== 2 || !input.every(isNumber)) {
          return invalid(input);
        }
        if (Number.isNaN(input[0]) || Number.isNaN(input[1])) {
          return zero;
        }
        if (input[0] === -Infinity || input[1] === -Infinity) {
          return negativeInfinity;
        }
        if (input[0] === Infinity || input[1] === Infinity) {
          return infinity;
        }
        const nanos3 = input[0] * 1e9 + input[1];
        return Number.isFinite(nanos3) &&
          Number.isInteger(input[0]) &&
          Number.isInteger(input[1])
          ? make3(BigInt(input[0]) * bigint1e9 + BigInt(input[1]))
          : fromNanosNumber(nanos3);
      }
      const obj = input;
      let millis2 = 0;
      if (obj.weeks) millis2 += obj.weeks * 6048e5;
      if (obj.days) millis2 += obj.days * 864e5;
      if (obj.hours) millis2 += obj.hours * 36e5;
      if (obj.minutes) millis2 += obj.minutes * 6e4;
      if (obj.seconds) millis2 += obj.seconds * 1e3;
      if (obj.milliseconds) millis2 += obj.milliseconds;
      if (!obj.microseconds && !obj.nanoseconds) {
        if (!Number.isFinite(millis2)) return make3(millis2);
        const exact2 = sumObjectNanos(obj);
        return exact2 === void 0 || BigInt(millis2) * bigint1e6 === exact2
          ? make3(millis2)
          : make3(exact2);
      }
      const nanos2 =
        millis2 * 1e6 + (obj.microseconds ?? 0) * 1e3 + (obj.nanoseconds ?? 0);
      const exact = Number.isFinite(nanos2) ? sumObjectNanos(obj) : void 0;
      return exact === void 0 ? fromNanosNumber(nanos2) : make3(exact);
    }
  }
  return invalid(input);
};
var isIntegerOrUnset = (n) => !n || Number.isInteger(n);
var sumObjectNanos = (obj) => {
  if (
    !isIntegerOrUnset(obj.weeks) ||
    !isIntegerOrUnset(obj.days) ||
    !isIntegerOrUnset(obj.hours) ||
    !isIntegerOrUnset(obj.minutes) ||
    !isIntegerOrUnset(obj.seconds) ||
    !isIntegerOrUnset(obj.milliseconds) ||
    !isIntegerOrUnset(obj.microseconds) ||
    !isIntegerOrUnset(obj.nanoseconds)
  )
    return void 0;
  let nanos2 = bigint0;
  if (obj.weeks) nanos2 += BigInt(obj.weeks) * bigintNanosPerWeek;
  if (obj.days) nanos2 += BigInt(obj.days) * bigintNanosPerDay;
  if (obj.hours) nanos2 += BigInt(obj.hours) * bigintNanosPerHour;
  if (obj.minutes) nanos2 += BigInt(obj.minutes) * bigintNanosPerMinute;
  if (obj.seconds) nanos2 += BigInt(obj.seconds) * bigint1e9;
  if (obj.milliseconds) nanos2 += BigInt(obj.milliseconds) * bigint1e6;
  if (obj.microseconds) nanos2 += BigInt(obj.microseconds) * bigint1e3;
  if (obj.nanoseconds) nanos2 += BigInt(obj.nanoseconds);
  return nanos2;
};
var invalid = (input) => {
  throw new Error(`Invalid Input: ${input}`);
};
var zeroDurationValue = {
  _tag: "Millis",
  millis: 0,
};
var infinityDurationValue = {
  _tag: "Infinity",
};
var negativeInfinityDurationValue = {
  _tag: "NegativeInfinity",
};
var DurationProto = {
  [TypeId4]: TypeId4,
  [symbol]() {
    switch (this.value._tag) {
      case "Millis":
        return hash2(roundMillisToNanos(this.value.millis));
      case "Nanos":
        return hash2(this.value.nanos);
      default:
        return structure(this.value);
    }
  },
  [symbol2](that) {
    return isDuration(that) && equals4(this, that);
  },
  toString() {
    switch (this.value._tag) {
      case "Infinity":
        return "Infinity";
      case "NegativeInfinity":
        return "-Infinity";
      case "Nanos":
        return `${this.value.nanos} nanos`;
      case "Millis":
        return `${this.value.millis} millis`;
    }
  },
  toJSON() {
    switch (this.value._tag) {
      case "Millis":
        return {
          _id: "Duration",
          _tag: "Millis",
          millis: this.value.millis,
        };
      case "Nanos":
        return {
          _id: "Duration",
          _tag: "Nanos",
          nanos: String(this.value.nanos),
        };
      case "Infinity":
        return {
          _id: "Duration",
          _tag: "Infinity",
        };
      case "NegativeInfinity":
        return {
          _id: "Duration",
          _tag: "NegativeInfinity",
        };
    }
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var make3 = (input) => {
  const duration = Object.create(DurationProto);
  if (typeof input === "number") {
    if (isNaN(input) || input === 0 || Object.is(input, -0)) {
      duration.value = zeroDurationValue;
    } else if (!Number.isFinite(input)) {
      duration.value =
        input > 0 ? infinityDurationValue : negativeInfinityDurationValue;
    } else if (!Number.isInteger(input)) {
      duration.value = {
        _tag: "Nanos",
        nanos: roundMillisToNanos(input),
      };
    } else {
      duration.value = {
        _tag: "Millis",
        millis: input,
      };
    }
  } else if (input === bigint0) {
    duration.value = zeroDurationValue;
  } else {
    duration.value = {
      _tag: "Nanos",
      nanos: input,
    };
  }
  return duration;
};
var isDuration = (u) => hasProperty2(u, TypeId4);
var zero = /* @__PURE__ */ make3(0);
var infinity = /* @__PURE__ */ make3(Infinity);
var negativeInfinity = /* @__PURE__ */ make3(-Infinity);
var nanos = (nanos2) => make3(nanos2);
var millis = (millis2) => make3(millis2);
var toMillis = (self2) =>
  match2(fromInputUnsafe(self2), {
    onMillis: identity,
    onNanos: (nanos2) => nanosToUnit(nanos2, 1e6),
    onInfinity: () => Infinity,
    onNegativeInfinity: () => -Infinity,
  });
var toNanosUnsafe = (input) => {
  const self2 = fromInputUnsafe(input);
  switch (self2.value._tag) {
    case "Infinity":
    case "NegativeInfinity":
      throw new Error("Cannot convert infinite duration to nanos");
    case "Nanos":
      return self2.value.nanos;
    case "Millis":
      return roundMillisToNanos(self2.value.millis);
  }
};
var match2 = /* @__PURE__ */ dual(2, (self2, options) => {
  switch (self2.value._tag) {
    case "Millis":
      return options.onMillis(self2.value.millis);
    case "Nanos":
      return options.onNanos(self2.value.nanos);
    case "Infinity":
      return options.onInfinity();
    case "NegativeInfinity":
      return (options.onNegativeInfinity ?? options.onInfinity)();
  }
});
var matchPair = /* @__PURE__ */ dual(3, (self2, that, options) => {
  if (
    self2.value._tag === "Infinity" ||
    self2.value._tag === "NegativeInfinity" ||
    that.value._tag === "Infinity" ||
    that.value._tag === "NegativeInfinity"
  )
    return options.onInfinity(self2, that);
  if (self2.value._tag === "Millis") {
    return that.value._tag === "Millis"
      ? options.onMillis(self2.value.millis, that.value.millis)
      : options.onNanos(toNanosUnsafe(self2), that.value.nanos);
  } else {
    return options.onNanos(self2.value.nanos, toNanosUnsafe(that));
  }
});
var Order = /* @__PURE__ */ make((self2, that) =>
  matchPair(self2, that, {
    onMillis: (self3, that2) => (self3 < that2 ? -1 : self3 > that2 ? 1 : 0),
    onNanos: (self3, that2) => (self3 < that2 ? -1 : self3 > that2 ? 1 : 0),
    onInfinity: (self3, that2) => {
      if (self3.value._tag === that2.value._tag) return 0;
      if (self3.value._tag === "Infinity") return 1;
      if (self3.value._tag === "NegativeInfinity") return -1;
      if (that2.value._tag === "Infinity") return -1;
      return 1;
    },
  }),
);
var Equivalence = (self2, that) =>
  matchPair(self2, that, {
    onMillis: (self3, that2) => self3 === that2,
    onNanos: (self3, that2) => self3 === that2,
    onInfinity: (self3, that2) => self3.value._tag === that2.value._tag,
  });
var min2 = /* @__PURE__ */ min(Order);
var equals4 = /* @__PURE__ */ dual(2, (self2, that) =>
  Equivalence(self2, that),
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/array.js
var isArrayNonEmpty = (self2) => self2.length > 0;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Result.js
var succeed2 = succeed;
var fail2 = fail;
var isFailure2 = isFailure;
var match3 = /* @__PURE__ */ dual(2, (self2, { onFailure, onSuccess }) =>
  isFailure2(self2) ? onFailure(self2.failure) : onSuccess(self2.success),
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Array.js
var Array2 = globalThis.Array;
var fromIterable = (collection) =>
  Array2.isArray(collection) ? collection : Array2.from(collection);
var isArray = Array2.isArray;
var isArrayNonEmpty2 = isArrayNonEmpty;
var isReadonlyArrayNonEmpty = isArrayNonEmpty;
var empty2 = () => [];
var map = /* @__PURE__ */ dual(2, (self2, f) => self2.map(f));

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Scheduler.js
var defaultScheduler;
var getDefaultScheduler = () => (defaultScheduler ??= new MixedScheduler());
var setMicrotask = (f) => {
  let cancelled = false;
  Promise.resolve().then(() => {
    if (!cancelled) f();
  });
  return () => {
    cancelled = true;
  };
};
var postTask = (scheduler, f) => {
  let cancelled = false;
  scheduler.postTask(() => {
    if (cancelled) return;
    try {
      f();
    } catch (error) {
      setTimeout(() => {
        throw error;
      }, 0);
    }
  });
  return () => {
    cancelled = true;
  };
};
var setTimer =
  typeof globalThis.setImmediate === "function"
    ? (f) => {
        const timer = globalThis.setImmediate(f);
        return () => globalThis.clearImmediate(timer);
      }
    : (f) => {
        const scheduler = globalThis.scheduler;
        if (typeof scheduler?.postTask === "function")
          return postTask(scheduler, f);
        const timer = setTimeout(f, 0);
        return () => clearTimeout(timer);
      };
var setImmediate = (f) => {
  try {
    return setTimer(f);
  } catch {
    return setMicrotask(f);
  }
};
var MixedScheduler = class {
  executionMode;
  setImmediate;
  constructor(executionMode = "async", setImmediateFn) {
    this.executionMode = executionMode;
    this.setImmediate =
      setImmediateFn ??
      (executionMode === "sync" ? setMicrotask : setImmediate);
  }
  /**
   * Returns whether the fiber has reached its operation budget and should yield.
   *
   * **When to use**
   *
   * Use to decide whether a fiber should yield after consuming its current
   * operation budget.
   *
   * @since 2.0.0
   */
  shouldYield(fiber2) {
    return fiber2.currentOpCount >= fiber2.cache.maxOpsBeforeYield;
  }
  /**
   * Creates a dispatcher that schedules work through this scheduler.
   *
   * **When to use**
   *
   * Use when you need a standalone dispatcher from a scheduler instance, for
   * example in tests that enqueue tasks and then flush them deterministically.
   *
   * @since 4.0.0
   */
  makeDispatcher() {
    return new MixedSchedulerDispatcher(this.setImmediate);
  }
};
var MixedSchedulerDispatcher = class {
  // Sorted by priority, each bucket holding its tasks in FIFO order
  buckets = [];
  running = void 0;
  setImmediate;
  constructor(setImmediateFn) {
    this.setImmediate = setImmediateFn;
  }
  /**
   * @since 2.0.0
   */
  scheduleTask(task, priority) {
    const buckets = this.buckets;
    let index2 = 0;
    while (index2 < buckets.length && buckets[index2][0] < priority) index2++;
    if (index2 === buckets.length) {
      buckets.push([priority, [task]]);
    } else if (buckets[index2][0] === priority) {
      buckets[index2][1].push(task);
    } else {
      buckets.splice(index2, 0, [priority, [task]]);
    }
    this.running ??= this.setImmediate(this.afterScheduled);
  }
  /**
   * @since 2.0.0
   */
  afterScheduled = () => {
    this.running = void 0;
    this.runTasks();
  };
  /**
   * @since 2.0.0
   */
  runTasks() {
    const buckets = this.buckets;
    this.buckets = [];
    for (let i = 0; i < buckets.length; i++) {
      const toRun = buckets[i][1];
      for (let j = 0; j < toRun.length; j++) {
        toRun[j]();
      }
    }
  }
  /**
   * @since 2.0.0
   */
  flush() {
    while (this.buckets.length > 0) {
      this.running?.();
      this.running = void 0;
      this.runTasks();
    }
  }
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Data.js
var TaggedError2 = TaggedError;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/encoding/EncodingError.js
var EncodingErrorTypeId = "~effect/encoding/EncodingError";
var EncodingError = class
  extends /* @__PURE__ */ TaggedError2("EncodingError")
{
  /**
   * Marks this value as an encoding or decoding error for runtime guards.
   *
   * **When to use**
   *
   * Use to identify `EncodingError` instances through `isEncodingError`.
   *
   * @since 4.0.0
   */
  [EncodingErrorTypeId] = EncodingErrorTypeId;
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/references.js
var CurrentLogAnnotations = /* @__PURE__ */ Reference(
  "effect/References/CurrentLogAnnotations",
  {
    defaultValue: () => ({}),
  },
);
var UnhandledLogLevel = /* @__PURE__ */ Reference(
  "effect/References/UnhandledLogLevel",
  {
    defaultValue: () => "Error",
  },
);
var CurrentLogSpans = /* @__PURE__ */ Reference(
  "effect/References/CurrentLogSpans",
  {
    defaultValue: () => [],
  },
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/effect.js
var Interrupt = class extends ReasonBase {
  constructor(fiberId2, annotations = constEmptyAnnotations) {
    super("Interrupt", annotations, "Interrupted");
    this.fiberId = fiberId2;
  }
  toString() {
    return `Interrupt(${this.fiberId})`;
  }
  toJSON() {
    return {
      _tag: "Interrupt",
      fiberId: this.fiberId,
    };
  }
  [symbol2](that) {
    return (
      isInterruptReason(that) &&
      this.fiberId === that.fiberId &&
      this.annotations === that.annotations
    );
  }
  [symbol]() {
    return string(`${this._tag}:${this.fiberId}`);
  }
};
var causeInterrupt = (fiberId2) => new CauseImpl([new Interrupt(fiberId2)]);
var hasFails = (self2) => self2.reasons.some(isFailReason);
var findError = (self2) => {
  for (let i = 0; i < self2.reasons.length; i++) {
    const reason = self2.reasons[i];
    if (reason._tag === "Fail") {
      return succeed2(reason.error);
    }
  }
  return fail2(self2);
};
var hasDies = (self2) => self2.reasons.some(isDieReason);
var causeElectDefects = (self2) =>
  hasDies(self2) && hasFails(self2)
    ? causeFromReasons(
        self2.reasons.map((reason) =>
          reason._tag === "Fail" && !isDone(reason.error)
            ? new Die(reason.error, reason.annotations)
            : reason,
        ),
      )
    : self2;
var findRecoverableError = (self2) =>
  hasDies(self2) ? fail2(causeElectDefects(self2)) : findError(self2);
var hasInterrupts = (self2) => self2.reasons.some(isInterruptReason);
var causeMap = /* @__PURE__ */ dual(2, (self2, f) => {
  let hasFail = false;
  const failures = self2.reasons.map((failure) => {
    if (isFailReason(failure)) {
      hasFail = true;
      return new Fail(f(failure.error), failure.annotations);
    }
    return failure;
  });
  return hasFail ? causeFromReasons(failures) : self2;
});
var causePrettyErrors = (self2, options) => {
  const errors = [];
  const interrupts = [];
  if (self2.reasons.length === 0) return errors;
  const prevStackLimit = getStackTraceLimit();
  if (prevStackLimit !== 0) setStackTraceLimit(1);
  try {
    for (const failure of self2.reasons) {
      if (failure._tag === "Interrupt") {
        interrupts.push(failure);
        continue;
      }
      errors.push(
        causePrettyError(
          failure._tag === "Die" ? failure.defect : failure.error,
          failure.annotations,
          options,
        ),
      );
    }
    if (errors.length === 0) {
      const cause = new Error("The fiber was interrupted by:");
      cause.name = "InterruptCause";
      cause.stack = interruptCauseStack(cause, interrupts);
      const error = new globalThis.Error(
        "All fibers interrupted without error",
        {
          cause,
        },
      );
      error.name = "InterruptError";
      error.stack = `${error.name}: ${error.message}`;
      errors.push(causePrettyError(error, interrupts[0].annotations, options));
    }
  } finally {
    if (prevStackLimit !== 0) setStackTraceLimit(prevStackLimit);
  }
  return errors;
};
var causePrettyError = (
  original,
  annotations,
  options,
  seen3 = /* @__PURE__ */ new Set(),
) => {
  const kind = typeof original;
  let error;
  if (original && kind === "object") {
    seen3.add(original);
    const cause = original.cause;
    error = new globalThis.Error(causePrettyMessage(original), {
      cause:
        cause !== void 0 && !seen3.has(cause)
          ? causePrettyError(cause, void 0, void 0, seen3)
          : void 0,
    });
    if (typeof original.name === "string") {
      error.name = original.name;
    }
    if (typeof original.stack === "string") {
      error.stack = cleanErrorStack(original.stack, error, annotations);
    } else {
      const stack2 = `${error.name}: ${error.message}`;
      error.stack = annotations
        ? addStackAnnotations(stack2, annotations)
        : stack2;
    }
    if (options?.includeCauseInStack) {
      error.stack = renderPrettyError(error);
    }
    for (const key2 of Object.keys(original)) {
      if (!(key2 in error)) {
        error[key2] = original[key2];
      }
    }
  } else {
    error = new globalThis.Error(
      !original
        ? `Unknown error: ${original}`
        : kind === "string"
          ? original
          : formatJson(original),
    );
    const stack2 = `${error.name}: ${error.message}`;
    error.stack = annotations
      ? addStackAnnotations(stack2, annotations)
      : stack2;
  }
  return error;
};
var causePrettyMessage = (u) => {
  if (typeof u.message === "string") {
    return u.message;
  } else if (
    typeof u.toString === "function" &&
    u.toString !== Object.prototype.toString &&
    u.toString !== Array.prototype.toString
  ) {
    try {
      return u.toString();
    } catch {}
  }
  return formatJson(u);
};
var locationRegExp = /\((.*)\)/g;
var cleanErrorStack = (stack2, error, annotations) => {
  const message = `${error.name}: ${error.message}`;
  const lines = (
    stack2.startsWith(message) ? stack2.slice(message.length) : stack2
  ).split("\n");
  const out = [message];
  for (let i = 1; i < lines.length; i++) {
    if (/Generator\.next|~effect\/(?:Effect|Utils)/.test(lines[i])) {
      break;
    }
    out.push(lines[i]);
  }
  return annotations
    ? addStackAnnotations(out.join("\n"), annotations)
    : out.join("\n");
};
var addStackAnnotations = (stack2, annotations) => {
  const frame = annotations?.get(StackTraceKey);
  if (frame) {
    stack2 = `${stack2}
${currentStackTrace(frame)}`;
  }
  return stack2;
};
var interruptCauseStack = (error, interrupts) => {
  const out = [`${error.name}: ${error.message}`];
  for (const current of interrupts) {
    const fiberId2 =
      current.fiberId !== void 0 ? `#${current.fiberId}` : "unknown";
    const frame = current.annotations.get(InterruptorStackTrace.key);
    out.push(`    at fiber (${fiberId2})`);
    if (frame) out.push(currentStackTrace(frame));
  }
  return out.join("\n");
};
var currentStackTrace = (frame) => {
  const out = [];
  let current = frame;
  let i = 0;
  while (current && i < 10) {
    const stack2 = current.stack();
    if (stack2) {
      const locationMatchAll = stack2.matchAll(locationRegExp);
      let match5 = false;
      for (const [, location] of locationMatchAll) {
        match5 = true;
        out.push(`    at ${current.name} (${location})`);
      }
      if (!match5) {
        out.push(`    at ${current.name} (${stack2.replace(/^at /, "")})`);
      }
    } else {
      out.push(`    at ${current.name}`);
    }
    current = current.parent;
    i++;
  }
  return out.join("\n");
};
var causePretty = (cause) =>
  causePrettyErrors(cause).map(renderPrettyError).join("\n");
var renderPrettyError = (e) =>
  e.cause
    ? `${e.stack} {
${renderErrorCause(e.cause, "  ")}
}`
    : e.stack;
var renderErrorCause = (cause, prefix) => {
  const lines = cause.stack.split("\n");
  let stack2 = `${prefix}[cause]: ${lines[0]}`;
  for (let i = 1, len = lines.length; i < len; i++) {
    stack2 += `
${prefix}${lines[i]}`;
  }
  if (cause.cause) {
    stack2 += ` {
${renderErrorCause(cause.cause, `${prefix}  `)}
${prefix}}`;
  }
  return stack2;
};
var FiberTypeId = "~effect/Fiber";
var fiberVariance = {
  _A: identity,
  _E: identity,
};
var nextFiberId = 0;
var AsyncResource = /* @__PURE__ */ (() => {
  try {
    return globalThis.process?.getBuiltinModule?.("node:async_hooks")
      ?.AsyncResource;
  } catch {
    return void 0;
  }
})();
var captureAsyncContext = () =>
  AsyncResource === void 0 ? void 0 : new AsyncResource("effect/Fiber");
var getCurrentFiber = () => globalThis[currentFiberTypeId];
var FiberImpl = class {
  constructor(context2, interruptible2 = true, parent) {
    this.setContext(context2);
    this.id = ++nextFiberId;
    this.currentOpCount = 0;
    this.interruptible = interruptible2;
    this._stack = [];
    this._observers = void 0;
    this._exit = void 0;
    this._children = void 0;
    this._interruptedCause = void 0;
    this._yielded = void 0;
    this._autoYielded = false;
    this._running = false;
    this._deferredInterrupt = false;
    this._parent = void 0;
    this._asyncContext = void 0;
    this.cache.runtimeMetrics?.recordFiberStart(this.context);
    this.supervisor = this.cache.supervisor;
    this.supervisor?.onStart(this, parent);
  }
  get [FiberTypeId]() {
    return fiberVariance;
  }
  get currentDispatcher() {
    return (this._dispatcher ??= this.cache.scheduler.makeDispatcher());
  }
  getRef(ref) {
    return getReferenceUnsafe(this.context, ref);
  }
  addObserver(cb) {
    if (this._exit) {
      cb(this._exit);
      return constVoid;
    }
    (this._observers ??= []).push(cb);
    return () => this.removeObserver(cb);
  }
  removeObserver(cb) {
    if (this._exit || this._observers === void 0) return;
    const index2 = this._observers.indexOf(cb);
    if (index2 >= 0) {
      this._observers.splice(index2, 1);
    }
  }
  interruptUnsafe(fiberId2, annotations) {
    if (this._exit) {
      return;
    }
    let cause = causeInterrupt(fiberId2);
    if (this.cache.stackFrame) {
      cause = causeAnnotateMap(
        cause,
        /* @__PURE__ */ new Map([[StackTraceKey, this.cache.stackFrame]]),
      );
    }
    if (annotations) {
      cause = causeAnnotateMap(cause, annotations.mapUnsafe);
    }
    this._interruptedCause = this._interruptedCause
      ? causeAddInterrupts(this._interruptedCause, cause)
      : cause;
    if (this.interruptible) {
      if (this._running) {
        this._deferredInterrupt = true;
      } else {
        this.evaluate(failCause(this._interruptedCause));
      }
    }
  }
  pollUnsafe() {
    return this._exit;
  }
  evaluate(effect2) {
    if (this._exit) {
      return;
    } else if (this._asyncContext !== void 0) {
      const asyncContext = this._asyncContext;
      this._asyncContext = void 0;
      let entered = false;
      try {
        return asyncContext.runInAsyncScope(() => {
          entered = true;
          return this.evaluate(effect2);
        });
      } catch (error) {
        if (entered) throw error;
      } finally {
        asyncContext.emitDestroy();
      }
      return this.evaluate(effect2);
    } else if (this._yielded !== void 0) {
      const yielded = this._yielded;
      this._yielded = void 0;
      yielded();
    }
    const exit3 = this.runLoop(effect2);
    if (exit3 === Yield) {
      this._asyncContext = captureAsyncContext();
      return;
    }
    const interruptChildren =
      fiberMiddleware.interruptChildren &&
      fiberMiddleware.interruptChildren(this, exit3);
    if (interruptChildren !== void 0) {
      this.interruptible = false;
      return this.evaluate(interruptChildren);
    }
    this._exit = exit3;
    this.cache.runtimeMetrics?.recordFiberEnd(this.context, exit3);
    if (this._parent) {
      this._parent._children?.delete(this);
      this._parent = void 0;
    }
    this.supervisor?.onEnd(this, exit3);
    if (this._observers !== void 0) {
      const observers = this._observers;
      this._observers = void 0;
      for (let i = 0; i < observers.length; i++) {
        observers[i](exit3);
      }
    }
    this._children = void 0;
    this.context = empty();
    const cache2 = this.cache;
    if (cache2.span !== void 0 || cache2.stackFrame !== void 0) {
      this.cache = {
        ...cache2,
        span: void 0,
        stackFrame: void 0,
      };
    }
  }
  runLoop(effect2) {
    const prevFiber = globalThis[currentFiberTypeId];
    globalThis[currentFiberTypeId] = this;
    const prevRunning = this._running;
    this._running = true;
    let yielding = false;
    let resuming = this._autoYielded;
    this._autoYielded = false;
    let current = effect2;
    this.currentOpCount = resuming ? 1 : 0;
    try {
      while (true) {
        try {
          if (this._deferredInterrupt) {
            this._deferredInterrupt = false;
            current = failCause(this._interruptedCause);
          }
          this.currentOpCount++;
          const cache2 = this.cache;
          if (
            !resuming &&
            !yielding &&
            !cache2.preventYield &&
            cache2.scheduler.shouldYield(this)
          ) {
            yielding = true;
            current = this.yieldNow(current, 0, true);
          } else {
            resuming = false;
            current = cache2.tracerContext
              ? cache2.tracerContext(current, this)
              : current[evaluate](this);
          }
          if (current === Yield) {
            const yielded = this._yielded;
            if (ExitTypeId in yielded) {
              this._deferredInterrupt = false;
              this._yielded = void 0;
              return yielded;
            } else if (this._deferredInterrupt) {
              this._yielded = void 0;
              yielded();
              continue;
            }
            return Yield;
          }
        } catch (error) {
          if (!hasProperty(current, evaluate)) {
            this._stack.length = 0;
            return exitDie(
              `Fiber.runLoop: Not a valid effect: ${String(current)}`,
            );
          }
          current = exitDie(error);
        }
      }
    } finally {
      this._running = prevRunning;
      globalThis[currentFiberTypeId] = prevFiber;
    }
  }
  getCont(symbol4) {
    if (this._deferredInterrupt) {
      this._deferredInterrupt = false;
      return deferredInterruptCont;
    }
    while (true) {
      const op = this._stack.pop();
      if (!op) return void 0;
      const all2 = op[contAll];
      if (all2 !== void 0) {
        const cont = all2.call(op, this);
        if (cont) {
          cont[symbol4] = cont;
          return cont;
        }
      }
      if (op[symbol4]) return op;
    }
  }
  // Primitives built by other versions of effect call succeedWith, children
  // and currentSpanLocal, so they stay fiber members.
  // Passes a success value straight to the next continuation instead of
  // returning an Exit for the run loop to unwrap. Each call counts as an
  // operation, and every `maxInlineSteps`th call returns an Exit instead, so
  // continuations calling continuations never nest deeper than that.
  succeedWith(value) {
    if ((++this.currentOpCount & (maxInlineSteps - 1)) === 0) {
      return exitSucceed(value);
    }
    const cont = this.getCont(contA);
    return cont ? cont[contA](value, this) : this.yieldWith(exitSucceed(value));
  }
  yieldWith(value) {
    this._yielded = value;
    return Yield;
  }
  // Resumes with `effect` from a scheduled task, unless the fiber is resumed
  // some other way first, such as by an interrupt.
  yieldNow(
    effect2,
    priority = 0,
    automatic = false,
    dispatcher = this.currentDispatcher,
  ) {
    let resumed = false;
    dispatcher.scheduleTask(() => {
      if (resumed) return;
      this._autoYielded = automatic;
      this.evaluate(effect2);
    }, priority);
    return this.yieldWith(() => {
      resumed = true;
    });
  }
  children() {
    return (this._children ??= /* @__PURE__ */ new Set());
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  setContext(context2) {
    const previous = this.context;
    this.context = context2;
    if (previous !== void 0 && hasSameCache(previous, context2)) return;
    const root4 = context2.cacheRoot;
    const cache2 = (root4._fiberCache ??=
      deriveFiberContextCache(previous, context2) ??
      makeFiberContextCache(context2));
    if (this.cache?.scheduler !== cache2.scheduler) {
      this._dispatcher = void 0;
    }
    this.cache = cache2;
  }
  get currentSpanLocal() {
    const span = this.cache.span;
    return span?._tag === "Span" ? span : void 0;
  }
};
var deriveFiberContextCache = (previous, context2) => {
  const overlay = context2.overlay;
  const cache2 = previous?.cacheRoot._fiberCache;
  if (
    cache2 === void 0 ||
    overlay === void 0 ||
    overlay.parent !== previous.overlay ||
    context2.base !== previous.base
  )
    return;
  if (overlay.key === ParentSpanKey)
    return {
      ...cache2,
      span: overlay.value,
    };
  if (overlay.key === CurrentStackFrameKey)
    return {
      ...cache2,
      stackFrame: overlay.value,
    };
};
var makeFiberContextCache = (context2) => {
  const get4 = (key2) => getOrUndefinedUnsafe(context2, key2);
  const currentTracer = get4(TracerKey);
  return {
    scheduler: get4(SchedulerKey) ?? getDefaultScheduler(),
    tracer: currentTracer,
    tracerContext: currentTracer?.["context"],
    tracerEnabled: get4(TracerEnabledKey) ?? defaultTracerEnabled,
    span: get4(ParentSpanKey),
    logLevel: get4(CurrentLogLevelKey) ?? defaultCurrentLogLevel,
    minimumLogLevel: get4(MinimumLogLevelKey) ?? defaultMinimumLogLevel,
    stackFrame: get4(CurrentStackFrameKey),
    runtimeMetrics: get4(FiberRuntimeMetricsKey),
    supervisor: get4(SupervisorKey),
    maxOpsBeforeYield: get4(MaxOpsBeforeYieldKey) ?? defaultMaxOpsBeforeYield,
    preventYield:
      get4(PreventSchedulerYieldKey) ?? defaultPreventSchedulerYield,
  };
};
var deferredInterruptCont = {
  [contA](_value, fiber2) {
    return failCause(fiber2._interruptedCause);
  },
  [contE](_cause, fiber2) {
    return failCause(fiber2._interruptedCause);
  },
};
var maxInlineSteps = 32;
var fiberMiddleware = {
  interruptChildren: void 0,
};
var fiberStackAnnotations = (fiber2) => {
  if (!fiber2.cache.stackFrame) return void 0;
  const annotations = /* @__PURE__ */ new Map();
  annotations.set(InterruptorStackTrace.key, fiber2.cache.stackFrame);
  return makeUnsafe(annotations);
};
var fiberAwait = (self2) => {
  const impl = self2;
  if (impl._exit) return succeed3(impl._exit);
  return callbackNoSignal((resume) => {
    if (impl._exit) return resume(succeed3(impl._exit));
    return sync(self2.addObserver((exit3) => resume(succeed3(exit3))));
  }, impl);
};
var fiberAwaitAll = (self2) =>
  suspend(() => {
    const fibers = Array.from(self2);
    return callbackNoSignal((resume) => {
      const exits = [];
      let cancel = void 0;
      function loop2() {
        while (exits.length < fibers.length) {
          const fiber2 = fibers[exits.length];
          if (fiber2._exit) {
            exits.push(fiber2._exit);
            continue;
          }
          cancel = fiber2.addObserver((exit3) => {
            exits.push(exit3);
            loop2();
          });
          return;
        }
        resume(succeed3(exits));
      }
      loop2();
      return sync(() => cancel?.());
    }, fibers);
  });
var fiberInterrupt = (self2) =>
  withFiber((fiber2) => fiberInterruptAs(self2, fiber2.id));
var fiberInterruptAs = /* @__PURE__ */ dual(
  (args2) => hasProperty(args2[0], FiberTypeId),
  (self2, fiberId2, annotations) =>
    withFiber((parent) => {
      let ann = fiberStackAnnotations(parent);
      ann = ann && annotations ? merge(ann, annotations) : (ann ?? annotations);
      self2.interruptUnsafe(fiberId2, ann);
      return asVoid(fiberAwait(self2));
    }),
);
var fiberInterruptAll = (fibers) =>
  withFiber((parent) => {
    const annotations = fiberStackAnnotations(parent);
    let fiberArr = empty2();
    for (const fiber2 of fibers) {
      fiber2.interruptUnsafe(parent.id, annotations);
      fiberArr.push(fiber2);
    }
    return asVoid(fiberAwaitAll(fiberArr));
  });
var succeed3 = exitSucceed;
var failCause = exitFailCause;
var fail3 = exitFail;
var sync = /* @__PURE__ */ makePrimitive({
  op: "Sync",
  [evaluate](fiber2) {
    const thunk = this[args];
    const value = thunk();
    const cont = fiber2.getCont(contA);
    return cont
      ? cont[contA](value, fiber2)
      : fiber2.yieldWith(exitSucceed(value));
  },
});
var suspend = /* @__PURE__ */ makePrimitive({
  op: "Suspend",
  [evaluate](_fiber) {
    const thunk = this[args];
    return thunk();
  },
});
var fromResult = /* @__PURE__ */ match3({
  onFailure: fail3,
  onSuccess: succeed3,
});
var yieldNowWith = /* @__PURE__ */ makePrimitive({
  op: "Yield",
  [evaluate](fiber2) {
    return fiber2.yieldNow(exitVoid, this[args] ?? 0);
  },
});
var yieldNow = /* @__PURE__ */ yieldNowWith(0);
var failCauseSync = (evaluate2) => suspend(() => failCause(evaluate2()));
var die = (defect) => exitDie(defect);
var void_ = /* @__PURE__ */ succeed3(void 0);
var try_ = (options) => {
  const evaluate2 = typeof options === "function" ? options : options.try;
  const catcher =
    typeof options === "function"
      ? (cause) => new UnknownError(cause, "An error occurred in Effect.try")
      : options.catch;
  return suspend(() => {
    try {
      return succeed3(evaluate2());
    } catch (err) {
      return fail3(catcher(err));
    }
  });
};
var tryPromise = (options) => {
  const f = typeof options === "function" ? options : options.try;
  const catcher =
    typeof options === "function"
      ? (cause) =>
          new UnknownError(cause, "An error occurred in Effect.tryPromise")
      : options.catch;
  return callbackOptions(function (resume, signal) {
    const failWithCatch = (cause) =>
      suspend(() => {
        try {
          return fail3(internalCall(() => catcher(cause)));
        } catch (err) {
          return die(err);
        }
      });
    try {
      f(signal).then(
        (a) => resume(succeed3(a)),
        (e) => resume(failWithCatch(e)),
      );
    } catch (err) {
      resume(failWithCatch(err));
    }
  }, f.length !== 0);
};
var callbackOptions = /* @__PURE__ */ (function () {
  const Proto2 = /* @__PURE__ */ makePrimitiveProto({
    op: "Async",
    [evaluate](fiber2) {
      let resumed = false;
      let yielded = false;
      const controller = this.withSignal ? new AbortController() : void 0;
      const onCancel = this.register.call(
        fiber2.cache.scheduler,
        (effect2) => {
          if (resumed) return;
          resumed = true;
          if (yielded) {
            fiber2.evaluate(effect2);
          } else {
            yielded = effect2;
          }
        },
        controller?.signal,
      );
      if (yielded !== false) return yielded;
      yielded = true;
      fiber2.supervisor?.onBlock(fiber2, this.blockedOn);
      fiber2.yieldWith(() => {
        resumed = true;
        fiber2.supervisor?.onUnblock(fiber2);
      });
      const cancel =
        controller === void 0
          ? onCancel
          : suspend(() => {
              controller.abort();
              return onCancel ?? exitVoid;
            });
      if (cancel !== void 0) fiber2._stack.push(asyncFinalizer(cancel));
      return Yield;
    },
  });
  const AsyncImpl = function (register, withSignal, blockedOn) {
    this.register = register;
    this.withSignal = withSignal;
    this.blockedOn = blockedOn;
  };
  AsyncImpl.prototype = Proto2;
  return function (register, withSignal, blockedOn) {
    return new AsyncImpl(register, withSignal, blockedOn);
  };
})();
var asyncFinalizer = /* @__PURE__ */ makePrimitive({
  op: "AsyncFinalizer",
  [contAll](fiber2) {
    if (fiber2.interruptible) {
      fiber2.interruptible = false;
      fiber2._stack.push(setInterruptibleTrue);
    }
  },
  [contE](cause, _fiber) {
    return hasInterrupts(cause)
      ? new ContImpl(
          combineFinalizerCause(exitFailCause(cause), this[args]),
          returnPayload,
          failCause(cause),
        )
      : failCause(cause);
  },
});
var callback = (register, options) =>
  callbackOptions(register, register.length >= 2, options?.blockedOn);
var callbackNoSignal = (register, blockedOn) =>
  callbackOptions(register, false, blockedOn);
var never = /* @__PURE__ */ (() => {
  const self2 = /* @__PURE__ */ callback(constVoid);
  self2.blockedOn = self2;
  return self2;
})();
var fnBody = (bodyOrOptions, pipeables) =>
  typeof bodyOrOptions === "function"
    ? bodyOrOptions
    : pipeables.shift().bind(bodyOrOptions.self);
var fnUntraced = (bodyOrOptions, ...pipeables) => {
  const body = fnBody(bodyOrOptions, pipeables);
  const fn2 =
    pipeables.length === 0
      ? function () {
          return suspend(() => fromIteratorUnsafe(body.apply(this, arguments)));
        }
      : function (...args2) {
          let effect2 = suspend(() =>
            fromIteratorUnsafe(body.apply(this, args2)),
          );
          for (let i = 0; i < pipeables.length; i++) {
            effect2 = pipeables[i](effect2, ...args2);
          }
          return effect2;
        };
  return defineFunctionLength(body.length, fn2);
};
var defineFunctionLength = (length, fn2) =>
  Object.defineProperty(fn2, "length", {
    value: length,
    configurable: true,
  });
var fnUntracedEager = (bodyOrOptions, ...pipeables) => {
  const body = fnBody(bodyOrOptions, pipeables);
  return defineFunctionLength(
    body.length,
    pipeables.length === 0
      ? function () {
          return fromIteratorEagerUnsafe(() => body.apply(this, arguments));
        }
      : function (...args2) {
          let effect2 = fromIteratorEagerUnsafe(() => body.apply(this, args2));
          for (const pipeable of pipeables) {
            effect2 = pipeable(effect2, ...args2);
          }
          return effect2;
        },
  );
};
var fromIteratorEagerUnsafe = (evaluate2) => {
  try {
    const iterator = evaluate2();
    let value = void 0;
    while (true) {
      const state2 = iterator.next(value);
      if (state2.done) {
        return succeed3(state2.value);
      }
      const primitive = state2.value;
      if (primitive && primitive._tag === "Success") {
        value = primitive.value;
        continue;
      } else if (primitive && primitive._tag === "Failure") {
        return state2.value;
      } else {
        let isFirstExecution = true;
        return suspend(() => {
          if (isFirstExecution) {
            isFirstExecution = false;
            return flatMap(state2.value, (value2) =>
              fromIteratorUnsafe(iterator, value2),
            );
          } else {
            return suspend(() => fromIteratorUnsafe(evaluate2()));
          }
        });
      }
    }
  } catch (error) {
    return die(error);
  }
};
var fromIteratorUnsafe = /* @__PURE__ */ (function () {
  const Proto2 = /* @__PURE__ */ makePrimitiveProto({
    op: "Iterator",
    [contA](value, fiber2) {
      const iter = this.iterator;
      while (true) {
        const state2 = iter.next(value);
        if (state2.done) return fiber2.succeedWith(state2.value);
        if (!effectIsExit(state2.value)) {
          fiber2._stack.push(this);
          return state2.value;
        } else if (state2.value._tag === "Failure") {
          return state2.value;
        }
        value = state2.value.value;
      }
    },
    [evaluate](fiber2) {
      return this[contA](this.initial, fiber2);
    },
  });
  const IteratorImpl = function (iterator, initial) {
    this.iterator = iterator;
    this.initial = initial;
  };
  IteratorImpl.prototype = Proto2;
  return function (iterator, initial) {
    return new IteratorImpl(iterator, initial);
  };
})();
var as = /* @__PURE__ */ dual(
  2,
  (self2, value) => new ContImpl(self2, returnPayload, succeed3(value)),
);
var evaluateCont = function (fiber2) {
  fiber2._stack.push(this);
  return this[args];
};
var OnSuccessProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccess",
  [evaluate]: evaluateCont,
});
var ContImpl = function (self2, cont, payload) {
  this[args] = self2;
  this[contA] = cont;
  this.payload = payload;
};
ContImpl.prototype = OnSuccessProto;
var returnPayload = function () {
  return this.payload;
};
var succeedPayload = function (_value, fiber2) {
  return fiber2.succeedWith(this.payload);
};
var continuationMarksStack = /* @__PURE__ */ (() => {
  const limit = /* @__PURE__ */ getStackTraceLimit();
  if (limit === 0) return false;
  const marker = "~effect/Effect/stackProbe";
  const probe = {
    [marker]: function stackProbe() {
      return new Error();
    },
  };
  setStackTraceLimit(1);
  const error = /* @__PURE__ */ probe[marker]();
  setStackTraceLimit(limit);
  return error.stack?.includes("[as " + marker + "]") === true;
})();
var mapCont = function (value, fiber2) {
  const f = this.payload;
  return fiber2.succeedWith(
    continuationMarksStack ? f(value) : internalCall(() => f(value)),
  );
};
var andThenCont = function (value) {
  const f = this.payload;
  return f(value);
};
var tapCont = function (value) {
  const f = this.payload;
  return new ContImpl(f(value), succeedPayload, value);
};
var tapEffectCont = function (value) {
  return new ContImpl(this.payload, succeedPayload, value);
};
var andThen = /* @__PURE__ */ dual(
  2,
  (self2, f) =>
    new ContImpl(self2, isEffect(f) ? returnPayload : andThenCont, f),
);
var tap = /* @__PURE__ */ dual(
  2,
  (self2, f) => new ContImpl(self2, isEffect(f) ? tapEffectCont : tapCont, f),
);
var asVoid = (self2) => new ContImpl(self2, returnPayload, exitVoid);
var flatMap = /* @__PURE__ */ dual(
  2,
  (self2, f) => new ContImpl(self2, andThenCont, f),
);
var effectIsExit = (effect2) => effect2[ExitTypeId] !== void 0;
var flatMapEager = /* @__PURE__ */ dual(2, (self2, f) => {
  if (effectIsExit(self2)) {
    return self2._tag === "Success" ? f(self2.value) : self2;
  }
  return flatMap(self2, f);
});
var map2 = /* @__PURE__ */ dual(
  2,
  (self2, f) => new ContImpl(self2, mapCont, f),
);
var mapEager = /* @__PURE__ */ dual(2, (self2, f) =>
  effectIsExit(self2) ? exitMap(self2, f) : map2(self2, f),
);
var mapErrorEager = /* @__PURE__ */ dual(2, (self2, f) =>
  effectIsExit(self2) ? exitMapError(self2, f) : mapError(self2, f),
);
var exitIsSuccess = (self2) => self2._tag === "Success";
var exitVoid = /* @__PURE__ */ exitSucceed(void 0);
var exitMap = /* @__PURE__ */ dual(2, (self2, f) =>
  self2._tag === "Success" ? exitSucceed(f(self2.value)) : self2,
);
var exitMapError = /* @__PURE__ */ dual(2, (self2, f) => {
  if (self2._tag === "Success") return self2;
  return exitFailCause(causeMap(self2.cause, f));
});
var exitAsVoidAll = (exits) => {
  const failures = [];
  for (const exit3 of exits) {
    if (exit3._tag === "Failure") {
      failures.push(...exit3.cause.reasons);
    }
  }
  return failures.length === 0
    ? exitVoid
    : exitFailCause(causeFromReasons(failures));
};
var updateContext = /* @__PURE__ */ dual(2, (self2, f) =>
  withFiber((fiber2) => {
    const prevContext = fiber2.context;
    const nextContext = f(prevContext);
    if (prevContext === nextContext) return self2;
    fiber2.setContext(nextContext);
    onExitUnsafe(fiber2, () => {
      fiber2.setContext(prevContext);
      return void 0;
    });
    return self2;
  }),
);
var contextWith = (f) => withFiber((fiber2) => f(fiber2.context));
var provideContext = /* @__PURE__ */ dual(2, (self2, context2) => {
  if (effectIsExit(self2)) return self2;
  return updateContext(self2, merge(context2));
});
var provideService = function (first, second, third) {
  switch (arguments.length) {
    case 1:
      return dual(2, (self2, implementation) =>
        provideServiceImpl(self2, first, implementation),
      );
    case 2:
      return (self2) => provideServiceImpl(self2, first, second);
  }
  return provideServiceImpl(first, second, third);
};
var provideServiceImpl = (self2, service2, implementation) =>
  updateContext(self2, add(service2, implementation));
var catchCause = /* @__PURE__ */ dual(2, (self2, f) =>
  catchCauseUnary(self2, f.length !== 1 ? (cause) => f(cause) : f),
);
var catchCauseUnary = (self2, f) => new OnFailureImpl(self2, f);
var OnFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnFailure",
  [evaluate]: evaluateCont,
});
var OnFailureImpl = function (self2, f) {
  this[args] = self2;
  this[contE] = f;
};
OnFailureImpl.prototype = OnFailureProto;
var catchCauseFilter = /* @__PURE__ */ dual(3, (self2, filter2, f) =>
  catchCauseUnary(self2, (cause) => {
    const eb = filter2(cause);
    return isFailure2(eb) ? failCause(eb.failure) : f(eb.success, cause);
  }),
);
var tapCauseFilter = /* @__PURE__ */ dual(3, (self2, filter2, f) =>
  catchCauseUnary(self2, (cause) => {
    const result2 = filter2(cause);
    if (isFailure2(result2)) {
      return failCause(cause);
    }
    return andThen(f(result2.success, cause), failCause(cause));
  }),
);
var tapError = /* @__PURE__ */ dual(2, (self2, f) =>
  tapCauseFilter(self2, findError, (e) => f(e)),
);
var mapError = /* @__PURE__ */ dual(2, (self2, f) =>
  catchCauseUnary(self2, (cause) => failCause(causeMap(cause, f))),
);
var ignoreCauseLogger = (log) =>
  log === "Unhandled"
    ? (...message) =>
        withFiber((fiber2) => {
          const level = fiber2.getRef(UnhandledLogLevel);
          return level === void 0 ? void_ : logWithLevel(level)(...message);
        })
    : logWithLevel(log === true ? void 0 : log);
var ignore = /* @__PURE__ */ dual(
  (args2) => isEffect(args2[0]),
  (self2, options) => {
    if (!options?.log) {
      return matchEffect(self2, {
        onFailure: (_) => void_,
        onSuccess: (_) => void_,
      });
    }
    const logEffect = ignoreCauseLogger(options.log);
    return matchCauseEffect(self2, {
      onFailure(cause) {
        const error = findRecoverableError(cause);
        return isFailure2(error)
          ? failCause(error.failure)
          : options.message === void 0
            ? logEffect(cause)
            : logEffect(options.message, cause);
      },
      onSuccess: (_) => void_,
    });
  },
);
var result = (self2) =>
  matchEager(self2, {
    onFailure: fail2,
    onSuccess: succeed2,
  });
var matchCauseEffect = /* @__PURE__ */ dual(
  2,
  (self2, options) =>
    new OnSuccessAndFailureImpl(
      self2,
      options.onSuccess.length !== 1
        ? (a) => options.onSuccess(a)
        : options.onSuccess,
      options.onFailure.length !== 1
        ? (cause) => options.onFailure(cause)
        : options.onFailure,
    ),
);
var OnSuccessAndFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccessAndFailure",
  [evaluate]: evaluateCont,
});
var OnSuccessAndFailureImpl = function (self2, onSuccess, onFailure) {
  this[args] = self2;
  this[contA] = onSuccess;
  this[contE] = onFailure;
};
OnSuccessAndFailureImpl.prototype = OnSuccessAndFailureProto;
var matchSuccess = function (value, fiber2) {
  const handlers = this.payload;
  return fiber2.succeedWith(
    continuationMarksStack
      ? handlers.onSuccess(value)
      : internalCall(() => handlers.onSuccess(value)),
  );
};
var makeMatch = (op, onFailure) => {
  const Proto2 = makePrimitiveProto({
    op,
    [evaluate]: evaluateCont,
    [contA]: matchSuccess,
    [contE]: onFailure,
  });
  const MatchImpl2 = function (self2, handlers) {
    this[args] = self2;
    this.payload = handlers;
  };
  MatchImpl2.prototype = Proto2;
  return MatchImpl2;
};
var MatchImpl = /* @__PURE__ */ makeMatch("Match", function (cause, fiber2) {
  const error = findRecoverableError(cause);
  if (isFailure2(error)) return failCause(error.failure);
  const handlers = this.payload;
  return fiber2.succeedWith(
    continuationMarksStack
      ? handlers.onFailure(error.success)
      : internalCall(() => handlers.onFailure(error.success)),
  );
});
var matchEffect = /* @__PURE__ */ dual(2, (self2, options) =>
  matchCauseEffect(self2, {
    onFailure: (cause) => {
      const error = findRecoverableError(cause);
      return isFailure2(error)
        ? failCause(error.failure)
        : options.onFailure(error.success);
    },
    onSuccess: options.onSuccess,
  }),
);
var match4 = /* @__PURE__ */ dual(
  2,
  (self2, options) => new MatchImpl(self2, options),
);
var matchEager = /* @__PURE__ */ dual(2, (self2, options) => {
  if (effectIsExit(self2)) {
    if (self2._tag === "Success")
      return exitSucceed(options.onSuccess(self2.value));
    const error = findRecoverableError(self2.cause);
    if (isFailure2(error)) return exitFailCause(error.failure);
    return exitSucceed(options.onFailure(error.success));
  }
  return match4(self2, options);
});
var exit = (self2) =>
  effectIsExit(self2) ? exitSucceed(self2) : exitPrimitive(self2);
var exitPrimitive = /* @__PURE__ */ makePrimitive({
  op: "Exit",
  [evaluate](fiber2) {
    fiber2._stack.push(this);
    return this[args];
  },
  [contA](value, fiber2, exit3) {
    return fiber2.succeedWith(exit3 ?? exitSucceed(value));
  },
  [contE](cause, fiber2, exit3) {
    return fiber2.succeedWith(exit3 ?? exitFailCause(cause));
  },
});
var ScopeTypeId = "~effect/Scope";
var ScopeCloseableTypeId = "~effect/Scope/Closeable";
var scopeTag = /* @__PURE__ */ Service("effect/Scope");
var scopeCloseUnsafe = (self2, exit_) => {
  const state2 = self2.state;
  if (state2._tag === "Closed") return;
  self2.state = {
    _tag: "Closed",
    exit: exit_,
  };
  if (self2.parent !== void 0) {
    scopeRemoveFinalizerUnsafe(self2.parent, self2);
  }
  if (state2._tag === "Empty") return;
  if (state2.finalizer !== void 0) {
    return runFinalizer(state2.finalizer, exit_);
  }
  const finalizers = state2.finalizers;
  if (finalizers.size === 1) {
    return runFinalizer(finalizers.values().next().value, exit_);
  }
  return scopeCloseFinalizers(self2, finalizers, exit_);
};
var runFinalizer = (finalizer, exit_) => {
  try {
    return finalizer(exit_);
  } catch (defect) {
    return exitDie(defect);
  }
};
var combineFinalizerCause = (exit_, finalizer) =>
  exitIsSuccess(exit_)
    ? finalizer
    : catchCauseUnary(finalizer, (cause) =>
        failCause(causeElectDefects(causeCombine(exit_.cause, cause))),
      );
var scopeCloseFinalizers = /* @__PURE__ */ fnUntraced(
  function* (self2, finalizers, exit_) {
    let exits = [];
    const fibers = [];
    const arr = Array.from(finalizers);
    const parent = getCurrentFiber();
    for (let i = arr.length - 1; i >= 0; i--) {
      const [key2, finalizer] = arr[i];
      if (self2.strategy === "sequential") {
        exits.push(yield* exit(runFinalizer(finalizer, exit_)));
      } else if (key2 !== parent) {
        fibers.push(
          forkUnsafe(
            parent,
            runFinalizer(finalizer, exit_),
            true,
            true,
            "inherit",
          ),
        );
      }
    }
    if (fibers.length > 0) {
      exits = yield* fiberAwaitAll(fibers);
    }
    return yield* exitAsVoidAll(exits);
  },
);
var scopeAddFinalizerExit = (scope2, finalizer) => {
  return suspend(() => {
    if (scope2.state._tag === "Closed") {
      return finalizer(scope2.state.exit);
    }
    scopeAddFinalizerUnsafe(scope2, {}, finalizer);
    return void_;
  });
};
var scopeAddFinalizerUnsafe = (scope2, key2, finalizer) => {
  if (scope2.state._tag === "Empty") {
    scope2.state = {
      _tag: "Open",
      finalizerKey: key2,
      finalizer,
      finalizers: void 0,
    };
  } else if (scope2.state._tag === "Open") {
    const state2 = scope2.state;
    if (state2.finalizer !== void 0) {
      state2.finalizers = /* @__PURE__ */ new Map([
        [state2.finalizerKey, state2.finalizer],
      ]);
      state2.finalizerKey = void 0;
      state2.finalizer = void 0;
      state2.finalizers.set(key2, finalizer);
    } else {
      state2.finalizers.set(key2, finalizer);
    }
  }
};
var scopeRemoveFinalizerUnsafe = (scope2, key2) => {
  if (scope2.state._tag !== "Open") return;
  const state2 = scope2.state;
  if (state2.finalizerKey === key2) {
    scope2.state = constScopeEmpty;
  } else if (state2.finalizers !== void 0) {
    state2.finalizers.delete(key2);
    if (state2.finalizers.size === 0) {
      scope2.state = constScopeEmpty;
    }
  }
};
var scopeMakeUnsafe = (finalizerStrategy) =>
  makeScope(finalizerStrategy, void 0);
var makeScope = (finalizerStrategy = "sequential", parent) => ({
  [ScopeCloseableTypeId]: ScopeCloseableTypeId,
  [ScopeTypeId]: ScopeTypeId,
  strategy: finalizerStrategy,
  parent,
  state: constScopeEmpty,
});
var constScopeEmpty = {
  _tag: "Empty",
};
var scope = scopeTag;
var scoped = (self2) =>
  withFiber((fiber2) => {
    const prev = fiber2.context;
    const scope2 = scopeMakeUnsafe();
    fiber2.setContext(add(fiber2.context, scopeTag, scope2));
    onExitUnsafe(fiber2, (exit3) => {
      fiber2.setContext(prev);
      return scopeCloseUnsafe(scope2, exit3);
    });
    return self2;
  });
var acquireRelease = (acquire, release, options) =>
  contextWith((context2) =>
    uninterruptibleMask((restore) =>
      flatMap(scope, (scope2) =>
        tap(options?.interruptible ? restore(acquire) : acquire, (a) =>
          scopeAddFinalizerExit(scope2, (exit3) =>
            provideContext(release(a, exit3), context2),
          ),
        ),
      ),
    ),
  );
var OnExitImpl = /* @__PURE__ */ (function () {
  const Proto2 = /* @__PURE__ */ makePrimitiveProto({
    op: "OnExit",
    [evaluate](fiber2) {
      fiber2._stack.push(this);
      return this.effect;
    },
    [contAll](fiber2) {
      if (fiber2.interruptible && this.interruptible !== true) {
        fiber2._stack.push(setInterruptibleTrue);
        fiber2.interruptible = false;
      }
    },
    [contA](value, _, exit3) {
      exit3 ??= exitSucceed(value);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff ? new ContImpl(eff, returnPayload, exit3) : exit3;
    },
    [contE](cause, _, exit3) {
      exit3 ??= exitFailCause(cause);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff
        ? new ContImpl(combineFinalizerCause(exit3, eff), returnPayload, exit3)
        : exit3;
    },
  });
  const OnExitImpl2 = function (effect2, onExit2, interruptible2) {
    this.effect = effect2;
    this.onExit = onExit2;
    this.interruptible = interruptible2;
  };
  OnExitImpl2.prototype = Proto2;
  return OnExitImpl2;
})();
var onExitUnsafe = (fiber2, f) => {
  fiber2._stack.push(new OnExitImpl(void 0, f, void 0));
};
var uninterruptible = (self2) =>
  withFiber((fiber2) => {
    if (!fiber2.interruptible) return self2;
    fiber2.interruptible = false;
    fiber2._stack.push(setInterruptibleTrue);
    return self2;
  });
var setInterruptible = /* @__PURE__ */ makePrimitive({
  op: "SetInterruptible",
  [contAll](fiber2) {
    fiber2.interruptible = this[args];
    if (fiber2._interruptedCause && fiber2.interruptible) {
      return () => failCause(fiber2._interruptedCause);
    }
  },
});
var setInterruptibleTrue = /* @__PURE__ */ setInterruptible(true);
var setInterruptibleFalse = /* @__PURE__ */ setInterruptible(false);
var setFiberInterruptible = (fiber2) => {
  fiber2.interruptible = true;
  fiber2._stack.push(setInterruptibleFalse);
  if (fiber2._interruptedCause) return failCause(fiber2._interruptedCause);
};
var interruptible = (self2) =>
  withFiber((fiber2) => {
    if (fiber2.interruptible) return self2;
    return setFiberInterruptible(fiber2) ?? self2;
  });
var uninterruptibleMask = (f) =>
  withFiber((fiber2) => {
    if (!fiber2.interruptible) return f(identity);
    fiber2.interruptible = false;
    fiber2._stack.push(setInterruptibleTrue);
    return f(interruptible);
  });
var all = (arg, options) => {
  if (isIterable(arg)) {
    return forEach(
      arg,
      options?.mode === "result" ? result : identity,
      options,
    );
  }
  const fields = arg;
  if (options?.discard) {
    const effects = ownEnumerableKeys(fields).map((key2) => fields[key2]);
    return forEach(
      effects,
      options.mode === "result" ? result : identity,
      options,
    );
  }
  const f = (effect2) =>
    options?.mode === "result" ? result(effect2) : effect2;
  return suspend(() => {
    const keys = ownEnumerableKeys(fields);
    return map2(
      forEach(
        keys.map((key2) => fields[key2]),
        f,
        {
          concurrency: options?.concurrency,
        },
      ),
      (values) => {
        const out = {};
        for (let i = 0; i < keys.length; i++) {
          const key2 = keys[i];
          if (key2 in out) {
            Object.defineProperty(out, key2, {
              value: values[i],
              writable: true,
              enumerable: true,
              configurable: true,
            });
          } else {
            out[key2] = values[i];
          }
        }
        return out;
      },
    );
  });
};
var whileLoop = /* @__PURE__ */ makePrimitive({
  op: "While",
  [contA](value, fiber2) {
    this[args].step(value);
    if (this[args].while()) {
      fiber2._stack.push(this);
      return this[args].body();
    }
    return exitVoid;
  },
  [evaluate](fiber2) {
    if (this[args].while()) {
      fiber2._stack.push(this);
      return this[args].body();
    }
    return exitVoid;
  },
});
var forEach = /* @__PURE__ */ dual(
  (args2) => typeof args2[1] === "function",
  (iterable, f, options) =>
    suspend(() => {
      const concurrency = resolveConcurrency(options?.concurrency);
      if (concurrency === 1) {
        return forEachSequential(iterable, f, options);
      }
      const items = fromIterable(iterable);
      let length = items.length;
      if (length === 0) {
        return options?.discard ? void_ : succeed3([]);
      }
      const out = options?.discard ? void 0 : new Array(length);
      const eff = forEachConcurrent(
        {
          f,
          out,
        },
        items,
        {
          concurrency,
        },
      );
      return eff ? as(eff, out) : succeed3(out);
    }),
);
var arrayValues = Array.prototype[Symbol.iterator];
var noArgs = [];
var forEachSequential = (iterable, f, options) => {
  const out = options?.discard ? void 0 : [];
  const iterate = iterable[Symbol.iterator];
  let index2 = 0;
  let loop2;
  if (iterate === arrayValues && Array.isArray(iterable)) {
    const items = iterable;
    let length = Math.trunc(items.length);
    if (!(length > 0)) return out ? succeed3(out) : void_;
    loop2 = whileLoop({
      while: () => index2 < length,
      body: () => f(items[index2], index2++),
      step: (b) => {
        if (out) out.push(b);
        length = Math.trunc(items.length);
      },
    });
  } else {
    const iterator = Reflect.apply(iterate, iterable, noArgs);
    let state2 = iterator.next();
    loop2 = whileLoop({
      while: () => !state2.done,
      body: () => f(state2.value, index2++),
      step: (b) => {
        if (out) out.push(b);
        state2 = iterator.next();
      },
    });
  }
  return out ? as(loop2, out) : loop2;
};
var resolveConcurrency = (concurrency) =>
  concurrency === "unbounded"
    ? Number.POSITIVE_INFINITY
    : Math.max(1, concurrency ?? 1);
var iterateEager = () => (options) => {
  const onItem = options.onItem;
  const step = options.step;
  const resumeSequential = (state2, items, index2, end, effect2) =>
    flatMap(
      exit(effect2),
      (itemExit) =>
        step(state2, items[index2], itemExit, index2) ??
        runSequential(state2, items, index2 + 1, end) ??
        void_,
    );
  const runSequential = (state2, items, index2 = 0, end = items.length) => {
    for (; index2 < end; index2++) {
      const item = items[index2];
      const effect2 = onItem(state2, item, index2);
      if (!effectIsExit(effect2)) {
        return resumeSequential(state2, items, index2, end, effect2);
      }
      const terminal = step(state2, item, effect2, index2);
      if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
    }
  };
  return runSequential;
};
var iterateConcurrentImpl = (options) => {
  const onItem = options.onItem;
  const step = options.step;
  return (state2, items, opts) => {
    let index2 = 0;
    const end = opts.end ?? items.length;
    const concurrency = opts.concurrency;
    let done3 = false;
    let parentFiber;
    let fibers;
    let resume;
    let terminal;
    let effect2;
    const failDefect = (error) => {
      const defect = exitDie(error);
      terminal = defect;
      done3 = true;
      return fibers && fibers.size > 0
        ? flatMap(
            uninterruptible(fiberInterruptAll(Array.from(fibers))),
            () => terminal ?? defect,
          )
        : defect;
    };
    const go = () => {
      let paused = false;
      for (; !terminal && index2 < end; index2++) {
        const item = items[index2];
        const eff = effect2 ?? onItem(state2, item, index2);
        if (effectIsExit(eff)) {
          terminal = step(state2, item, eff, index2);
          if (terminal) break;
        } else if (!parentFiber) {
          fibers = /* @__PURE__ */ new Set();
          return callbackNoSignal((cb) => {
            parentFiber = getCurrentFiber();
            effect2 = eff;
            resume = cb;
            let result2;
            try {
              result2 = go();
            } catch (error) {
              return cb(failDefect(error));
            }
            if (result2) return cb(result2);
            return suspend(() => {
              terminal ??= exitVoid;
              return flatMap(fibers ? fiberInterruptAll(fibers) : void_, () =>
                terminal?._tag === "Failure" ? terminal : void_,
              );
            });
          }, fibers);
        } else {
          effect2 = void 0;
          const fiber2 = forkUnsafe(parentFiber, eff, true, true, "inherit");
          if (fiber2._exit) {
            terminal = step(state2, item, fiber2._exit, index2);
            if (terminal) break;
            continue;
          }
          fibers.add(fiber2);
          const currentIndex = index2;
          fiber2.addObserver((exit3) => {
            fibers.delete(fiber2);
            try {
              if (terminal) {
                if (exit3._tag === "Failure") {
                  const reasons = exit3.cause.reasons.filter(
                    (reason) => reason._tag !== "Interrupt",
                  );
                  if (reasons.length > 0) {
                    const cause = causeFromReasons(reasons);
                    terminal = exitFailCause(
                      terminal._tag === "Failure"
                        ? causeElectDefects(causeCombine(terminal.cause, cause))
                        : cause,
                    );
                  }
                }
              } else {
                const result2 = step(state2, item, exit3, currentIndex);
                if (result2) {
                  terminal = result2;
                  go();
                }
              }
              if (paused) {
                const eff2 = go();
                if (eff2) resume(eff2);
              } else if (done3 && fibers.size === 0) {
                resume(terminal ?? void_);
              }
            } catch (error) {
              resume(failDefect(error));
            }
          });
          if (fibers.size < concurrency) continue;
          paused = true;
          index2++;
          return;
        }
      }
      done3 = true;
      if (terminal) {
        if (fibers && fibers.size > 0) {
          const annotations = fiberStackAnnotations(parentFiber);
          fibers.forEach((f) => f.interruptUnsafe(parentFiber.id, annotations));
          return;
        }
        if (resume || terminal._tag === "Failure") {
          return terminal;
        }
      } else if (resume) {
        if (!fibers) {
          return exitVoid;
        } else if (fibers.size === 0) {
          resume(void_);
        }
      }
    };
    return go();
  };
};
var iterateConcurrent = () => (options) => iterateConcurrentImpl(options);
var forEachConcurrent = /* @__PURE__ */ iterateConcurrentImpl({
  onItem(state2, item, index2) {
    return state2.f(item, index2);
  },
  step(state2, _, exit3, index2) {
    if (exit3._tag === "Failure") return exit3;
    else if (state2.out) {
      state2.out[index2] = exit3.value;
    }
  },
});
var forkUnsafe = (
  parent,
  effect2,
  immediate = false,
  daemon = false,
  uninterruptible2 = false,
) => {
  const parentRuntime = parent;
  const interruptible2 =
    uninterruptible2 === "inherit"
      ? parentRuntime.interruptible
      : !uninterruptible2;
  const child2 = new FiberImpl(
    parentRuntime.context,
    interruptible2,
    parentRuntime,
  );
  if (!daemon) {
    parentRuntime.children().add(child2);
    child2._parent = parentRuntime;
  }
  if (immediate) {
    child2.evaluate(effect2);
  } else {
    child2._asyncContext = captureAsyncContext();
    child2.yieldNow(effect2, 0, false, parentRuntime.currentDispatcher);
  }
  return child2;
};
var runFiber = (context2, effect2, options) => {
  const fiber2 = new FiberImpl(context2, options?.uninterruptible !== true);
  fiber2.evaluate(effect2);
  if (!fiber2._exit) {
    const signal = options?.signal;
    if (signal) {
      if (signal.aborted) {
        fiber2.interruptUnsafe();
      } else {
        const abort = () => fiber2.interruptUnsafe();
        signal.addEventListener("abort", abort, {
          once: true,
        });
        fiber2.addObserver(() => signal.removeEventListener("abort", abort));
      }
    }
    options?.onFiberStart?.(fiber2);
  }
  return fiber2;
};
var runForkWith = (context2) => (effect2, options) =>
  runFiber(
    options?.scheduler
      ? addUnsafe(context2, SchedulerKey, options.scheduler)
      : context2,
    effect2,
    options,
  );
var runFork = (effect2, options) =>
  runFiber(
    options?.scheduler
      ? makeUnsafe(/* @__PURE__ */ new Map([[SchedulerKey, options.scheduler]]))
      : empty(),
    effect2,
    options,
  );
var runSyncExitWith = (context2) => {
  const runFork3 = runForkWith(context2);
  return (effect2) => {
    if (effectIsExit(effect2)) return effect2;
    const scheduler = new MixedScheduler("sync");
    const fiber2 = runFork3(effect2, {
      scheduler,
    });
    fiber2._dispatcher?.flush();
    return fiber2._exit ?? exitDie(new AsyncFiberError(fiber2));
  };
};
var runSyncExit = /* @__PURE__ */ runSyncExitWith(/* @__PURE__ */ empty());
var succeedTrue = /* @__PURE__ */ succeed3(true);
var succeedFalse = /* @__PURE__ */ succeed3(false);
var LatchTypeId = "~effect/Latch";
var Latch = class {
  [LatchTypeId] = LatchTypeId;
  waiters = [];
  scheduled = void 0;
  _isOpen;
  constructor(isOpen) {
    this._isOpen = isOpen;
  }
  scheduleUnsafe(fiber2) {
    if (this.waiters.length === 0) {
      return succeedTrue;
    }
    if (this.scheduled === void 0) {
      this.scheduled = this.waiters;
      fiber2.currentDispatcher.scheduleTask(this.flushScheduled, 0);
    } else {
      for (let i = 0; i < this.waiters.length; i++) {
        this.scheduled.push(this.waiters[i]);
      }
    }
    this.waiters = [];
    return succeedTrue;
  }
  flushScheduled = () => {
    if (this.scheduled === void 0) return;
    const waiters = this.scheduled;
    this.scheduled = void 0;
    for (let i = 0; i < waiters.length; i++) {
      waiters[i](exitVoid);
    }
  };
  flushWaiters() {
    const waiters = this.waiters;
    this.waiters = [];
    this.flushScheduled();
    for (let i = 0; i < waiters.length; i++) {
      waiters[i](exitVoid);
    }
  }
  open = /* @__PURE__ */ withFiber((fiber2) => {
    if (this._isOpen) return succeedFalse;
    this._isOpen = true;
    return this.scheduleUnsafe(fiber2);
  });
  release = /* @__PURE__ */ withFiber((fiber2) =>
    this._isOpen ? succeedFalse : this.scheduleUnsafe(fiber2),
  );
  openUnsafe() {
    if (this._isOpen) return false;
    this._isOpen = true;
    this.flushWaiters();
    return true;
  }
  await = /* @__PURE__ */ callbackNoSignal((resume) => {
    if (this._isOpen) {
      return resume(void_);
    }
    this.waiters.push(resume);
    return sync(() => {
      let index2 = this.waiters.indexOf(resume);
      if (index2 !== -1) {
        this.waiters.splice(index2, 1);
      } else if (this.scheduled !== void 0) {
        index2 = this.scheduled.indexOf(resume);
        if (index2 !== -1) {
          this.scheduled.splice(index2, 1);
        }
      }
    });
  }, this);
  closeUnsafe() {
    if (!this._isOpen) return false;
    this._isOpen = false;
    return true;
  }
  close = /* @__PURE__ */ sync(() => this.closeUnsafe());
  whenOpen = (self2) => flatMap(this.await, () => self2);
  isOpen() {
    return this._isOpen;
  }
};
var ClockRef = /* @__PURE__ */ Reference("effect/Clock", {
  defaultValue: () => new ClockImpl(),
});
var MAX_TIMER_MILLIS = 2 ** 31 - 1;
var ClockImpl = class {
  currentTimeMillisUnsafe() {
    return Date.now();
  }
  currentTimeMillis = /* @__PURE__ */ sync(() =>
    this.currentTimeMillisUnsafe(),
  );
  currentTimeNanosUnsafe() {
    return wallTimeNanos();
  }
  currentTimeNanos = /* @__PURE__ */ sync(() => this.currentTimeNanosUnsafe());
  monotonicTimeNanosUnsafe() {
    return monotonicNowNanos();
  }
  monotonicTimeNanos = /* @__PURE__ */ sync(() =>
    this.monotonicTimeNanosUnsafe(),
  );
  sleep(duration) {
    return this.sleepMillis(toMillis(duration));
  }
  sleepMillis(millis2) {
    if (millis2 <= 0) return yieldNow;
    else if (!Number.isFinite(millis2)) return never;
    return callbackNoSignal((resume) => {
      const continuation =
        millis2 > MAX_TIMER_MILLIS
          ? this.sleepMillis(millis2 - MAX_TIMER_MILLIS)
          : void_;
      const handle = setTimeout(
        () => resume(continuation),
        Math.min(millis2, MAX_TIMER_MILLIS),
      );
      return sync(() => clearTimeout(handle));
    });
  }
};
var nanosPerMilli = /* @__PURE__ */ BigInt(1e6);
var monotonicNowNanos = /* @__PURE__ */ (function () {
  const processHrtime = globalThis.process?.hrtime;
  if (typeof processHrtime?.bigint === "function") {
    return () => processHrtime.bigint();
  }
  if (
    typeof performance !== "undefined" &&
    typeof performance.now === "function"
  ) {
    return () => BigInt(Math.round(performance.now() * 1e6));
  }
  let previous = /* @__PURE__ */ BigInt(0);
  return () => {
    const current = BigInt(Date.now()) * nanosPerMilli;
    if (current > previous) {
      previous = current;
    }
    return previous;
  };
})();
var wallTimeNanos = /* @__PURE__ */ (function () {
  const reanchorThresholdNanos = /* @__PURE__ */ BigInt(1e9);
  let origin;
  return () => {
    const monotonic = monotonicNowNanos();
    const wall = BigInt(Date.now()) * nanosPerMilli;
    if (origin === void 0) {
      origin = wall - monotonic;
    } else {
      const projected = origin + monotonic;
      const skew = wall > projected ? wall - projected : projected - wall;
      if (skew > reanchorThresholdNanos) {
        origin = wall - monotonic;
      }
    }
    return origin + monotonic;
  };
})();
var clockWith = (f) => withFiber((fiber2) => f(fiber2.getRef(ClockRef)));
var sleep = (duration) =>
  clockWith((clock) => clock.sleep(fromInputUnsafe(duration)));
var TimeoutErrorTypeId = "~effect/Cause/TimeoutError";
var TimeoutError = class extends /* @__PURE__ */ TaggedError("TimeoutError") {
  [TimeoutErrorTypeId] = TimeoutErrorTypeId;
  constructor(message) {
    super({
      message,
    });
  }
};
var IllegalArgumentErrorTypeId = "~effect/Cause/IllegalArgumentError";
var IllegalArgumentError = class
  extends /* @__PURE__ */ TaggedError("IllegalArgumentError")
{
  [IllegalArgumentErrorTypeId] = IllegalArgumentErrorTypeId;
  constructor(message) {
    super({
      message,
    });
  }
};
var ExceededCapacityErrorTypeId = "~effect/Cause/ExceededCapacityError";
var ExceededCapacityError = class
  extends /* @__PURE__ */ TaggedError("ExceededCapacityError")
{
  [ExceededCapacityErrorTypeId] = ExceededCapacityErrorTypeId;
  constructor(message) {
    super({
      message,
    });
  }
};
var AsyncFiberErrorTypeId = "~effect/Cause/AsyncFiberError";
var AsyncFiberError = class
  extends /* @__PURE__ */ TaggedError("AsyncFiberError")
{
  [AsyncFiberErrorTypeId] = AsyncFiberErrorTypeId;
  constructor(fiber2) {
    super({
      message: "An asynchronous Effect was executed with Effect.runSync",
      fiber: fiber2,
    });
  }
};
var UnknownErrorTypeId = "~effect/Cause/UnknownError";
var UnknownError = class extends /* @__PURE__ */ TaggedError("UnknownError") {
  [UnknownErrorTypeId] = UnknownErrorTypeId;
  constructor(cause, message) {
    super({
      message,
      cause,
    });
  }
};
var ConsoleRef = /* @__PURE__ */ Reference("effect/Console", {
  defaultValue: () => globalThis.console,
});
var logLevelToOrder = (level) => {
  switch (level) {
    case "All":
      return Number.MIN_SAFE_INTEGER;
    case "Fatal":
      return 5e4;
    case "Error":
      return 4e4;
    case "Warn":
      return 3e4;
    case "Info":
      return 2e4;
    case "Debug":
      return 1e4;
    case "Trace":
      return 0;
    case "None":
      return Number.MAX_SAFE_INTEGER;
  }
};
var LogLevelOrder = /* @__PURE__ */ mapInput(Number2, logLevelToOrder);
var isLogLevelGreaterThan = /* @__PURE__ */ isGreaterThan(LogLevelOrder);
var CurrentLoggers = /* @__PURE__ */ Reference("effect/Logger/CurrentLoggers", {
  defaultValue: () => /* @__PURE__ */ new Set([defaultLogger, tracerLogger]),
});
var LogToStderr = /* @__PURE__ */ Reference("effect/Logger/LogToStderr", {
  defaultValue: constFalse,
});
var LoggerTypeId = "~effect/Logger";
var LoggerProto = {
  [LoggerTypeId]: {
    _Message: identity,
    _Output: identity,
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var loggerMake = (log) => {
  const self2 = Object.create(LoggerProto);
  self2.log = log;
  return self2;
};
var formatLabel = (key2) => key2.replace(/[\s="]/g, "_");
var formatLogSpan = (self2, now) => {
  const label = formatLabel(self2[0]);
  return `${label}=${now - self2[1]}ms`;
};
var logWithLevel =
  (level) =>
  (...message) => {
    let cause = void 0;
    for (let i = 0, len = message.length; i < len; i++) {
      const msg = message[i];
      if (isCause(msg)) {
        if (cause) {
          message.splice(i, 1);
        } else {
          message = message.slice(0, i).concat(message.slice(i + 1));
        }
        cause = cause
          ? causeFromReasons(cause.reasons.concat(msg.reasons))
          : msg;
        i--;
      }
    }
    if (cause === void 0) {
      cause = causeEmpty;
    }
    return withFiber((fiber2) => {
      const logLevel = level ?? fiber2.cache.logLevel;
      if (isLogLevelGreaterThan(fiber2.cache.minimumLogLevel, logLevel)) {
        return void_;
      }
      const clock = fiber2.getRef(ClockRef);
      const loggers = fiber2.getRef(CurrentLoggers);
      if (loggers.size > 0) {
        const date = new Date(clock.currentTimeMillisUnsafe());
        for (const logger of loggers) {
          logger.log({
            cause,
            fiber: fiber2,
            date,
            logLevel,
            message,
          });
        }
      }
      return void_;
    });
  };
var colors = {
  bold: "1",
  red: "31",
  green: "32",
  yellow: "33",
  blue: "34",
  cyan: "36",
  white: "37",
  gray: "90",
  black: "30",
  bgBrightRed: "101",
};
var logLevelColors = {
  None: [],
  All: [],
  Trace: [colors.gray],
  Debug: [colors.blue],
  Info: [colors.green],
  Warn: [colors.yellow],
  Error: [colors.red],
  Fatal: [colors.bgBrightRed, colors.black],
};
var defaultDateFormat = (date) =>
  `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${date.getMilliseconds().toString().padStart(3, "0")}`;
var defaultLogger = /* @__PURE__ */ loggerMake(
  ({ cause, date, fiber: fiber2, logLevel, message }) => {
    const message_ = Array.isArray(message) ? message.slice() : [message];
    if (cause.reasons.length > 0) {
      message_.push(causePretty(cause));
    }
    const now = date.getTime();
    const spans = fiber2.getRef(CurrentLogSpans);
    let spanString = "";
    for (const span of spans) {
      spanString += ` ${formatLogSpan(span, now)}`;
    }
    const annotations = fiber2.getRef(CurrentLogAnnotations);
    if (Object.keys(annotations).length > 0) {
      message_.push(annotations);
    }
    const console2 = fiber2.getRef(ConsoleRef);
    const log = fiber2.getRef(LogToStderr) ? console2.error : console2.log;
    log(
      `[${defaultDateFormat(date)}] ${logLevel.toUpperCase()} (#${fiber2.id})${spanString}:`,
      ...message_,
    );
  },
);
var tracerLogger = /* @__PURE__ */ loggerMake(
  ({ cause, fiber: fiber2, logLevel, message }) => {
    const clock = fiber2.getRef(ClockRef);
    const annotations = fiber2.getRef(CurrentLogAnnotations);
    const span = fiber2.cache.span;
    if (
      span === void 0 ||
      span._tag === "ExternalSpan" ||
      span.status._tag === "Ended"
    )
      return;
    const attributes = {};
    for (const [key2, value] of Object.entries(annotations)) {
      assignProperty(attributes, key2, value);
    }
    attributes["effect.fiberId"] = fiber2.id;
    attributes["effect.logLevel"] = logLevel.toUpperCase();
    if (cause.reasons.length > 0) {
      attributes["effect.cause"] = causePretty(cause);
    }
    span.event(
      toStringUnknown(
        Array.isArray(message) && message.length === 1 ? message[0] : message,
      ),
      clock.currentTimeNanosUnsafe(),
      attributes,
    );
  },
);
var undefined_ = /* @__PURE__ */ succeed3(void 0);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Exit.js
var succeed4 = exitSucceed;
var failCause2 = exitFailCause;
var fail4 = exitFail;
var void_2 = exitVoid;
var isSuccess3 = exitIsSuccess;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Cause.js
var isFailReason2 = isFailReason;
var fromReasons = causeFromReasons;
var die2 = causeDie;
var map3 = causeMap;
var isDone2 = isDone;
var done2 = done;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/String.js
var String2 = globalThis.String;
var loneSurrogate = /[\uD800-\uDFFF]/u;
var isWellFormed = (self2) =>
  self2.isWellFormed?.() ?? !loneSurrogate.test(self2);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Pull.js
var catchDone = /* @__PURE__ */ dual(2, (effect2, f) =>
  catchCauseFilter(effect2, filterDoneLeftover, (l) => f(l)),
);
var isDoneFailure = (failure) =>
  failure._tag === "Fail" && isDone2(failure.error);
var filterDone = (cause) => {
  let done3;
  let hasFailure = false;
  for (const reason of cause.reasons) {
    if (isDoneFailure(reason)) {
      done3 ??= reason.error;
    } else if (reason._tag !== "Interrupt") {
      hasFailure = true;
    }
  }
  if (done3 === void 0) return fail2(cause);
  return hasFailure
    ? fail2(
        fromReasons(cause.reasons.filter((reason) => !isDoneFailure(reason))),
      )
    : succeed2(done3);
};
var filterDoneLeftover = (cause) => {
  const done3 = filterDone(cause);
  return isFailure2(done3) ? done3 : succeed2(done3.success.value);
};
var matchEffect2 = /* @__PURE__ */ dual(2, (self2, options) =>
  matchCauseEffect(self2, {
    onSuccess: options.onSuccess,
    onFailure: (cause) => {
      const halt = filterDone(cause);
      return !isFailure2(halt)
        ? options.onDone(halt.success.value)
        : options.onFailure(halt.failure);
    },
  }),
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Schedule.js
var TypeId5 = "~effect/Schedule";
var CurrentMetadata = /* @__PURE__ */ Reference(
  "effect/Schedule/CurrentMetadata",
  {
    defaultValue: /* @__PURE__ */ constant({
      input: void 0,
      output: void 0,
      duration: zero,
      attempt: 0,
      start: 0,
      now: 0,
      elapsed: 0,
      elapsedSincePrevious: 0,
    }),
  },
);
var ScheduleProto = {
  [TypeId5]: {
    _Out: identity,
    _In: identity,
    _Env: identity,
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var isSchedule = (u) => hasProperty2(u, TypeId5);
var fromStep = (step) => {
  const self2 = Object.create(ScheduleProto);
  self2.step = step;
  return self2;
};
var metadataFn = () => {
  let n = 0;
  let previous;
  let start;
  return (now, input) => {
    if (start === void 0) start = now;
    const elapsed = now - start;
    const elapsedSincePrevious = previous === void 0 ? 0 : now - previous;
    previous = now;
    return {
      input,
      attempt: ++n,
      start,
      now,
      elapsed,
      elapsedSincePrevious,
    };
  };
};
var fromStepWithMetadata = (step) =>
  fromStep(
    map2(step, (f) => {
      const meta = metadataFn();
      return (now, input) => f(meta(now, input));
    }),
  );
var toStep = (schedule) =>
  catchCause(schedule.step, (cause) => succeed3(() => failCause(cause)));
var toStepWithMetadata = (schedule) =>
  clockWith((clock) =>
    map2(toStep(schedule), (step) => {
      const metaFn = metadataFn();
      return (input) =>
        suspend(() => {
          const now = clock.currentTimeMillisUnsafe();
          return flatMap(step(now, input), ([output, duration]) => {
            const meta = metaFn(now, input);
            meta.output = output;
            meta.duration = duration;
            return as(sleep(duration), meta);
          });
        });
    }),
  );
var min3 = (schedules) =>
  fromStep(
    map2(
      all(schedules.map(toStep)),
      (steps) => (now, input) =>
        flatMap(
          forEach(steps, (step) =>
            matchEffect2(step(now, input), {
              onSuccess: (result2) => succeed3(result2[1]),
              onDone: () => undefined_,
              onFailure: failCause,
            }),
          ),
          (results2) => {
            const duration = minDuration(results2);
            if (duration === void 0) {
              return done2(zero);
            }
            return succeed3([duration, duration]);
          },
        ),
    ),
  );
var minDuration = (results2) => {
  let min4 = void 0;
  for (let i = 0; i < results2.length; i++) {
    const duration = results2[i];
    if (duration !== void 0) {
      min4 = min4 === void 0 ? duration : min2(min4, duration);
    }
  }
  return min4;
};
var exponential = (base, factor = 2) => {
  const baseMillis = toMillis(fromInputUnsafe(base));
  return fromStepWithMetadata(
    succeed3((meta) => {
      const duration = millis(baseMillis * Math.pow(factor, meta.attempt - 1));
      return succeed3([duration, duration]);
    }),
  );
};
var passthrough = (self2) =>
  fromStep(
    map2(
      toStep(self2),
      (step) => (now, input) =>
        matchEffect2(step(now, input), {
          onSuccess: (result2) => succeed3([input, result2[1]]),
          onFailure: failCause,
          onDone: () => done2(input),
        }),
    ),
  );
var spaced = (duration) => {
  const decoded = fromInputUnsafe(duration);
  return fromStepWithMetadata(
    succeed3((meta) => succeed3([meta.attempt - 1, decoded])),
  );
};
var while_ = /* @__PURE__ */ dual(2, (self2, predicate) =>
  fromStep(
    map2(toStep(self2), (step) => {
      const meta = metadataFn();
      return (now, input) =>
        flatMap(step(now, input), (result2) => {
          const [output, duration] = result2;
          const eff = predicate({
            ...meta(now, input),
            output,
            duration,
          });
          return flatMap(isEffect(eff) ? eff : succeed3(eff), (check) =>
            check ? succeed3(result2) : done2(output),
          );
        });
    }),
  ),
);
var forever = /* @__PURE__ */ spaced(zero);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schedule.js
var retryOrElse = /* @__PURE__ */ dual(3, (self2, policy2, orElse) =>
  flatMap(toStepWithMetadata(policy2), (step) => {
    let meta = CurrentMetadata.defaultValue();
    let lastError;
    const loop2 = catchCauseFilter(
      suspend(() => provideService(self2, CurrentMetadata, meta)),
      findRecoverableError,
      (error) => {
        lastError = error;
        return flatMap(step(error), (meta_) => {
          meta = meta_;
          return loop2;
        });
      },
    );
    return catchDone(loop2, (out) =>
      internalCall(() => orElse(lastError, out)),
    );
  }),
);
var retry = /* @__PURE__ */ dual(2, (self2, options) => {
  const schedule =
    typeof options === "function"
      ? options(identity)
      : isSchedule(options)
        ? options
        : buildFromOptions(options);
  return retryOrElse(self2, schedule, fail3);
});
var passthroughForever = /* @__PURE__ */ passthrough(forever);
var buildFromOptions = (options) => {
  let schedule = options.schedule
    ? passthrough(options.schedule)
    : passthroughForever;
  if (options.while) {
    schedule = while_(schedule, ({ input }) => {
      const applied = options.while(input);
      return isEffect(applied) ? applied : succeed3(applied);
    });
  }
  if (options.until) {
    schedule = while_(schedule, ({ input }) => {
      const applied = options.until(input);
      return isEffect(applied) ? map2(applied, (b) => !b) : succeed3(!applied);
    });
  }
  if (options.times !== void 0) {
    schedule = while_(schedule, ({ attempt }) =>
      succeed3(attempt <= options.times),
    );
  }
  return schedule;
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Effect.js
var tryPromise2 = tryPromise;
var succeed5 = succeed3;
var suspend2 = suspend;
var sync2 = sync;
var never2 = never;
var fail5 = fail3;
var failCauseSync2 = failCauseSync;
var die3 = die;
var try_2 = try_;
var fromResult2 = fromResult;
var flatMap2 = flatMap;
var andThen2 = andThen;
var exit2 = exit;
var catchCause2 = catchCause;
var tapError2 = tapError;
var retry2 = retry;
var ignore2 = ignore;
var scoped2 = scoped;
var acquireRelease2 = acquireRelease;
var runFork2 = runFork;
var runSyncExit2 = runSyncExit;
var mapEager2 = mapEager;
var mapErrorEager2 = mapErrorEager;
var flatMapEager2 = flatMapEager;
var fnUntracedEager2 = fnUntracedEager;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Fiber.js
var interrupt2 = fiberInterrupt;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/base64.js
var decodeNative = (str, decodedLength, options) => {
  if (str.length < 128) return void 0;
  const NativeUint8Array = Uint8Array;
  if (typeof NativeUint8Array.fromBase64 !== "function") {
    const Buffer = getBuffer();
    if (Buffer === void 0) return void 0;
    const encoding = options?.alphabet ?? "base64";
    const bytes = new Uint8Array(decodedLength);
    const buffer = Buffer.from(bytes.buffer);
    const canonical =
      options !== void 0 && str.endsWith("=")
        ? str.slice(0, str.indexOf("="))
        : str;
    return buffer.write(str, encoding) === decodedLength &&
      buffer.toString(encoding) === canonical
      ? bytes
      : null;
  }
  try {
    const bytes = NativeUint8Array.fromBase64(str, options);
    return bytes.length === decodedLength ? bytes : null;
  } catch {
    return null;
  }
};
var typedArrayPrototype = /* @__PURE__ */ Object.getPrototypeOf(
  Uint8Array.prototype,
);
var typedArrayBuffer = Object.getOwnPropertyDescriptor(
  typedArrayPrototype,
  "buffer",
).get;
var typedArrayByteOffset = Object.getOwnPropertyDescriptor(
  typedArrayPrototype,
  "byteOffset",
).get;
var typedArrayByteLength = Object.getOwnPropertyDescriptor(
  typedArrayPrototype,
  "byteLength",
).get;
var getBuffer = () => {
  const global = globalThis;
  return typeof global.process?.versions?.node === "string" &&
    typeof global.Buffer === "function"
    ? global.Buffer
    : void 0;
};
var encodeBuffer = (bytes, encoding) => {
  const Buffer = getBuffer();
  if (Buffer === void 0) return void 0;
  const byteLength = typedArrayByteLength.call(bytes);
  if (byteLength < 32) return void 0;
  return Buffer.from(
    typedArrayBuffer.call(bytes),
    typedArrayByteOffset.call(bytes),
    byteLength,
  ).toString(encoding);
};
var stripCrlf = (str) =>
  str.indexOf("\n") === -1 && str.indexOf("\r") === -1
    ? str
    : str.replace(/[\n\r]/g, "");

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/encoding/Base64.js
var encode = (input) =>
  encodeBytes(typeof input === "string" ? encoder.encode(input) : input);
var decode = (str) => {
  const stripped = stripCrlf(str);
  const length = stripped.length;
  if (length % 4 !== 0) {
    return fail2(
      new EncodingError({
        kind: "Decode",
        module: "Base64",
        input: stripped,
        message: `Length must be a multiple of 4, but is ${length}`,
      }),
    );
  }
  const index2 = stripped.indexOf("=");
  if (
    index2 !== -1 &&
    (index2 < length - 2 ||
      (index2 === length - 2 && stripped[length - 1] !== "="))
  ) {
    return fail2(
      new EncodingError({
        kind: "Decode",
        module: "Base64",
        input: stripped,
        message: "Found a '=' character, but it is not at the end",
      }),
    );
  }
  const missingOctets = stripped.endsWith("==")
    ? 2
    : stripped.endsWith("=")
      ? 1
      : 0;
  const decodedLength = 3 * (length / 4) - missingOctets;
  const native = decodeNative(stripped, decodedLength, void 0);
  if (native) return succeed2(native);
  if (native === null) {
    const invalid3 = invalidCharacter.exec(stripped);
    if (invalid3 !== null) {
      return fail2(
        new EncodingError({
          kind: "Decode",
          module: "Base64",
          input: stripped,
          message: `Invalid character ${invalid3[0]}`,
        }),
      );
    }
  }
  try {
    const result2 = new Uint8Array(decodedLength);
    for (let i = 0, j = 0; i < length; i += 4, j += 3) {
      const buffer =
        (getCode(stripped.charCodeAt(i)) << 18) |
        (getCode(stripped.charCodeAt(i + 1)) << 12) |
        (getCode(stripped.charCodeAt(i + 2)) << 6) |
        getCode(stripped.charCodeAt(i + 3));
      result2[j] = buffer >> 16;
      result2[j + 1] = (buffer >> 8) & 255;
      result2[j + 2] = buffer & 255;
    }
    return succeed2(result2);
  } catch (cause) {
    return fail2(
      new EncodingError({
        kind: "Decode",
        module: "Base64",
        input: stripped,
        message: cause instanceof Error ? cause.message : "Invalid input",
      }),
    );
  }
};
var encodeBytes = (bytes) => {
  const length = bytes.length;
  const toBase64 = Uint8Array.prototype.toBase64;
  if (length >= 32) {
    if (typeof toBase64 === "function") return toBase64.call(bytes);
    const encoded2 = encodeBuffer(bytes, "base64");
    if (encoded2 !== void 0) return encoded2;
  }
  return length < 128 ? encodeShort(bytes) : encodeLong(bytes);
};
var encodeShort = (bytes) => {
  const length = bytes.length;
  let result2 = "";
  let i;
  for (i = 2; i < length; i += 3) {
    result2 += alphabet[bytes[i - 2] >> 2];
    result2 += alphabet[((bytes[i - 2] & 3) << 4) | (bytes[i - 1] >> 4)];
    result2 += alphabet[((bytes[i - 1] & 15) << 2) | (bytes[i] >> 6)];
    result2 += alphabet[bytes[i] & 63];
  }
  if (i === length + 1) {
    result2 += alphabet[bytes[i - 2] >> 2];
    result2 += alphabet[(bytes[i - 2] & 3) << 4];
    result2 += "==";
  }
  if (i === length) {
    result2 += alphabet[bytes[i - 2] >> 2];
    result2 += alphabet[((bytes[i - 2] & 3) << 4) | (bytes[i - 1] >> 4)];
    result2 += alphabet[(bytes[i - 1] & 15) << 2];
    result2 += "=";
  }
  return result2;
};
var encodeLong = (bytes) => {
  const length = bytes.length;
  const result2 = new Uint8Array(Math.ceil(length / 3) * 4);
  let i;
  let j = 0;
  for (i = 2; i < length; i += 3, j += 4) {
    result2[j] = alphabetCodes[bytes[i - 2] >> 2];
    result2[j + 1] =
      alphabetCodes[((bytes[i - 2] & 3) << 4) | (bytes[i - 1] >> 4)];
    result2[j + 2] =
      alphabetCodes[((bytes[i - 1] & 15) << 2) | (bytes[i] >> 6)];
    result2[j + 3] = alphabetCodes[bytes[i] & 63];
  }
  if (i === length + 1) {
    result2[j] = alphabetCodes[bytes[i - 2] >> 2];
    result2[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4];
    result2[j + 2] = paddingCode;
    result2[j + 3] = paddingCode;
  }
  if (i === length) {
    result2[j] = alphabetCodes[bytes[i - 2] >> 2];
    result2[j + 1] =
      alphabetCodes[((bytes[i - 2] & 3) << 4) | (bytes[i - 1] >> 4)];
    result2[j + 2] = alphabetCodes[(bytes[i - 1] & 15) << 2];
    result2[j + 3] = paddingCode;
  }
  return decoder.decode(result2);
};
var encoder = /* @__PURE__ */ new TextEncoder();
var decoder = /* @__PURE__ */ new TextDecoder("utf-8", {
  ignoreBOM: true,
});
var alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var alphabetCodes = /* @__PURE__ */ encoder.encode(alphabet);
var paddingCode = /* @__PURE__ */ "=".charCodeAt(0);
var invalidCharacter = /[^A-Za-z0-9+/=]/;
var codes = /* @__PURE__ */ new Uint8Array(123).fill(255);
for (let i = 0; i < alphabet.length; i++)
  codes[/* @__PURE__ */ alphabet.charCodeAt(i)] = i;
codes[/* @__PURE__ */ "=".charCodeAt(0)] = 0;
var getCode = (charCode) => {
  if (charCode >= codes.length || codes[charCode] === 255) {
    throw new TypeError(`Invalid character ${String.fromCharCode(charCode)}`);
  }
  return codes[charCode];
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/annotations.js
function resolve(ast) {
  return ast.checks
    ? ast.checks[ast.checks.length - 1].annotations
    : ast.annotations;
}
var STRUCTURAL_ANNOTATION_KEY = "~structural";
var SENTINELS_ANNOTATION_KEY = "~sentinels";
var CONSTRUCTOR_ANNOTATION_KEY = "~constructor";
var getExpected = /* @__PURE__ */ memoize((ast) => {
  const identifier2 = resolve(ast)?.identifier;
  if (typeof identifier2 === "string") return identifier2;
  return ast.getExpected(getExpected);
});

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/parser.js
var missing = /* @__PURE__ */ Symbol.for("effect/schema/parser/missing");
var succeed6 = succeed4;
var missingExit = /* @__PURE__ */ succeed6(missing);
var sameExit = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ succeed6(missing),
  {
    [missing]: true,
  },
);
var isSameExit = (result2) => result2[missing] === true;
var toOption = (value) => (value === missing ? none2() : some2(value));
var fromOptionExit = (option2) =>
  option2._tag === "None" ? missingExit : succeed6(option2.value);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/SchemaIssue.js
var TypeId6 = "~effect/SchemaIssue/Issue";
function isIssue(u) {
  return hasProperty2(u, TypeId6) && u[TypeId6] === TypeId6;
}
function hasInput(issue) {
  return Object.hasOwn(issue, "input");
}
var IssueNodeImpl = class {
  [TypeId6] = TypeId6;
  constructor(input, options) {
    if (options?.reportInput === true && input !== missing) {
      this.input = input;
    }
  }
};
var Filter = class extends IssueNodeImpl {
  _tag = "Filter";
  /**
   * The filter that failed.
   */
  filter;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(filter2, issue, input, options) {
    super(input, options);
    this.filter = filter2;
    this.issue = issue;
  }
};
var Encoding = class extends IssueNodeImpl {
  _tag = "Encoding";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(ast, issue, input, options) {
    super(input, options);
    this.ast = ast;
    this.issue = issue;
  }
};
var Pointer = class extends IssueNodeImpl {
  _tag = "Pointer";
  /**
   * The path to the location in the input that caused the issue.
   */
  path;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(path, issue) {
    super();
    this.path = path;
    this.issue = issue;
  }
};
var MissingKey = class extends IssueNodeImpl {
  _tag = "MissingKey";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations) {
    super();
    this.annotations = annotations;
  }
};
var UnexpectedKey = class extends IssueNodeImpl {
  _tag = "UnexpectedKey";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options);
    this.ast = ast;
  }
};
var Composite = class extends IssueNodeImpl {
  _tag = "Composite";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options);
    this.ast = ast;
    this.issues = issues;
  }
};
var InvalidType = class extends IssueNodeImpl {
  _tag = "InvalidType";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options);
    this.ast = ast;
  }
};
var InvalidValue = class extends IssueNodeImpl {
  _tag = "InvalidValue";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations, input, options) {
    super(input, options);
    this.annotations = annotations;
  }
};
var AnyOf = class extends IssueNodeImpl {
  _tag = "AnyOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options);
    this.ast = ast;
    this.issues = issues;
  }
};
var OneOf = class extends IssueNodeImpl {
  _tag = "OneOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The schemas that were successful.
   */
  successes;
  constructor(ast, successes, input, options) {
    super(input, options);
    this.ast = ast;
    this.successes = successes;
  }
};
function makeFilterIssue(entry, input, options) {
  if (isIssue(entry)) {
    return entry;
  }
  if (typeof entry === "string") {
    return new InvalidValue(
      {
        message: entry,
      },
      input,
      options,
    );
  }
  const inner =
    typeof entry.issue === "string"
      ? new InvalidValue(
          {
            message: entry.issue,
          },
          input,
          options,
        )
      : entry.issue;
  return new Pointer(entry.path, inner);
}
function makeSingle(out, input, options) {
  if (out === void 0) {
    return void 0;
  }
  if (typeof out === "boolean") {
    return out ? void 0 : new InvalidValue(void 0, input, options);
  }
  return makeFilterIssue(out, input, options);
}
function normalizeFilterOutput(ast, out, input, options) {
  if (Array.isArray(out)) {
    if (!isReadonlyArrayNonEmpty(out)) {
      return void 0;
    }
    return out.length === 1
      ? makeFilterIssue(out[0], input, options)
      : new Composite(
          ast,
          map(out, (entry) => makeFilterIssue(entry, input, options)),
          input,
          options,
        );
  }
  return makeSingle(out, input, options);
}
var defaultLeafHook = (issue) => {
  const message = findMessage(issue);
  if (message !== void 0) return message;
  switch (issue._tag) {
    case "InvalidType":
      return getExpectedMessage(getExpected(issue.ast), issue);
    case "InvalidValue": {
      const expected = findExpected(issue);
      if (expected !== void 0) return getExpectedMessage(expected, issue);
      const input = formatInput(issue);
      return input === void 0
        ? "Expected a valid value"
        : `Invalid data ${input}`;
    }
    case "MissingKey":
      return "Missing key";
    case "UnexpectedKey": {
      const input = formatInput(issue);
      return input === void 0
        ? "Expected no excess property"
        : `Unexpected key with value ${input}`;
    }
    case "Forbidden":
      return "Forbidden operation";
    case "OneOf": {
      const input = formatInput(issue);
      return input === void 0
        ? "Expected exactly one member to match"
        : `Expected exactly one member to match the input ${input}`;
    }
  }
};
var defaultCheckHook = (issue) =>
  findMessage(issue) ?? findMessage(issue.issue);
function formatInput(issue) {
  return hasInput(issue) ? format(issue.input) : void 0;
}
function findExpected(issue) {
  const expected = issue.annotations?.expected;
  return typeof expected === "string" ? expected : void 0;
}
function getExpectedMessage(expected, issue) {
  const input = formatInput(issue);
  return input === void 0
    ? `Expected ${expected}`
    : `Expected ${expected}, got ${input}`;
}
function getFilterMessage(issue, checkHook) {
  const message = checkHook(issue);
  if (message !== void 0 || issue.issue._tag !== "InvalidValue") return message;
  const expected = findExpected(issue.issue);
  return expected === void 0
    ? getExpectedMessage(formatCheck(issue.filter), issue)
    : getExpectedMessage(expected, issue.issue);
}
function formatCheck(check) {
  const expected = check.annotations?.expected;
  if (typeof expected === "string") return expected;
  switch (check._tag) {
    case "Filter":
      return "<filter>";
    case "FilterGroup":
      return check.checks.map((check2) => formatCheck(check2)).join(" & ");
  }
}
function makeFormatterDefault() {
  return (issue) => formatIssue(issue, "");
}
var defaultFormatter = /* @__PURE__ */ makeFormatterDefault();
function formatIssue(issue, path, messageOverride) {
  let message;
  switch (issue._tag) {
    case "Filter":
      return formatIssue(
        issue.issue,
        path,
        messageOverride ?? getFilterMessage(issue, defaultCheckHook),
      );
    case "Encoding":
      return formatIssue(issue.issue, path, messageOverride);
    case "Pointer":
      return formatIssue(
        issue.issue,
        path + formatPath(issue.path),
        messageOverride,
      );
    case "Composite":
    case "AnyOf": {
      if (issue._tag === "Composite" || issue.issues.length > 0) {
        return issue.issues
          .map((issue2) => formatIssue(issue2, path, messageOverride))
          .join("\n");
      }
      message =
        messageOverride ??
        findMessage(issue) ??
        getExpectedMessage(getExpected(issue.ast), issue);
      break;
    }
    default:
      message = messageOverride ?? defaultLeafHook(issue);
      break;
  }
  return path
    ? `${message}
  at ${path}`
    : message;
}
function findMessage(issue) {
  if (issue._tag === "Pointer" || issue._tag === "Composite") return;
  if (issue._tag === "Encoding") return findMessage(issue.issue);
  const annotations =
    issue._tag === "Filter"
      ? issue.filter.annotations
      : "annotations" in issue
        ? issue.annotations
        : issue.ast.annotations;
  const message =
    annotations?.[
      issue._tag === "MissingKey"
        ? "messageMissingKey"
        : issue._tag === "UnexpectedKey"
          ? "messageUnexpectedKey"
          : "message"
    ];
  if (typeof message === "string") return message;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/cause.js
function getSchemaIssue(cause) {
  let issue;
  for (const reason of cause.reasons) {
    if (!isFailReason2(reason) || !isIssue(reason.error)) {
      return void 0;
    }
    issue ??= reason.error;
  }
  return issue;
}
function getSchemaIssueOrThrow(cause, message) {
  const issue = getSchemaIssue(cause);
  if (issue === void 0) {
    throw new Error(message, {
      cause,
    });
  }
  return issue;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/SchemaGetter.js
var makeGetter = (fields) => Object.assign(Object.create(Prototype), fields);
var passthrough_ = /* @__PURE__ */ makeGetter({
  _tag: "Passthrough",
});
function passthrough2() {
  return passthrough_;
}
function transform(f) {
  return makeGetter({
    _tag: "Transform",
    transform: f,
  });
}
function transformEffect(f) {
  return makeGetter({
    _tag: "TransformEffect",
    transform: f,
  });
}
function Number3() {
  return transform(globalThis.Number);
}
function encodeWithWellFormedString(encode2) {
  return transformEffect((input, options) =>
    typeof input === "string" && !isWellFormed(input)
      ? fail5(
          new InvalidValue(
            {
              expected: "a well-formed Unicode string",
            },
            input,
            options,
          ),
        )
      : succeed5(encode2(input)),
  );
}
function encodeBase64() {
  return encodeWithWellFormedString(encode);
}
function decodeBase64() {
  return transformEffect((input, options) =>
    mapErrorEager2(
      fromResult2(decode(input)),
      () =>
        new InvalidValue(
          {
            expected: "a valid Base64 string",
          },
          input,
          options,
        ),
    ),
  );
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/SchemaTransformation.js
var TypeId7 = "~effect/SchemaTransformation/Transformation";
var Transformation = class extends Class {
  [TypeId7] = TypeId7;
  _tag = "Transformation";
  decode;
  encode;
  constructor(decode2, encode2) {
    super();
    this.decode = decode2;
    this.encode = encode2;
  }
  flip() {
    return new Transformation(this.encode, this.decode);
  }
};
function isTransformation(u) {
  return hasProperty2(u, TypeId7) && u[TypeId7] === TypeId7;
}
var makeTransformation = (options) => {
  if (isTransformation(options)) {
    return options;
  }
  return new Transformation(options.decode, options.encode);
};
function transformEffect2(options) {
  return new Transformation(
    transformEffect(options.decode),
    transformEffect(options.encode),
  );
}
function transform2(options) {
  return new Transformation(
    transform(options.decode),
    transform(options.encode),
  );
}
var passthrough_2 = /* @__PURE__ */ new Transformation(
  /* @__PURE__ */ passthrough2(),
  /* @__PURE__ */ passthrough2(),
);
function passthrough3() {
  return passthrough_2;
}
var numberFromString = /* @__PURE__ */ new Transformation(
  /* @__PURE__ */ Number3(),
  /* @__PURE__ */ transform((n) =>
    Object.is(n, -0) ? "-0" : globalThis.String(n),
  ),
);
var urlFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) =>
    URL.canParse(s)
      ? succeed5(new URL(s))
      : fail5(
          new InvalidValue(
            {
              expected: "a valid URL string",
            },
            s,
            options,
          ),
        ),
  encode: (url) => succeed5(url.href),
});
var uint8ArrayFromBase64String = /* @__PURE__ */ new Transformation(
  /* @__PURE__ */ decodeBase64(),
  /* @__PURE__ */ encodeBase64(),
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/SchemaAST.js
function makeGuard(tag2) {
  return (ast) => ast._tag === tag2;
}
var isDeclaration = /* @__PURE__ */ makeGuard("Declaration");
var isNever2 = /* @__PURE__ */ makeGuard("Never");
var isLiteral = /* @__PURE__ */ makeGuard("Literal");
var isUniqueSymbol = /* @__PURE__ */ makeGuard("UniqueSymbol");
var isArrays = /* @__PURE__ */ makeGuard("Arrays");
var isObjects = /* @__PURE__ */ makeGuard("Objects");
var isSuspend = /* @__PURE__ */ makeGuard("Suspend");
var Link = class {
  to;
  transformation;
  constructor(to, transformation) {
    this.to = to;
    this.transformation = transformation;
  }
};
var defaultParseOptions = {};
var Context = class {
  isOptional;
  isMutable;
  /** Used for constructor default values (e.g. `withConstructorDefault` API) */
  constructorDefault;
  annotations;
  constructor(
    isOptional2,
    isMutable2,
    constructorDefault = void 0,
    annotations = void 0,
  ) {
    this.isOptional = isOptional2;
    this.isMutable = isMutable2;
    this.constructorDefault = constructorDefault;
    this.annotations = annotations;
  }
};
var TypeId8 = "~effect/Schema";
var ASTNodeImpl = class {
  [TypeId8] = TypeId8;
  annotations;
  checks;
  encoding;
  context;
  constructor(
    annotations = void 0,
    checks = void 0,
    encoding = void 0,
    context2 = void 0,
  ) {
    this.annotations = annotations;
    this.checks = checks;
    this.encoding = encoding;
    this.context = context2;
  }
  toString() {
    return `<${this._tag}>`;
  }
};
function flipChecks(ast) {
  return ast.checks === ast.encodingChecks
    ? ast
    : copy(ast, {
        checks: ast.encodingChecks,
        encodingChecks: ast.checks,
        encoding: void 0,
      });
}
var Declaration = class extends ASTNodeImpl {
  _tag = "Declaration";
  typeParameters;
  run;
  encodingChecks;
  /**
   * Parser factory {@link flip} swaps in, so a declaration can behave
   * differently when encoding. `undefined` reuses `run`.
   */
  encodingRun;
  constructor(
    typeParameters,
    run4,
    annotations,
    checks,
    encoding,
    context2,
    encodingChecks,
    encodingRun,
  ) {
    super(annotations, checks, encoding, context2);
    this.typeParameters = typeParameters;
    this.run = run4;
    this.encodingChecks = encodingChecks;
    this.encodingRun = encodingRun;
  }
  /** @internal */
  getParser() {
    let run4;
    return (input, options) => {
      if (input === missing) return missingExit;
      run4 ??= this.run(this.typeParameters);
      try {
        return run4(input, this, options);
      } catch (error) {
        return die3(error);
      }
    };
  }
  /** @internal */
  recur(recur) {
    const typeParameters = mapOrSame(this.typeParameters, recur);
    return typeParameters === this.typeParameters
      ? this
      : copy(this, {
          typeParameters,
          encoding: void 0,
        });
  }
  /** @internal */
  flip(recur) {
    const out = flipChecks(this.recur(recur));
    return this.run === this.encodingRun
      ? out
      : copy(out, {
          run: this.encodingRun ?? this.run,
          encodingRun: this.run,
          encoding: void 0,
        });
  }
  /** @internal */
  getExpected() {
    const expected = this.annotations?.expected;
    if (typeof expected === "string") return expected;
    return "<Declaration>";
  }
};
var Null = class extends ASTNodeImpl {
  _tag = "Null";
  /** @internal */
  getParser() {
    return fromConst(this, null);
  }
  /** @internal */
  getExpected() {
    return "null";
  }
};
var null_ = /* @__PURE__ */ new Null();
var Undefined = class extends ASTNodeImpl {
  _tag = "Undefined";
  /** @internal */
  getParser() {
    return fromConst(this, void 0);
  }
  /** @internal */
  toCodecJson() {
    return replaceEncoding(this, [undefinedToNull]);
  }
  /** @internal */
  getExpected() {
    return "undefined";
  }
};
var undefinedToNull = /* @__PURE__ */ new Link(
  null_,
  /* @__PURE__ */ new Transformation(
    /* @__PURE__ */ transform(() => void 0),
    /* @__PURE__ */ transform(() => null),
  ),
);
var undefined_2 = /* @__PURE__ */ new Undefined();
var Unknown = class extends ASTNodeImpl {
  _tag = "Unknown";
  /** @internal */
  getParser() {
    return fromRefinement(this, isUnknown);
  }
  /** @internal */
  getExpected() {
    return "unknown";
  }
};
var unknown = /* @__PURE__ */ new Unknown();
var Literal = class extends ASTNodeImpl {
  _tag = "Literal";
  literal;
  constructor(literal, annotations, checks, encoding, context2) {
    super(annotations, checks, encoding, context2);
    if (typeof literal === "number" && !globalThis.Number.isFinite(literal)) {
      throw new Error(
        `A numeric literal must be finite, got ${format(literal)}`,
      );
    }
    this.literal = literal;
  }
  /** @internal */
  getParser() {
    return fromConst(this, this.literal);
  }
  /** @internal */
  matchPart(s, _options) {
    return s === globalThis.String(this.literal) ? this.literal : void 0;
  }
  /** @internal */
  toCodecJson() {
    return typeof this.literal === "bigint" ? literalToString(this) : this;
  }
  /** @internal */
  toCodecStringTree() {
    return typeof this.literal === "string" ? this : literalToString(this);
  }
  /** @internal */
  getExpected() {
    return typeof this.literal === "string"
      ? JSON.stringify(this.literal)
      : globalThis.String(this.literal);
  }
};
function literalToString(ast) {
  const literalAsString = globalThis.String(ast.literal);
  return replaceEncoding(ast, [
    new Link(
      new Literal(literalAsString),
      new Transformation(
        transform(() => ast.literal),
        transform(() => literalAsString),
      ),
    ),
  ]);
}
var String4 = class extends ASTNodeImpl {
  _tag = "String";
  /** @internal */
  getParser() {
    return fromRefinement(this, isString);
  }
  /** @internal */
  matchPart(s, options) {
    const checks = this.checks;
    return checks &&
      !options.disableChecks &&
      collectIssues(checks, s, void 0, this, options)
      ? void 0
      : s;
  }
  /** @internal */
  getExpected() {
    return "string";
  }
};
var string2 = /* @__PURE__ */ new String4();
var Number4 = class extends ASTNodeImpl {
  _tag = "Number";
  /** @internal */
  getParser() {
    return fromRefinement(this, isNumber);
  }
  /** @internal */
  matchKey(s, options) {
    return this._match(isStringNumberRegExp, s, options);
  }
  /** @internal */
  matchPart(s, options) {
    return this._match(isStringFiniteRegExp, s, options);
  }
  _match(regexp, s, options) {
    if (!regexp.test(s)) return void 0;
    const value = globalThis.Number(s);
    if (options.disableChecks || !this.checks) return value;
    return collectIssues(this.checks, value, void 0, this, options)
      ? void 0
      : value;
  }
  /** @internal */
  toCodecJson() {
    if (
      this.checks &&
      (hasCheck(this.checks, "effect/schema/isFinite") ||
        hasCheck(this.checks, "effect/schema/isInt"))
    ) {
      return this;
    }
    return replaceEncoding(this, [numberToJson]);
  }
  /** @internal */
  toCodecStringTree() {
    if (this.toCodecJson() === this) {
      return replaceEncoding(this, [finiteToString]);
    }
    return replaceEncoding(this, [numberToString]);
  }
  /** @internal */
  getExpected() {
    return "number";
  }
};
function hasCheck(checks, id) {
  return checks.some(
    (check) =>
      check.annotations?.representation?.id === id ||
      (check._tag === "FilterGroup" && hasCheck(check.checks, id)),
  );
}
var number2 = /* @__PURE__ */ new Number4();
var Boolean2 = class extends ASTNodeImpl {
  _tag = "Boolean";
  /** @internal */
  getParser() {
    return fromRefinement(this, isBoolean);
  }
  /** @internal */
  getExpected() {
    return "boolean";
  }
};
var boolean = /* @__PURE__ */ new Boolean2();
var Arrays = class extends ASTNodeImpl {
  _tag = "Arrays";
  isMutable;
  elements;
  rest;
  encodingChecks;
  constructor(
    isMutable2,
    elements,
    rest,
    annotations,
    checks,
    encoding,
    context2,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context2);
    this.isMutable = isMutable2;
    this.elements = elements;
    this.rest = rest;
    this.encodingChecks = encodingChecks;
    let hasOptional = false;
    for (let i = 0; i < elements.length; i++) {
      if (isOptional(elements[i])) {
        hasOptional = true;
      } else if (hasOptional) {
        throw new Error(
          "A required element cannot follow an optional element. ts(1257)",
        );
      }
    }
    if (hasOptional && rest.length > 1) {
      throw new Error(
        "A required element cannot follow an optional element. ts(1257)",
      );
    }
    for (let i = 1; i < rest.length; i++) {
      if (isOptional(rest[i])) {
        throw new Error(
          "An optional element cannot follow a rest element. ts(1266)",
        );
      }
    }
  }
  /** @internal */
  getParser(compile2, compileField2 = compile2) {
    const ast = this;
    let elements;
    let rest;
    let itemRefinement;
    const elementLen = ast.elements.length;
    const tailLen = Math.max(0, ast.rest.length - 1);
    function getParser(tailThreshold, index2) {
      if (index2 < elementLen) {
        return elements[index2];
      } else if (index2 >= tailThreshold) {
        return rest[index2 - tailThreshold + 1];
      }
      return rest[0];
    }
    const finish = (state2) => {
      const { input, len, options } = state2;
      if (ast.rest.length === 0 && len > elementLen) {
        for (let i = elementLen; i < len; i++) {
          const unexpected = new UnexpectedKey(ast, input[i], options);
          const failure = addIssue(state2, ast, new Pointer([i], unexpected));
          if (failure) return failure;
        }
      }
      if (state2.issues) {
        return fail5(new Composite(ast, state2.issues, input, options));
      }
      return succeed6(state2.output);
    };
    const parse = (input, options) => {
      const len = input.length;
      const concurrency =
        options.concurrency === void 0
          ? 1
          : resolveConcurrency(options.concurrency);
      const output = [];
      const refinement = concurrency === 1 ? itemRefinement : void 0;
      let start = 0;
      let item;
      if (refinement !== void 0) {
        while (start < len && refinement((item = input[start])))
          output[start++] = item;
        if (start === len) return succeed6(output);
      }
      const state2 = {
        ast,
        getParser,
        input,
        len,
        tailThreshold: Math.max(elementLen, len - tailLen),
        output,
        issues: void 0,
        options,
      };
      if (refinement !== void 0) {
        const exit3 = rest[0].parser(item, options);
        const terminal = stepArray(state2, item, exit3, start++);
        if (terminal) return terminal;
      }
      const end =
        ast.rest.length === 0
          ? elementLen
          : Math.max(len, elementLen + tailLen);
      const eff =
        concurrency === 1
          ? parseArray(state2, input, start, end)
          : parseArrayConcurrent(state2, input, {
              concurrency,
              end,
            });
      if (!eff) return finish(state2);
      if (effectIsExit(eff)) return flatMapEager2(eff, () => finish(state2));
      let first = true;
      return suspend2(() => {
        if (!first) return parse(input, options);
        first = false;
        return flatMap2(eff, () => finish(state2));
      });
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      try {
        if (!Array.isArray(input)) {
          return fail5(new InvalidType(ast, input, options));
        }
        if (!elements) {
          elements = ast.elements.map((ast2) => ({
            ast: ast2,
            parser: compileField2(ast2),
          }));
          rest = ast.rest.map((ast2) => ({
            ast: ast2,
            parser: compileField2(ast2),
          }));
          if (elementLen === 0 && rest.length === 1)
            itemRefinement = refinements.get(rest[0].parser);
        }
        return parse(input, options);
      } catch (error) {
        return die3(error);
      }
    };
  }
  /** @internal */
  recur(recur) {
    const elements = mapOrSame(this.elements, recur);
    const rest = mapOrSame(this.rest, recur);
    return elements === this.elements && rest === this.rest
      ? this
      : new Arrays(
          this.isMutable,
          elements,
          rest,
          this.annotations,
          this.checks,
          void 0,
          this.context,
          this.encodingChecks,
        );
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  getExpected() {
    return "array";
  }
};
function stepArray(s, item, exit3, i) {
  if (exit3._tag === "Failure") {
    return wrapPropertyKeyIssue(s, s.ast, i, exit3);
  }
  const value = isSameExit(exit3) ? item : exit3[args];
  if (value !== missing) {
    s.output[i] = value;
  } else {
    const p = s.getParser(s.tailThreshold, i);
    if (isOptional(p.ast)) return;
    return addIssue(
      s,
      s.ast,
      new Pointer([i], new MissingKey(p.ast.context?.annotations)),
    );
  }
}
var parseArrayOptions = {
  onItem(s, item, i) {
    const value = i < s.len ? item : missing;
    return s.getParser(s.tailThreshold, i).parser(value, s.options);
  },
  step: stepArray,
};
var parseArray = /* @__PURE__ */ iterateEager()(parseArrayOptions);
var parseArrayConcurrent =
  /* @__PURE__ */ iterateConcurrent()(parseArrayOptions);
var wrapPropertyKeyIssue = (s, ast, key2, exit3) => {
  if (exit3.cause.reasons.length === 0) {
    return exit3;
  }
  const issue = getSchemaIssue(exit3.cause);
  if (issue === void 0) {
    return failCause2(
      map3(
        exit3.cause,
        (issue2) =>
          new Composite(ast, [new Pointer([key2], issue2)], s.input, s.options),
      ),
    );
  }
  return addIssue(s, ast, new Pointer([key2], issue));
};
var addIssue = (s, ast, issue) => {
  if (s.options.errors !== "all") {
    return fail4(new Composite(ast, [issue], s.input, s.options));
  }
  if (s.issues) s.issues.push(issue);
  else s.issues = [issue];
};
var FINITE_PATTERN = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[Ee][+-]?\\d+)?";
function getIndexSignatureKeys(
  input,
  parameter,
  options = defaultParseOptions,
) {
  let stringKeys;
  let symbolKeys;
  function go(parameter2) {
    switch (parameter2._tag) {
      case "String":
      case "TemplateLiteral":
        return (stringKeys ??= Object.keys(input)).filter(
          (k) => parameter2.matchPart(k, options) !== void 0,
        );
      case "Number":
        return (stringKeys ??= Object.keys(input)).filter(
          (k) => parameter2.matchKey(k, options) !== void 0,
        );
      case "Symbol":
        return (symbolKeys ??= Object.getOwnPropertySymbols(input)).filter(
          (k) =>
            Object.prototype.propertyIsEnumerable.call(input, k) &&
            parameter2.matchKey(k, options) !== void 0,
        );
      case "Union":
        return [...new Set(parameter2.types.flatMap(go))];
      default:
        return [];
    }
  }
  return go(parameterFromPropertyKey(toEncoded(parameter)));
}
var PropertySignature = class {
  name;
  type;
  constructor(name, type) {
    this.name = name;
    this.type = type;
  }
};
function isIndexSignatureParameterSide(ast) {
  switch (ast._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return true;
    case "Union":
      return ast.types.every(isIndexSignatureParameterSide);
    default:
      return false;
  }
}
function isIndexSignatureParameterEncodedSide(ast) {
  const encoded2 = getLastEncoding(ast);
  switch (encoded2._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return true;
    case "Union":
      return encoded2.types.every(isIndexSignatureParameterEncodedSide);
    default:
      return false;
  }
}
function isIndexSignatureParameter(ast) {
  return (
    isIndexSignatureParameterSide(ast) &&
    isIndexSignatureParameterEncodedSide(ast)
  );
}
var IndexSignature = class {
  parameter;
  type;
  constructor(parameter, type) {
    if (!isIndexSignatureParameter(parameter)) {
      throw new Error(`Invalid index signature parameter ${parameter._tag}`);
    }
    this.parameter = parameter;
    this.type = type;
    if (
      isOptional(type) ||
      (type.encoding !== void 0 && isOptional(toEncoded(type)))
    ) {
      throw new Error(
        "Cannot use `Schema.optionalKey` or `Schema.optional` with index signatures. Index signatures already allow keys to be absent; use `Schema.UndefinedOr` to allow `undefined` values.",
      );
    }
  }
};
var Objects = class extends ASTNodeImpl {
  _tag = "Objects";
  propertySignatures;
  indexSignatures;
  encodingChecks;
  constructor(
    propertySignatures,
    indexSignatures,
    annotations,
    checks,
    encoding,
    context2,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context2);
    this.propertySignatures = propertySignatures;
    this.indexSignatures = indexSignatures;
    this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile2, compileField2 = compile2) {
    const ast = this;
    const hasProperties = ast.propertySignatures.length;
    const indexCount = ast.indexSignatures.length;
    if (!hasProperties && !indexCount) {
      return fromRefinement(ast, isNotNullish);
    }
    let properties;
    let indexes;
    const compileMembers = () => {
      if (!properties) {
        properties = ast.propertySignatures.map((ps) => ({
          parser: compileField2(ps.type),
          name: ps.name,
          type: ps.type,
          ownOnly: requiresOwnProperty(ps.name),
        }));
        indexes = indexCount
          ? ast.indexSignatures.map((is3) => ({
              is: is3,
              parserKey: compile2(parameterFromPropertyKey(is3.parameter)),
              parserValue: compileField2(is3.type),
            }))
          : void 0;
      }
      return properties;
    };
    const makeFallback = () => {
      const expectedKeys = new Set(
        ast.propertySignatures.map((ps) =>
          typeof ps.name === "number" ? globalThis.String(ps.name) : ps.name,
        ),
      );
      const finishIndex = (s, key2, k2, inputValue, exitValue) => {
        if (exitValue._tag === "Failure") {
          return wrapPropertyKeyIssue(s, ast, key2, exitValue) ?? void_2;
        }
        const value = isSameExit(exitValue) ? inputValue : exitValue[args];
        if (k2 !== missing && value !== missing) {
          if (
            hasProperties &&
            (expectedKeys.has(key2) ||
              expectedKeys.has(
                typeof k2 === "number" ? globalThis.String(k2) : k2,
              ))
          )
            return void_2;
          assignProperty(s.out, k2, value);
        }
        return void_2;
      };
      const parseIndex = (s, key2, index2, exitKey) => {
        if (!exitKey) {
          const eff = index2.parserKey(key2, s.options);
          if (!effectIsExit(eff)) {
            return flatMap2(exit2(eff), (exit3) =>
              parseIndex(s, key2, index2, exit3),
            );
          }
          exitKey = eff;
        }
        if (exitKey._tag === "Failure") {
          return wrapPropertyKeyIssue(s, ast, key2, exitKey) ?? void_2;
        }
        const k2 = isSameExit(exitKey) ? key2 : exitKey[args];
        const inputValue = s.input[key2];
        const result2 = index2.parserValue(inputValue, s.options);
        return effectIsExit(result2)
          ? finishIndex(s, key2, k2, inputValue, result2)
          : flatMap2(exit2(result2), (exit3) =>
              finishIndex(s, key2, k2, inputValue, exit3),
            );
      };
      const parseStringIndex = (s, key2, index2) => {
        const inputValue = s.input[key2];
        const result2 = index2.parserValue(inputValue, s.options);
        return effectIsExit(result2)
          ? finishIndex(s, key2, key2, inputValue, result2)
          : flatMap2(exit2(result2), (exit3) =>
              finishIndex(s, key2, key2, inputValue, exit3),
            );
      };
      const parseIndexes = indexCount
        ? iterateConcurrent()({
            onItem: (s, [key2, index2]) =>
              index2.is.parameter === string2
                ? parseStringIndex(s, key2, index2)
                : parseIndex(s, key2, index2),
            step: (_s, _item, exit3) =>
              exit3._tag === "Failure" ? exit3 : void 0,
          })
        : void 0;
      return fnUntracedEager2(function* (input, options) {
        if (input === missing) {
          return missing;
        }
        if (!(
          typeof input === "object" &&
          input !== null &&
          !Array.isArray(input)
        )) {
          return yield* fail5(new InvalidType(ast, input, options));
        }
        compileMembers();
        const record2 = input;
        const out = {};
        const state2 = {
          ast,
          input: record2,
          out,
          issues: void 0,
          options,
        };
        const onExcessPropertyError = options.onExcessProperty === "error";
        const concurrency =
          options.concurrency === void 0
            ? 1
            : resolveConcurrency(options.concurrency);
        const indexKeys =
          indexCount && onExcessPropertyError
            ? ast.indexSignatures.map((index2) =>
                getIndexSignatureKeys(record2, index2.parameter, options),
              )
            : void 0;
        if (onExcessPropertyError) {
          const coveredKeys = indexKeys ? new Set(expectedKeys) : expectedKeys;
          if (indexKeys) {
            for (const keys of indexKeys) {
              for (const key2 of keys) coveredKeys.add(key2);
            }
          }
          const inputKeys = ownEnumerableKeys(record2);
          for (let i = 0; i < inputKeys.length; i++) {
            const key2 = inputKeys[i];
            if (!coveredKeys.has(key2)) {
              const unexpected = new UnexpectedKey(ast, record2[key2], options);
              const failure = addIssue(
                state2,
                ast,
                new Pointer([key2], unexpected),
              );
              if (failure) return yield* failure;
            }
          }
        }
        if (hasProperties) {
          const eff =
            concurrency === 1
              ? parseProperties(state2, properties)
              : parsePropertiesConcurrent(state2, properties, {
                  concurrency,
                });
          if (eff) yield* eff;
        }
        if (indexCount && concurrency === 1) {
          for (let i = 0; i < indexCount; i++) {
            const index2 = indexes[i];
            const parse =
              index2.is.parameter === string2 ? parseStringIndex : parseIndex;
            const keys =
              indexKeys?.[i] ??
              (index2.is.parameter === string2
                ? Object.keys(record2)
                : getIndexSignatureKeys(record2, index2.is.parameter, options));
            for (let j = 0; j < keys.length; j++) {
              const eff = parse(state2, keys[j], index2);
              if (!effectIsExit(eff)) yield* eff;
              else if (eff._tag === "Failure") return yield* eff;
            }
          }
        } else if (parseIndexes) {
          const keyPairs = empty2();
          for (let i = 0; i < indexCount; i++) {
            const index2 = indexes[i];
            const keys =
              indexKeys?.[i] ??
              (index2.is.parameter === string2
                ? Object.keys(record2)
                : getIndexSignatureKeys(record2, index2.is.parameter, options));
            for (let j = 0; j < keys.length; j++) {
              keyPairs.push([keys[j], index2]);
            }
          }
          const eff = parseIndexes(state2, keyPairs, {
            concurrency,
          });
          if (eff) yield* eff;
        }
        if (state2.issues) {
          return yield* fail5(
            new Composite(ast, state2.issues, input, options),
          );
        }
        return out;
      });
    };
    if (indexCount) return makeFallback();
    let fallback2;
    const resume = (snapshot2, index2, pending2) => {
      const property = properties[index2];
      return flatMap2(exit2(pending2), (exit3) => {
        const state2 = {
          ...snapshot2,
          out: {
            ...snapshot2.out,
          },
        };
        const terminal = stepProperty(state2, property, exit3);
        if (terminal) return terminal;
        const done3 = () => succeed6(state2.out);
        const eff = parseProperties(state2, properties.slice(index2 + 1));
        return eff ? flatMapEager2(eff, done3) : done3();
      });
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      if (
        options.errors === "all" ||
        options.onExcessProperty !== void 0 ||
        (options.concurrency !== void 0 &&
          resolveConcurrency(options.concurrency) !== 1)
      ) {
        return (fallback2 ??= makeFallback())(input, options);
      }
      if (!(
        typeof input === "object" &&
        input !== null &&
        !Array.isArray(input)
      )) {
        return fail5(new InvalidType(ast, input, options));
      }
      const props = compileMembers();
      const record2 = input;
      const out = {};
      const state2 = {
        ast,
        input: record2,
        out,
        issues: void 0,
        options,
      };
      try {
        for (let index2 = 0; index2 < props.length; index2++) {
          const property = props[index2];
          const name = property.name;
          const hasKey = property.ownOnly
            ? Object.hasOwn(record2, name)
            : name in record2;
          const value = hasKey ? record2[name] : missing;
          const exit3 = property.parser(value, options);
          if (!effectIsExit(exit3)) {
            return resume(state2, index2, exit3);
          }
          if (isSameExit(exit3)) {
            if (hasKey) assignProperty(out, name, value);
            continue;
          }
          const terminal = stepProperty(state2, property, exit3);
          if (terminal) return terminal;
        }
      } catch (error) {
        return die3(error);
      }
      return succeed6(out);
    };
  }
  /** @internal */
  recur(recur, recurParameter = recur) {
    const props = mapOrSame(this.propertySignatures, (ps) => {
      const t = recur(ps.type);
      return t === ps.type ? ps : new PropertySignature(ps.name, t);
    });
    const indexes = mapOrSame(this.indexSignatures, (is3) => {
      const p = recurParameter(is3.parameter);
      const t = recur(is3.type);
      return p === is3.parameter && t === is3.type
        ? is3
        : new IndexSignature(p, t);
    });
    return props === this.propertySignatures && indexes === this.indexSignatures
      ? this
      : copy(this, {
          propertySignatures: props,
          indexSignatures: indexes,
          encoding: void 0,
        });
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  getExpected() {
    if (
      this.propertySignatures.length === 0 &&
      this.indexSignatures.length === 0
    )
      return "object | array";
    return "object";
  }
};
function stepProperty(s, p, exit3) {
  if (exit3._tag === "Failure") {
    return wrapPropertyKeyIssue(s, s.ast, p.name, exit3);
  }
  if (isSameExit(exit3)) return;
  const value = exit3[args];
  if (value !== missing) {
    assignProperty(s.out, p.name, value);
    return;
  }
  delete s.out[p.name];
  if (!isOptional(p.type)) {
    return addIssue(
      s,
      s.ast,
      new Pointer([p.name], new MissingKey(p.type.context?.annotations)),
    );
  }
}
var parsePropertiesOptions = {
  onItem(s, p) {
    if (!(p.ownOnly ? Object.hasOwn(s.input, p.name) : p.name in s.input)) {
      return p.parser(missing, s.options);
    }
    const value = s.input[p.name];
    assignProperty(s.out, p.name, value);
    return p.parser(value, s.options);
  },
  step: stepProperty,
};
var parseProperties = /* @__PURE__ */ iterateEager()(parsePropertiesOptions);
var parsePropertiesConcurrent = /* @__PURE__ */ iterateConcurrent()(
  parsePropertiesOptions,
);
function combineChecks(a, b) {
  if (!a) return b;
  if (!b) return a;
  return [...a, ...b];
}
function struct(fields, checks, annotations) {
  return new Objects(
    ownEnumerableKeys(fields).map((key2) => {
      return new PropertySignature(key2, fields[key2].ast);
    }),
    [],
    annotations,
    checks,
  );
}
function getAST(self2) {
  return self2.ast;
}
function tuple(elements, checks = void 0) {
  return new Arrays(
    false,
    elements.map((e) => e.ast),
    [],
    void 0,
    checks,
  );
}
function union(members, options, checks) {
  return new Union(members.map(getAST), options, void 0, checks);
}
var toCandidate = /* @__PURE__ */ memoizeIdempotent((ast) => {
  while (true) {
    if (isSuspend(ast)) return unknown;
    const encoding = ast.encoding;
    if (!encoding) {
      return ast.recur?.(toCandidate, identity) ?? ast;
    }
    if (
      encoding.some(
        (link3) =>
          link3.transformation._tag === "Middleware" &&
          link3.transformation.decode !== identity,
      )
    )
      return unknown;
    ast = encoding[encoding.length - 1].to;
  }
});
function getCandidateTypes(ast) {
  switch (ast._tag) {
    case "Null":
      return ["null"];
    case "Undefined":
      return ["undefined"];
    case "String":
    case "TemplateLiteral":
      return ["string"];
    case "Number":
      return ["number"];
    case "Boolean":
      return ["boolean"];
    case "Symbol":
    case "UniqueSymbol":
      return ["symbol"];
    case "BigInt":
      return ["bigint"];
    case "Arrays":
      return ["array"];
    case "ObjectKeyword":
      return ["object", "array", "function"];
    case "Objects":
      return ast.propertySignatures.length || ast.indexSignatures.length
        ? ["object"]
        : [
            "string",
            "number",
            "boolean",
            "symbol",
            "bigint",
            "object",
            "array",
            "function",
          ];
    case "Enum":
      return Array.from(new Set(ast.enums.map(([, v]) => typeof v)));
    case "Literal":
      return [typeof ast.literal];
    case "Union":
      return Array.from(new Set(ast.types.flatMap(getCandidateTypes)));
    default:
      return [
        "null",
        "undefined",
        "string",
        "number",
        "boolean",
        "symbol",
        "bigint",
        "object",
        "array",
        "function",
      ];
  }
}
function collectSentinels(ast) {
  switch (ast._tag) {
    default:
      return [];
    case "Declaration": {
      const s = ast.annotations?.[SENTINELS_ANNOTATION_KEY];
      return Array.isArray(s) ? s : [];
    }
    case "Objects":
      return ast.propertySignatures.flatMap((ps) => {
        const type = ps.type;
        if (!isOptional(type)) {
          if (isLiteral(type)) {
            return [
              {
                key: ps.name,
                literal: type.literal,
              },
            ];
          }
          if (isUniqueSymbol(type)) {
            return [
              {
                key: ps.name,
                literal: type.symbol,
              },
            ];
          }
        }
        return [];
      });
    case "Arrays":
      return ast.elements.flatMap((e, i) => {
        if (!isOptional(e)) {
          if (isLiteral(e)) {
            return [
              {
                key: i,
                literal: e.literal,
              },
            ];
          }
          if (isUniqueSymbol(e)) {
            return [
              {
                key: i,
                literal: e.symbol,
              },
            ];
          }
        }
        return [];
      });
    case "Union": {
      if (ast.types.length === 0) return [];
      const members = ast.types.map((type) =>
        collectSentinels(toCandidate(type)),
      );
      return members[0].filter((s) =>
        members.every((sentinels) =>
          sentinels.some((o) => o.key === s.key && o.literal === s.literal),
        ),
      );
    }
    case "Suspend":
      return collectSentinels(ast.thunk());
  }
}
var candidateIndexCache = /* @__PURE__ */ new WeakMap();
var emptyCandidates = /* @__PURE__ */ Object.freeze([]);
var getRuntimeType = (input) =>
  input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
var objectPrototypeKeys = /* @__PURE__ */ new Set(
  Reflect.ownKeys(Object.prototype),
).add("__proto__");
var requiresOwnProperty = (key2) =>
  objectPrototypeKeys.has(
    typeof key2 === "number" ? globalThis.String(key2) : key2,
  );
var hasPropertySignature = (input, key2) =>
  Object.hasOwn(input, key2) || (key2 in input && !requiresOwnProperty(key2));
function getCandidateIndex(types2) {
  let index2 = candidateIndexCache.get(types2);
  if (index2) return index2;
  let bySentinel;
  let sentinelCandidateCount = 0;
  let otherwise;
  let literalCandidates;
  let onlyLiterals = true;
  const literalOf = [];
  for (let i = 0; i < types2.length; i++) {
    const a = types2[i];
    const encoded2 = toCandidate(a);
    if (isNever2(encoded2)) continue;
    if (isLiteral(encoded2) || isUniqueSymbol(encoded2)) {
      literalCandidates ??= /* @__PURE__ */ new Map();
      const literal = isLiteral(encoded2) ? encoded2.literal : encoded2.symbol;
      literalOf[i] = literal;
      let arr = literalCandidates.get(literal);
      if (!arr) literalCandidates.set(literal, (arr = []));
      arr.push(i);
    } else {
      onlyLiterals = false;
    }
    const sentinels = collectSentinels(encoded2);
    if (sentinels.length) {
      bySentinel ??= /* @__PURE__ */ new Map();
      sentinelCandidateCount++;
      for (const { key: key2, literal } of sentinels) {
        let entry = bySentinel.get(key2);
        if (!entry)
          bySentinel.set(
            key2,
            (entry = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Set()]),
          );
        entry[1].add(i);
        let indexes = entry[0].get(literal);
        if (!indexes)
          entry[0].set(literal, (indexes = /* @__PURE__ */ new Set()));
        indexes.add(i);
      }
    } else {
      otherwise ??= {};
      const candidateTypes = getCandidateTypes(encoded2);
      for (const t of candidateTypes) (otherwise[t] ??= []).push(i);
    }
  }
  const fallbacks = {};
  const getFallback = (type) =>
    (fallbacks[type] ??= Object.freeze(otherwise?.[type] ?? emptyCandidates));
  if (onlyLiterals && literalCandidates) {
    literalCandidates.forEach(Object.freeze);
    index2 = (input) => literalCandidates.get(input) ?? emptyCandidates;
  } else if (bySentinel?.size === 1 && !otherwise) {
    const [key2, [byValue]] = bySentinel.entries().next().value;
    const candidates = /* @__PURE__ */ new Map();
    for (const [literal, indexes] of byValue) {
      candidates.set(literal, Object.freeze(Array.from(indexes)));
    }
    const all2 = Object.freeze(types2.map((_, i) => i));
    index2 = (input, isConstructor) => {
      if (isObjectKeyword(input)) {
        const value = hasPropertySignature(input, key2) ? input[key2] : void 0;
        if (value !== void 0) return candidates.get(value) ?? emptyCandidates;
        if (isConstructor) return all2;
      }
      return emptyCandidates;
    };
  } else if (bySentinel) {
    let commonSentinel;
    for (const entry of bySentinel) {
      if (
        (!commonSentinel || entry[1][0].size > commonSentinel[1][0].size) &&
        entry[1][1].size === sentinelCandidateCount
      ) {
        commonSentinel = entry;
      }
    }
    index2 = (input, isConstructor) => {
      const runtimeType = getRuntimeType(input);
      if (!isObjectKeyword(input)) return getFallback(runtimeType);
      const selected = new Set(otherwise?.[runtimeType]);
      let directKey;
      if (commonSentinel) {
        const [key2, [byValue]] = commonSentinel;
        const hasKey = hasPropertySignature(input, key2);
        const value = hasKey ? input[key2] : void 0;
        if (hasKey && (!isConstructor || value !== void 0)) {
          const match5 = byValue.get(value);
          if (!match5) return getFallback(runtimeType);
          for (const i of match5) selected.add(i);
          directKey = key2;
        }
      }
      if (directKey === void 0) {
        for (const [key2, [byValue, all2]] of bySentinel) {
          const hasKey = hasPropertySignature(input, key2);
          const value = hasKey ? input[key2] : void 0;
          if (hasKey && (!isConstructor || value !== void 0)) {
            const match5 = byValue.get(value);
            if (match5) {
              for (const i of match5) selected.add(i);
            }
          } else if (isConstructor) {
            for (const i of all2) selected.add(i);
          }
        }
      }
      for (const [key2, [byValue, all2]] of bySentinel) {
        if (key2 === directKey) continue;
        const hasKey = hasPropertySignature(input, key2);
        const value = hasKey ? input[key2] : void 0;
        if (hasKey && (!isConstructor || value !== void 0)) {
          const match5 = byValue.get(value);
          for (const i of selected) {
            if (all2.has(i) && !match5?.has(i)) selected.delete(i);
          }
        }
      }
      return Array.from(selected).sort((a, b) => a - b);
    };
  } else {
    index2 = (input) => {
      const fallback2 = getFallback(getRuntimeType(input));
      return literalCandidates
        ? fallback2.filter(
            (i) => literalOf[i] === void 0 || literalOf[i] === input,
          )
        : fallback2;
    };
  }
  candidateIndexCache.set(types2, index2);
  return index2;
}
var Union = class extends ASTNodeImpl {
  _tag = "Union";
  types;
  options;
  encodingChecks;
  constructor(
    types2,
    options,
    annotations,
    checks,
    encoding,
    context2,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context2);
    this.types = types2;
    this.options = options;
    this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile2, compileField2) {
    const ast = this;
    const isConstructor = compileField2 !== void 0;
    const parsers = [];
    const parser = (i) => (parsers[i] ??= compile2(ast.types[i]));
    let index2;
    return (input, options) => {
      if (input === missing) {
        return missingExit;
      }
      const candidates = (index2 ??= getCandidateIndex(ast.types))(
        input,
        isConstructor,
      );
      if (candidates.length === 0) {
        return fail5(new AnyOf(ast, [], input, options));
      }
      if (candidates.length === 1) {
        const result2 = parser(candidates[0])(input, options);
        if (result2._tag === "Success") return result2;
        return effectIsExit(result2)
          ? failSingleUnionCandidate(ast, result2.cause, input, options)
          : catchSingleUnionCandidate(ast, result2, input, options);
      }
      return parseUnionCandidates(ast, parser, candidates, input, options);
    };
  }
  /** @internal */
  recur(recur) {
    const types2 = mapOrSame(this.types, recur);
    return types2 === this.types
      ? this
      : copy(this, {
          types: types2,
          encoding: void 0,
        });
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  matchPart(s, options) {
    for (const type of this.types) {
      const out = type.matchPart(s, options);
      if (out !== void 0) return out;
    }
    return void 0;
  }
  /** @internal */
  getExpected(getExpected2) {
    const expected = this.annotations?.expected;
    if (typeof expected === "string") return expected;
    if (this.types.length === 0) return "never";
    const types2 = this.types.map((type) => {
      const encoded2 = toEncoded(type);
      switch (encoded2._tag) {
        case "Arrays": {
          const literals = encoded2.elements.filter(isLiteral);
          if (literals.length > 0) {
            return `${formatIsMutable(encoded2.isMutable)}[ ${literals.map((e) => getExpected2(e) + formatIsOptional(e.context?.isOptional)).join(", ")}, ... ]`;
          }
          break;
        }
        case "Objects": {
          const literals = encoded2.propertySignatures.filter((ps) =>
            isLiteral(ps.type),
          );
          if (literals.length > 0) {
            return `{ ${literals.map((ps) => `${formatIsMutable(ps.type.context?.isMutable)}${formatPropertyKey(ps.name)}${formatIsOptional(ps.type.context?.isOptional)}: ${getExpected2(ps.type)}`).join(", ")}, ... }`;
          }
          break;
        }
      }
      return getExpected2(encoded2);
    });
    return Array.from(new Set(types2)).join(" | ");
  }
};
function failSingleUnionCandidate(ast, cause, input, options) {
  const issue = getSchemaIssue(cause);
  if (!issue) return failCause2(cause);
  return fail4(new AnyOf(ast, [issue], input, options));
}
function catchSingleUnionCandidate(ast, result2, input, options) {
  return catchCause2(result2, (cause) =>
    failSingleUnionCandidate(ast, cause, input, options),
  );
}
function parseUnionCandidates(ast, parser, candidates, input, options) {
  const state2 = {
    ast,
    parser,
    input,
    out: void 0,
    successes: ast.options?.mode === "oneOf" ? [] : void 0,
    issues: void 0,
    options,
  };
  const eff = parseUnion(state2, candidates);
  if (!eff) {
    if (state2.out) return state2.out;
    return fail5(new AnyOf(ast, state2.issues ?? [], input, options));
  }
  if (effectIsExit(eff)) return resumeUnion(eff, state2);
  let first = true;
  return suspend2(() => {
    if (!first)
      return parseUnionCandidates(ast, parser, candidates, input, options);
    first = false;
    return resumeUnion(eff, state2);
  });
}
function resumeUnion(eff, state2) {
  return flatMapEager2(eff, (_) => {
    if (state2.out)
      return isSameExit(state2.out) ? succeed5(state2.input) : state2.out;
    return fail5(
      new AnyOf(state2.ast, state2.issues ?? [], state2.input, state2.options),
    );
  });
}
var parseUnion = /* @__PURE__ */ iterateEager()({
  onItem(s, i) {
    return s.parser(i)(s.input, s.options);
  },
  step(s, i, exit3) {
    if (exit3._tag === "Failure") {
      const issue = getSchemaIssue(exit3.cause);
      if (issue === void 0) {
        return exit3;
      }
      if (s.issues) s.issues.push(issue);
      else s.issues = [issue];
    } else {
      if (s.out && s.successes) {
        s.successes.push(s.ast.types[i]);
        return fail4(new OneOf(s.ast, s.successes, s.input, s.options));
      }
      s.out = exit3;
      if (s.successes) {
        s.successes.push(s.ast.types[i]);
      } else {
        return void_2;
      }
    }
  },
});
var nonFiniteLiterals = /* @__PURE__ */ new Union([
  /* @__PURE__ */ new Literal("Infinity"),
  /* @__PURE__ */ new Literal("-Infinity"),
  /* @__PURE__ */ new Literal("NaN"),
]);
function formatIsMutable(isMutable2) {
  return isMutable2 ? "" : "readonly ";
}
function formatIsOptional(isOptional2) {
  return isOptional2 ? "?" : "";
}
function memoizeThunk(thunk) {
  let ast;
  return () => (ast ??= thunk());
}
var Filter2 = class extends Class {
  _tag = "Filter";
  run;
  annotations;
  /**
   * Whether the parsing process should be aborted after this check has failed.
   */
  aborted;
  constructor(run4, annotations = void 0, aborted2 = false) {
    super();
    this.run = run4;
    this.annotations = annotations;
    this.aborted = aborted2;
  }
  annotate(annotations) {
    return new Filter2(
      this.run,
      {
        ...this.annotations,
        ...annotations,
      },
      this.aborted,
    );
  }
  abort() {
    return new Filter2(this.run, this.annotations, true);
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
};
var FilterGroup = class extends Class {
  _tag = "FilterGroup";
  checks;
  annotations;
  constructor(checks, annotations = void 0) {
    super();
    this.checks = checks;
    this.annotations = annotations;
  }
  annotate(annotations) {
    return new FilterGroup(this.checks, {
      ...this.annotations,
      ...annotations,
    });
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
};
function makeFilter(filter2, annotations, aborted2 = false) {
  return new Filter2(
    (input, ast, options) =>
      normalizeFilterOutput(ast, filter2(input, ast, options), input, options),
    annotations,
    aborted2,
  );
}
function isFinite(annotations) {
  return makeFilter((n) => globalThis.Number.isFinite(n), {
    expected: "a finite number",
    representation: {
      id: "effect/schema/isFinite",
      payload: null,
    },
    toJsonSchema: () => ({
      type: "number",
    }),
    arbitraryConstraint: {
      number: "finite",
    },
    ...annotations,
  });
}
var finite = /* @__PURE__ */ appendChecks(number2, [
  /* @__PURE__ */ isFinite(),
]);
var numberToJson = /* @__PURE__ */ new Link(
  /* @__PURE__ */ new Union([finite, nonFiniteLiterals]),
  /* @__PURE__ */ new Transformation(
    /* @__PURE__ */ Number3(),
    /* @__PURE__ */ transform((n) =>
      globalThis.Number.isFinite(n) ? n : globalThis.String(n),
    ),
  ),
);
function isPattern(regExp, annotations) {
  const copy2 = new globalThis.RegExp(regExp);
  const payload = {
    source: copy2.source,
    flags: copy2.flags,
  };
  return makeFilter(
    (s) => {
      copy2.lastIndex = 0;
      return copy2.test(s);
    },
    {
      expected: `a string matching the RegExp ${payload.source}`,
      representation: {
        id: "effect/schema/isPattern",
        payload,
      },
      // Keep the filter exportable so its JSON Schema annotations are preserved
      // when the RegExp constraint itself is omitted.
      toJsonSchema: () => [{}, true],
      arbitraryConstraint: {
        patterns: [payload],
      },
      ...annotations,
    },
  );
}
var bodyOwners = /* @__PURE__ */ new WeakMap();
function copy(ast, changes) {
  return Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, changes);
}
function copyBody(ast, changes) {
  const out = copy(ast, changes);
  bodyOwners.set(out, getContextOwner(ast));
  return out;
}
function getContextOwner(ast) {
  const existing = bodyOwners.get(ast);
  if (existing !== void 0) return existing;
  if (ast.encoding === void 0) return ast;
  const owner = copy(ast, {
    encoding: void 0,
  });
  bodyOwners.set(ast, owner);
  return owner;
}
function replaceEncoding(ast, encoding) {
  return ast.encoding === encoding
    ? ast
    : copyBody(ast, {
        encoding,
      });
}
function replaceContext(ast, context2) {
  if (ast.context === context2) {
    return ast;
  }
  const owner = getContextOwner(ast);
  if (owner.context === context2 && owner.encoding === ast.encoding) {
    return owner;
  }
  return copyBody(ast, {
    context: context2,
  });
}
function getLastEncoding(ast) {
  return ast.encoding
    ? getLastEncoding(ast.encoding[ast.encoding.length - 1].to)
    : ast;
}
function annotate(ast, annotations) {
  if (ast.checks) {
    return replaceChecks(
      ast,
      mapLast(ast.checks, (check) => check.annotate(annotations)),
    );
  }
  return copy(ast, {
    annotations: {
      ...ast.annotations,
      ...annotations,
    },
  });
}
function replaceChecks(ast, checks) {
  if (ast._tag === "Suspend" && checks) {
    throw new Error("Cannot add checks to Suspend");
  }
  if (ast.checks === checks) {
    return ast;
  }
  return copy(ast, {
    checks,
  });
}
function appendChecks(ast, checks) {
  return replaceChecks(ast, combineChecks(ast.checks, checks));
}
function mapLink(link3, f) {
  const to = f(link3.to);
  return to === link3.to ? link3 : new Link(to, link3.transformation);
}
function mapLast(items, f) {
  const last = items[items.length - 1];
  const out = f(last);
  if (last === out) return items;
  const copy2 = [...items];
  copy2[copy2.length - 1] = out;
  return copy2;
}
function updateLastLink(encoding, f) {
  return mapLast(encoding, (link3) => mapLink(link3, f));
}
function applyToLastLink(f) {
  return (ast) =>
    ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, f)) : ast;
}
function applyToSelfOrLastLinkEncodingIdempotent(f, options) {
  function out(ast) {
    if (ast.encoding) {
      const last = ast.encoding[ast.encoding.length - 1];
      return options?.stopAt?.(last)
        ? ast
        : replaceEncoding(ast, updateLastLink(ast.encoding, out));
    }
    return f(ast);
  }
  return memoizeIdempotent(out);
}
function appendTransformation(from, transformation, to) {
  const link3 = new Link(from, transformation);
  return replaceEncoding(to, to.encoding ? [...to.encoding, link3] : [link3]);
}
function mapOrSame(as2, f) {
  let out;
  for (let i = 0; i < as2.length; i++) {
    const a = as2[i];
    const fa = f(a);
    if (out) {
      out[i] = fa;
    } else if (fa !== a) {
      out = new Array(as2.length);
      for (let j = 0; j < i; j++) {
        out[j] = as2[j];
      }
      out[i] = fa;
    }
  }
  return out ?? as2;
}
function updateContext2(
  ast,
  optional3 = isOptional(ast),
  mutable2 = isMutable(ast),
  constructorDefault = ast.context?.constructorDefault,
  annotations = ast.context?.annotations,
) {
  return replaceContext(
    ast,
    new Context(optional3, mutable2, constructorDefault, annotations),
  );
}
function setContextFlag(key2) {
  const optional3 = key2 === "isOptional" ? true : void 0;
  const mutable2 = key2 === "isMutable" ? true : void 0;
  const set2 = memoizeIdempotent((ast) =>
    last(ast.context?.[key2] ? ast : updateContext2(ast, optional3, mutable2)),
  );
  const last = applyToLastLink(set2);
  return set2;
}
function annotateKey(ast, annotations) {
  return updateContext2(
    ast,
    void 0,
    void 0,
    void 0,
    ast.context
      ? {
          ...ast.context.annotations,
          ...annotations,
        }
      : annotations,
  );
}
var optionalKey = /* @__PURE__ */ setContextFlag("isOptional");
var optional = /* @__PURE__ */ memoize((ast) =>
  optionalKey(new Union([ast, undefined_2])),
);
function decodeTo(from, to, transformation) {
  return appendTransformation(from, transformation, to);
}
function parseParameter(ast) {
  const literals = [];
  const parameters = [];
  function addLiteral(literal) {
    if (!literals.includes(literal)) {
      literals.push(literal);
    }
  }
  function go(ast2) {
    switch (ast2._tag) {
      case "Literal":
        if (isPropertyKey(ast2.literal)) {
          addLiteral(ast2.literal);
        }
        return;
      case "UniqueSymbol":
        addLiteral(ast2.symbol);
        return;
      case "Enum":
        for (const [, value] of ast2.enums) {
          addLiteral(value);
        }
        return;
      case "Never":
        return;
      case "Union":
        for (let i = 0; i < ast2.types.length; i++) {
          go(ast2.types[i]);
        }
        return;
      default:
        parameters.push(ast2);
    }
  }
  go(ast);
  return {
    literals,
    parameters,
  };
}
function record(key2, value) {
  const { literals, parameters: indexSignatures } = parseParameter(key2);
  return new Objects(
    literals.map((literal) => new PropertySignature(literal, value)),
    indexSignatures.map((parameter) => new IndexSignature(parameter, value)),
  );
}
function isOptional(ast) {
  return ast.context?.isOptional ?? false;
}
function isMutable(ast) {
  return ast.context?.isMutable ?? false;
}
function isStructuralCheck(check) {
  return (
    check.annotations?.[STRUCTURAL_ANNOTATION_KEY] === true ||
    (check._tag === "FilterGroup" && check.checks.every(isStructuralCheck))
  );
}
function extractStructuralChecks(checks) {
  function extract(check) {
    if (isStructuralCheck(check)) return [check];
    return check._tag === "FilterGroup" ? check.checks.flatMap(extract) : [];
  }
  const out = checks.flatMap(extract);
  return isArrayNonEmpty2(out) ? out : void 0;
}
function everyNode(root4, predicate, proven) {
  const nodes = /* @__PURE__ */ new Set([root4]);
  for (const ast of nodes) {
    if (proven?.has(ast)) continue;
    if (!predicate(ast)) return false;
    if (!isSuspend(ast) && "recur" in ast) ast.recur(visit);
  }
  if (proven) {
    for (const ast of nodes) {
      proven.add(ast);
    }
  }
  return true;
  function visit(child2) {
    nodes.add(child2);
    return child2;
  }
}
var preservesShape = /* @__PURE__ */ new WeakSet();
function projectChecks(ast, checks) {
  const structural =
    isArrays(ast) ||
    isObjects(ast) ||
    (isDeclaration(ast) && ast.typeParameters.length > 0);
  if (
    (structural && checks.every(isStructuralCheck)) ||
    everyNode(ast, (node) => !node.encoding && !isSuspend(node), preservesShape)
  ) {
    return checks;
  }
  if (structural) return extractStructuralChecks(checks);
}
function hasDirectionalParser(ast) {
  return (
    isDeclaration(ast) &&
    ast.encodingRun !== void 0 &&
    ast.encodingRun !== ast.run
  );
}
function canReuse(root4, edge) {
  function same(ast) {
    if (isSuspend(ast)) return ast.thunk === edge;
    return (
      !hasDirectionalParser(ast) &&
      !(
        "encodingChecks" in ast &&
        ast.checks &&
        projectChecks(ast, ast.checks) !== ast.checks
      )
    );
  }
  return everyNode(root4, same);
}
var types = /* @__PURE__ */ new WeakMap();
var reversed = /* @__PURE__ */ new WeakMap();
var encoded = /* @__PURE__ */ new WeakSet();
var reprojected = /* @__PURE__ */ new WeakSet();
var flippedFrom = /* @__PURE__ */ new WeakMap();
var flippedThunks = /* @__PURE__ */ new WeakMap();
var toType = (ast) =>
  flippedFrom.has(ast) ? toFlippedType(ast) : stripEncoding(ast);
var toFlippedType = /* @__PURE__ */ memoize((ast) => {
  const source2 = flippedFrom.get(ast);
  if (source2 && encoded.has(source2)) return source2;
  const out = stripEncoding(ast);
  if (source2) encoded.add(out);
  return out;
});
function stripEncoding(ast) {
  const cached2 = types.get(ast);
  if (cached2) return cached2;
  const source2 = flippedFrom.get(ast);
  const wasProjected = source2 && types.get(source2) === source2;
  const out = (source2 && reversed.get(source2)) || projectType(ast);
  if (wasProjected) reversed.set(source2, out);
  types.set(ast, out);
  if (out !== ast) types.set(out, out);
  return out;
}
function projectOwner(ast, project) {
  const owner = getContextOwner(ast);
  if (owner !== ast) {
    const out = project(owner);
    return out === owner && !ast.encoding
      ? ast
      : replaceContext(out, ast.context);
  }
}
function projectType(ast) {
  const owned = projectOwner(ast, stripEncoding);
  if (owned) return owned;
  if (isSuspend(ast))
    return (
      flippedThunks.get(ast.thunk)?.project(ast) ?? ast.recur(stripEncoding)
    );
  const type = "recur" in ast ? ast.recur(stripEncoding) : ast;
  if ("encodingChecks" in type && type.encodingChecks) {
    return copy(type, {
      encodingChecks: void 0,
      checks: combineChecks(
        projectChecks(ast, type.encodingChecks),
        type.checks,
      ),
    });
  }
  return type === ast && hasDirectionalParser(type) && flippedFrom.has(ast)
    ? copy(type, {})
    : type;
}
var toEncoded = (ast) => toType(flip2(ast));
function flipEncoding(ast, encoding) {
  let from = replaceEncoding(ast, void 0);
  const reversed2 = encoding
    .map((link3) => {
      const out = new Link(flip2(from), link3.transformation.flip());
      from = link3.to;
      return out;
    })
    .reverse();
  const to = flip2(from);
  return replaceEncoding(
    to,
    to.encoding ? [...to.encoding, ...reversed2] : reversed2,
  );
}
var flip2 = /* @__PURE__ */ memoize((ast) => {
  const out = flipAST(ast);
  if (out !== ast) flippedFrom.set(out, ast);
  return out;
});
function flipAST(ast) {
  if (ast.encoding) {
    return flipEncoding(ast, ast.encoding);
  }
  const owned = projectOwner(ast, flip2);
  if (owned) return owned;
  if (isSuspend(ast)) {
    const previous = flippedThunks.get(ast.thunk);
    if (previous)
      return copy(ast, {
        thunk: previous.source.thunk,
      });
    const flipped = ast.recur(flip2);
    flippedThunks.set(flipped.thunk, {
      source: ast,
      project(node) {
        const thunk = memoizeThunk(() => reverseBody(ast.thunk(), thunk));
        return copy(node, {
          thunk,
        });
      },
    });
    return flipped;
  }
  return "flip" in ast ? ast.flip(flip2) : ast;
}
function reverseBody(body, edge) {
  if (types.get(body) !== body) return stripEncoding(flip2(body));
  const existing = reversed.get(body);
  if (existing) return existing;
  if (canReuse(body, edge)) {
    reversed.set(body, body);
    return body;
  }
  const out = stripEncoding(flip2(body));
  if (reprojected.has(body) && !reversed.has(out)) reversed.set(out, body);
  reprojected.add(out);
  return out;
}
function fromConst(ast, value) {
  const succeed7 = value === 0 ? sameExit : succeed6(value);
  return (input, options) => {
    if (input === missing) return missingExit;
    if (input === value) return succeed7;
    return fail5(new InvalidType(ast, input, options));
  };
}
var refinements = /* @__PURE__ */ new WeakMap();
function fromRefinement(ast, refinement) {
  const parser = (input, options) => {
    if (input === missing) return missingExit;
    if (refinement(input)) return sameExit;
    return fail5(new InvalidType(ast, input, options));
  };
  refinements.set(parser, refinement);
  return parser;
}
var parameterFromPropertyKey =
  /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
    switch (ast._tag) {
      default:
        return ast;
      case "Number":
        return ast.toCodecStringTree();
      case "Union":
        return ast.recur(parameterFromPropertyKey);
    }
  });
var isStringFiniteRegExp = /* @__PURE__ */ new globalThis.RegExp(
  `^${FINITE_PATTERN}$`,
);
var isStringNumberRegExp = /* @__PURE__ */ new globalThis.RegExp(
  `^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`,
);
function isStringFinite(annotations) {
  return isPattern(isStringFiniteRegExp, {
    expected: "a string representing a finite number",
    representation: {
      id: "effect/schema/isStringFinite",
      payload: null,
    },
    toJsonSchema: () => ({
      pattern: isStringFiniteRegExp.source,
    }),
    ...annotations,
  });
}
var finiteString = /* @__PURE__ */ appendChecks(string2, [
  /* @__PURE__ */ isStringFinite(),
]);
var finiteToString = /* @__PURE__ */ new Link(finiteString, numberFromString);
var numberToString = /* @__PURE__ */ new Link(
  /* @__PURE__ */ new Union([finiteString, nonFiniteLiterals]),
  numberFromString,
);
var BIGINT_PATTERN = "-?\\d+";
var isStringBigIntRegExp = /* @__PURE__ */ new globalThis.RegExp(
  `^${BIGINT_PATTERN}$`,
);
var REGEXP_PATTERN = "Symbol\\(([\\s\\S]*)\\)";
var isStringSymbolRegExp = /* @__PURE__ */ new globalThis.RegExp(
  `^${REGEXP_PATTERN}$`,
);
function collectIssues(checks, value, issues, ast, options) {
  for (let i = 0; i < checks.length; i++) {
    const check = checks[i];
    if (check._tag === "FilterGroup") {
      issues = collectIssues(check.checks, value, issues, ast, options);
      if (
        issues &&
        (options.errors !== "all" || issues[issues.length - 1].filter.aborted)
      ) {
        return issues;
      }
    } else {
      const issue = check.run(value, ast, options);
      if (issue) {
        const filter2 = new Filter(check, issue, value, options);
        if (issues) issues.push(filter2);
        else issues = [filter2];
        if (options.errors !== "all" || check.aborted) {
          return issues;
        }
      }
    }
  }
  return issues;
}
function getConstructorDescriptor(ast) {
  if (!isDeclaration(ast)) return void 0;
  const getDescriptor = ast.annotations?.[CONSTRUCTOR_ANNOTATION_KEY];
  return isFunction(getDescriptor) ? getDescriptor(ast.typeParameters) : void 0;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/interpreter.js
var flatMapTransformation = (result2, current, f) =>
  isSameExit(result2) ? f(current) : flatMapEager2(result2, f);
function compileTransformation(transformation) {
  const apply2 = compileTransformationUnsafe(transformation);
  return (result2, current, options) => {
    try {
      return apply2(result2, current, options);
    } catch (error) {
      return die3(error);
    }
  };
}
function compileTransformationUnsafe(transformation) {
  if (transformation._tag === "Middleware") {
    return (result2, current, options) => {
      const transformed = isSameExit(result2)
        ? transformation.decode(succeed6(toOption(current)), options)
        : transformation.decode(mapEager2(result2, toOption), options);
      return fromOptionalEffect(transformed);
    };
  }
  const getter = transformation.decode;
  switch (getter._tag) {
    case "Passthrough":
      return (result2, current) =>
        isSameExit(result2) ? succeed6(current) : result2;
    case "Transform": {
      const transform3 = (value) =>
        value === missing ? missingExit : succeed6(getter.transform(value));
      return (result2, current) =>
        flatMapTransformation(result2, current, transform3);
    }
    case "TransformOptional": {
      const transform3 = (value) =>
        fromOptionExit(getter.transform(toOption(value)));
      return (result2, current) =>
        flatMapTransformation(result2, current, transform3);
    }
    case "TransformEffect":
      return (result2, current, options) =>
        flatMapTransformation(result2, current, (value) =>
          value === missing ? missingExit : getter.transform(value, options),
        );
    case "TransformOptionalEffect":
      return (result2, current, options) =>
        flatMapTransformation(result2, current, (value) =>
          fromOptionalEffect(getter.transform(toOption(value), options)),
        );
  }
}
var fromOptionalEffect = (effect2) => flatMapEager2(effect2, fromOptionExit);
var wrapEncoding = (ast, input, options, effect2) =>
  catchCause2(effect2, (cause) =>
    failCauseSync2(() =>
      map3(cause, (issue) => new Encoding(ast, issue, input, options)),
    ),
  );
function makeConstructorParser(descriptor, compile2) {
  const transform3 = compileTransformation(descriptor.link.transformation);
  let sourceParser;
  return (input, options) => {
    if (input === missing) return missingExit;
    if (descriptor.isConstructed(input)) return sameExit;
    const result2 = (sourceParser ??= compile2(descriptor.link.to))(
      input,
      options,
    );
    return transform3(result2, input, options);
  };
}
function withDefault(ast, parser) {
  const defaultValue = ast.context.constructorDefault;
  return (input, options) => {
    if (input !== missing && input !== void 0) return parser(input, options);
    const result2 = defaultValue;
    if (effectIsExit(result2) && result2._tag === "Success") {
      const local = parser(result2[args], options);
      return isSameExit(local) ? result2 : local;
    }
    return flatMapEager2(
      wrapEncoding(ast, input, options, result2),
      (value) => {
        const local = parser(value, options);
        return isSameExit(local) ? succeed6(value) : local;
      },
    );
  };
}
function compileField(ast, compile2) {
  const parser = compile2(ast);
  return ast.context?.constructorDefault === void 0
    ? parser
    : withDefault(ast, parser);
}
function compile(ast, compile2, compileField2, base, specialize) {
  if (ast._tag === "Declaration") {
    for (const parameter of ast.typeParameters) compile2(parameter);
  }
  const descriptor = compileField2 ? getConstructorDescriptor(ast) : void 0;
  const parser = descriptor
    ? makeConstructorParser(descriptor, compile2)
    : (base ?? ast.getParser(compile2, compileField2));
  const checks = ast.checks;
  const links = ast.encoding;
  const transformations = links?.map((link3) =>
    compileTransformation(link3.transformation),
  );
  const encodingChecks = ast.encodingChecks;
  if (!links && !checks && !encodingChecks) {
    return parser;
  }
  let encodingParsers;
  const parseChecks = (input, options) => {
    let result2 = parser(input, options);
    try {
      if (encodingChecks && !options.disableChecks) {
        if (effectIsExit(result2)) {
          if (result2._tag === "Success") {
            const output = isSameExit(result2) ? input : result2[args];
            if (input !== missing && output !== missing) {
              const issues = collectIssues(
                encodingChecks,
                input,
                void 0,
                ast,
                options,
              );
              if (issues) {
                result2 = fail5(new Composite(ast, issues, input, options));
              }
            }
          }
        } else {
          result2 = flatMap2(result2, (value) => {
            if (input !== missing && value !== missing) {
              const issues = collectIssues(
                encodingChecks,
                input,
                void 0,
                ast,
                options,
              );
              if (issues) {
                return fail5(new Composite(ast, issues, input, options));
              }
            }
            return succeed5(value);
          });
        }
      }
      if (checks && !options.disableChecks) {
        if (effectIsExit(result2)) {
          if (result2._tag === "Success") {
            const value = isSameExit(result2) ? input : result2[args];
            if (value === missing) return result2;
            const issues = collectIssues(checks, value, void 0, ast, options);
            if (issues) {
              result2 = fail5(new Composite(ast, issues, value, options));
            }
          }
        } else {
          result2 = flatMap2(result2, (value) => {
            if (value !== missing) {
              const issues = collectIssues(checks, value, void 0, ast, options);
              if (issues) {
                return fail5(new Composite(ast, issues, value, options));
              }
            }
            return succeed5(value);
          });
        }
      }
      return result2;
    } catch (error) {
      return die3(error);
    }
  };
  const parseLocal =
    specialize === void 0 ? parseChecks : specialize(parseChecks);
  if (!links) {
    return parseLocal;
  }
  return (input, options) => {
    const parsers = (encodingParsers ??= links.map((link3) =>
      compile2(link3.to),
    ));
    let current = input;
    let result2 = parsers[parsers.length - 1](input, options);
    for (let i = links.length - 1; i >= 0; i--) {
      result2 = transformations[i](result2, current, options);
      if (i !== 0) {
        const next2 = parsers[i - 1];
        if (result2._tag === "Success") {
          current = result2[args];
          result2 = next2(current, options);
        } else {
          result2 = flatMapEager2(result2, (value) => {
            const nextResult = next2(value, options);
            return isSameExit(nextResult) ? succeed6(value) : nextResult;
          });
        }
      }
    }
    if (result2._tag === "Success") {
      const value = result2[args];
      const local = parseLocal(value, options);
      return isSameExit(local) ? result2 : local;
    }
    result2 = wrapEncoding(ast, input, options, result2);
    return flatMapEager2(result2, (value) => {
      const local = parseLocal(value, options);
      return isSameExit(local) ? succeed6(value) : local;
    });
  };
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/compilerRegistry.js
var invalid2 = /* @__PURE__ */ Symbol();
var cache = /* @__PURE__ */ new WeakMap();
var compiler;
var compilerAdaptersEnabled = false;
var decodeChild = (ast) =>
  compilerAdaptersEnabled
    ? lazyParser(resolve2, ast, "parser")
    : resolve2(ast).parser;
var makeChild = (ast) =>
  compilerAdaptersEnabled
    ? lazyParser(resolve2, ast, "makeEffect")
    : resolve2(ast).makeEffect;
var makeField = (ast) => compileField(ast, makeChild);
var InterpretedEntry = class {
  ast;
  constructor(ast) {
    this.ast = ast;
  }
  get decodeEffect() {
    return (this.cachedDecodeEffect ??= compile(this.ast, decodeChild));
  }
  get parser() {
    return this.decodeEffect;
  }
  get makeEffect() {
    return (this.cachedMakeEffect ??= compile(this.ast, makeChild, makeField));
  }
};
var CompilerEntry = class extends InterpretedEntry {
  compiled;
  resolve;
  constructor(ast, compiled, resolve3) {
    super(ast);
    this.compiled = compiled;
    this.resolve = resolve3;
  }
  save(key2, value) {
    Object.defineProperty(this, key2, {
      value,
    });
    return value;
  }
  operation(key2) {
    const compiled = this.compiled;
    return typeof compiled === "function"
      ? compiled(this.ast, this.resolve, key2)
      : compiled?.[key2];
  }
  get is() {
    return this.save("is", this.operation("is"));
  }
  get decode() {
    return this.save("decode", this.operation("decode"));
  }
  get make() {
    return this.save("make", this.operation("make"));
  }
  get compiledMakeEffect() {
    return this.save("compiledMakeEffect", this.operation("makeEffect"));
  }
  get decodeEffect() {
    return this.save(
      "decodeEffect",
      this.operation("decodeEffect") ??
        compile(this.ast, (ast) => lazyParser(this.resolve, ast, "parser")),
    );
  }
  get parser() {
    const decode2 = this.decode;
    return decode2 === void 0
      ? this.decodeEffect
      : this.save(
          "parser",
          withDecode(decode2, () => this.decodeEffect),
        );
  }
  get makeEffect() {
    const makeEffect2 = this.compiledMakeEffect;
    if (makeEffect2 !== void 0) return this.save("makeEffect", makeEffect2);
    const child2 = (ast) => lazyParser(this.resolve, ast, "makeEffect");
    return this.save(
      "makeEffect",
      compile(this.ast, child2, (ast) => compileField(ast, child2)),
    );
  }
};
function withDecode(fastDecode, decodeEffect2) {
  let detailed;
  return (input, options) => {
    if (input !== missing) {
      try {
        const value = fastDecode(input, options);
        if (value !== invalid2)
          return value === input ? sameExit : succeed6(value);
      } catch (error) {
        return die3(error);
      }
    }
    return (detailed ??= decodeEffect2())(input, options);
  };
}
function lazyParser(resolve3, ast, operation) {
  const entry = resolve3(ast);
  if (entry.compiled === void 0 || Object.hasOwn(entry, operation)) {
    return entry[operation];
  }
  let parser;
  return (input, options) => (parser ??= entry[operation])(input, options);
}
function resolve2(ast) {
  const cached2 = cache.get(ast);
  if (cached2 !== void 0) return cached2;
  const entry =
    compiler === void 0
      ? new InterpretedEntry(ast)
      : new CompilerEntry(ast, compiler(ast, resolve2), resolve2);
  cache.set(ast, entry);
  return entry;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/SchemaParser.js
function makeEffect(schema) {
  const ast = schema.ast;
  let entry;
  return (input, options) =>
    constructEffect(
      (entry ??= resolve2(toType(ast))),
      input,
      constructorParseOptions(options),
    );
}
function makeOption(schema) {
  const parser = makeEffect(schema);
  return (input, options) => exitToOption(runSyncExit2(parser(input, options)));
}
function make4(schema) {
  return makeConstructorSync(toType(schema.ast));
}
function decodeUnknownEffect(schema, options) {
  const parser = run3(schema.ast);
  return withParseOptions(parser, options);
}
function decodeUnknownOption(schema, options) {
  return asOption(decodeUnknownEffect(schema, options));
}
function withParseOptions(parse, options) {
  return options === void 0
    ? parse
    : (input, overrides) =>
        parse(
          input,
          overrides
            ? {
                ...options,
                ...overrides,
              }
            : options,
        );
}
var getValue = (value) => {
  if (value === missing) {
    return fail5(new InvalidValue());
  }
  return succeed5(value);
};
function run3(ast) {
  return runWithCompiler(normalCompiler, ast);
}
function parserResult(result2, input) {
  if (isSameExit(result2)) {
    return succeed5(input);
  }
  if (!effectIsExit(result2)) {
    return flatMapEager2(result2, getValue);
  }
  return result2[args] === missing ? getValue(missing) : result2;
}
function runWithCompiler(compiler2, ast) {
  let parser;
  return (input, options) => {
    return parserResult(
      (parser ??= compiler2(ast))(input, options ?? defaultParseOptions),
      input,
    );
  };
}
function asExit(parser) {
  return (input, options) => runSyncExit2(parser(input, options));
}
function asOption(parser) {
  const parserExit = asExit(parser);
  return (input, options) => {
    const exit3 = parserExit(input, options);
    if (isSuccess3(exit3)) {
      return some2(exit3.value);
    }
    getSchemaIssueOrThrow(
      exit3.cause,
      "Option adapter can only return none for schema issues",
    );
    return none2();
  };
}
function exitToOption(exit3) {
  if (isSuccess3(exit3)) return some2(exit3.value);
  getSchemaIssueOrThrow(
    exit3.cause,
    "Option adapter can only return none for schema issues",
  );
  return none2();
}
function runSync2(effect2, message) {
  const exit3 = runSyncExit2(effect2);
  if (isSuccess3(exit3)) {
    return exit3.value;
  }
  const issue = getSchemaIssueOrThrow(exit3.cause, message);
  throw new Error("Schema validation failed", {
    cause: issue,
  });
}
var constructorDefectMessage =
  "Constructor adapter can only throw schema issues";
function throwConstructorDefect(error) {
  throw new Error(constructorDefectMessage, {
    cause: die2(error),
  });
}
function makeConstructorSync(ast) {
  let entry;
  return (input, options) =>
    constructSync((entry ??= resolve2(ast)), input, options);
}
function constructorParseOptions(options) {
  return options?.disableChecks
    ? {
        ...options.parseOptions,
        disableChecks: true,
      }
    : (options?.parseOptions ?? defaultParseOptions);
}
function constructEffect(entry, input, options) {
  return parserResult(entry.makeEffect(input, options), input);
}
function constructSync(entry, input, options) {
  const parseOptions = constructorParseOptions(options);
  const make7 = compilerAdaptersEnabled ? entry.make : void 0;
  if (make7 !== void 0 && input !== missing) {
    let output;
    try {
      output = make7(input, parseOptions);
    } catch (error) {
      throwConstructorDefect(error);
    }
    if (output !== invalid2 && output !== missing) return output;
  }
  return runSync2(
    constructEffect(entry, input, parseOptions),
    constructorDefectMessage,
  );
}
var normalCompiler = (ast) => resolve2(ast).parser;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schema/make.js
var TypeId9 = "~effect/Schema/Schema";
var RebuildOptions = /* @__PURE__ */ Symbol();
var SchemaProto = {
  [TypeId9]: TypeId9,
  get make() {
    const value = make4(this);
    Object.defineProperty(this, "make", {
      value,
      enumerable: true,
    });
    return value;
  },
  get makeEffect() {
    const value = makeEffect(this);
    Object.defineProperty(this, "makeEffect", {
      value,
      enumerable: true,
    });
    return value;
  },
  get makeOption() {
    const value = makeOption(this);
    Object.defineProperty(this, "makeOption", {
      value,
      enumerable: true,
    });
    return value;
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
  annotate(annotations) {
    return this.rebuild(annotate(this.ast, annotations));
  },
  annotateKey(annotations) {
    return this.rebuild(annotateKey(this.ast, annotations));
  },
  check(...checks) {
    return this.rebuild(appendChecks(this.ast, checks));
  },
  rebuild(ast) {
    return make5(ast, this[RebuildOptions]);
  },
};
function make5(ast, options) {
  function Schema() {}
  const self2 = Object.setPrototypeOf(Schema, SchemaProto);
  if (
    options &&
    (Object.hasOwn(options, "name") ||
      Object.hasOwn(options, "length") ||
      Object.hasOwn(options, "__proto__"))
  ) {
    Object.defineProperties(
      self2,
      Object.getOwnPropertyDescriptors({
        ...options,
      }),
    );
  } else {
    Object.assign(self2, options);
  }
  self2[RebuildOptions] = options;
  self2.ast = ast;
  return self2;
}

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Struct.js
var lambda = (f) => f;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/schemaError.js
var SchemaErrorTypeId = "~effect/Schema/SchemaError";

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Schema.js
function declareConstructor() {
  return (typeParameters, run4, annotations) => {
    return make6(
      new Declaration(
        typeParameters.map(getAST),
        (typeParameters2) => run4(typeParameters2.map((ast) => make6(ast))),
        annotations,
      ),
    );
  };
}
function declare(is3, annotations) {
  return declareConstructor()(
    [],
    () => (input, ast, options) =>
      is3(input)
        ? succeed5(input)
        : fail5(new InvalidType(ast, input, options)),
    annotations,
  );
}
var SchemaError = class extends /* @__PURE__ */ TaggedError2("SchemaError") {
  [SchemaErrorTypeId] = SchemaErrorTypeId;
  constructor(issue) {
    const stackTraceLimit = getStackTraceLimit();
    setStackTraceLimit(0);
    try {
      super({
        issue,
      });
    } finally {
      setStackTraceLimit(stackTraceLimit);
    }
  }
  get message() {
    return defaultFormatter(this.issue);
  }
  toJSON() {
    return {
      _tag: this._tag,
      message: this.message,
    };
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  toString() {
    return `SchemaError(${this.message})`;
  }
};
var decodeUnknownOption2 = decodeUnknownOption;
var make6 = make5;
var optional2 = /* @__PURE__ */ lambda((self2) => {
  const schema = UndefinedOr(self2);
  return make6(optional(self2.ast), {
    schema,
  });
});
function Literal2(literal) {
  const out = make6(new Literal(literal), {
    literal,
    transform(to) {
      return out.pipe(
        decodeTo2(Literal2(to), {
          decode: transform(() => to),
          encode: transform(() => literal),
        }),
      );
    },
  });
  return out;
}
var Null2 = /* @__PURE__ */ make6(null_);
var Undefined2 = /* @__PURE__ */ make6(undefined_2);
var String5 = /* @__PURE__ */ make6(string2);
var Number5 = /* @__PURE__ */ make6(number2);
var Boolean3 = /* @__PURE__ */ make6(boolean);
function makeStruct(ast, fields) {
  return make6(ast, {
    fields,
    mapFields(f, options) {
      const fields2 = f(this.fields);
      return makeStruct(
        struct(
          fields2,
          options?.unsafePreserveChecks ? this.ast.checks : void 0,
        ),
        fields2,
      );
    },
  });
}
function Struct(fields) {
  return makeStruct(struct(fields, void 0), fields);
}
function Record(key2, value) {
  return make6(record(key2.ast, value.ast), {
    key: key2,
    value,
  });
}
function makeTuple(ast, elements) {
  return make6(ast, {
    elements,
    mapElements(f, options) {
      const elements2 = f(this.elements);
      return makeTuple(
        tuple(
          elements2,
          options?.unsafePreserveChecks ? this.ast.checks : void 0,
        ),
        elements2,
      );
    },
  });
}
function Tuple(elements) {
  return makeTuple(tuple(elements), elements);
}
var ArraySchema = /* @__PURE__ */ lambda((schema) =>
  make6(new Arrays(false, [], [schema.ast]), {
    value: schema,
  }),
);
function makeUnion(ast, members) {
  return make6(ast, {
    members,
    mapMembers(f, options) {
      const members2 = f(this.members);
      return makeUnion(
        union(
          members2,
          this.ast.options,
          options?.unsafePreserveChecks ? this.ast.checks : void 0,
        ),
        members2,
      );
    },
  });
}
function Union2(members, options) {
  return makeUnion(union(members, options, void 0), members);
}
function Literals(literals) {
  const members = literals.map(Literal2);
  return make6(union(members, void 0, void 0), {
    literals,
    members,
    mapMembers(f) {
      return Union2(f(this.members));
    },
    pick(literals2) {
      return Literals(literals2);
    },
    transform(to) {
      return Union2(
        members.map((member, index2) => member.transform(to[index2])),
      );
    },
  });
}
var NullOr = /* @__PURE__ */ lambda((self2) => Union2([self2, Null2]));
var UndefinedOr = /* @__PURE__ */ lambda((self2) =>
  Union2([self2, Undefined2]),
);
function decodeTo2(to, transformation) {
  return (from) => {
    return make6(
      decodeTo(
        from.ast,
        to.ast,
        transformation ? makeTransformation(transformation) : passthrough3(),
      ),
      {
        from,
        to,
      },
    );
  };
}
function instanceOf(constructor, annotations) {
  return declare((u) => u instanceof constructor, annotations);
}
function link2() {
  return (encodeTo, transformation) => {
    return new Link(encodeTo.ast, makeTransformation(transformation));
  };
}
var makeFilter2 = makeFilter;
function isBase64(annotations) {
  const pattern =
    "^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$";
  const regExp = /^[0-9a-zA-Z+/]*={0,2}$/;
  return makeFilter2((s) => s.length % 4 === 0 && regExp.test(s), {
    expected: "a base64 encoded string",
    representation: {
      id: "effect/schema/isBase64",
      payload: null,
    },
    toJsonSchema: () => ({
      pattern,
    }),
    arbitraryConstraint: {
      patterns: [
        {
          source: pattern,
          flags: "",
        },
      ],
    },
    ...annotations,
  });
}
function isInt(annotations) {
  return makeFilter2((n) => globalThis.Number.isSafeInteger(n), {
    expected: "an integer",
    representation: {
      id: "effect/schema/isInt",
      payload: null,
    },
    toJsonSchema: () => ({
      type: "integer",
      minimum: globalThis.Number.MIN_SAFE_INTEGER,
      maximum: globalThis.Number.MAX_SAFE_INTEGER,
    }),
    arbitraryConstraint: {
      number: "integer",
    },
    ...annotations,
  });
}
var Int = /* @__PURE__ */ Number5.check(/* @__PURE__ */ isInt());
var RegExp2 = /* @__PURE__ */ instanceOf(globalThis.RegExp, {
  representation: {
    id: "effect/schema/RegExp",
    payload: null,
  },
  expected: "RegExp",
  toCodecJson: () =>
    link2()(
      Struct({
        source: String5,
        flags: String5,
      }),
      transformEffect2({
        decode: (e, options) =>
          try_2({
            try: () => new globalThis.RegExp(e.source, e.flags),
            catch: () =>
              new InvalidValue(
                {
                  expected: "valid RegExp source and flags",
                },
                e,
                options,
              ),
          }),
        encode: (regExp) =>
          succeed5({
            source: regExp.source,
            flags: regExp.flags,
          }),
      }),
    ),
});
var URLString = /* @__PURE__ */ String5.annotate({
  expected: "a string that will be decoded as a URL",
});
var URL2 = /* @__PURE__ */ instanceOf(globalThis.URL, {
  representation: {
    id: "effect/schema/URL",
    payload: null,
  },
  expected: "URL",
  toCodecJson: () => link2()(URLString, urlFromString),
});
var File = /* @__PURE__ */ instanceOf(globalThis.File, {
  representation: {
    id: "effect/schema/File",
    payload: null,
  },
  expected: "File",
  toCodecJson: () =>
    link2()(
      Struct({
        data: String5.check(isBase64()),
        type: String5,
        name: String5,
        lastModified: Int,
      }),
      transformEffect2({
        decode: (e, options) =>
          match3(decode(e.data), {
            onFailure: () =>
              fail5(
                new InvalidValue(
                  {
                    expected: "a valid Base64 string",
                  },
                  e.data,
                  options,
                ),
              ),
            onSuccess: (bytes) => {
              const buffer = new globalThis.Uint8Array(bytes);
              return succeed5(
                new globalThis.File([buffer], e.name, {
                  type: e.type,
                  lastModified: e.lastModified,
                }),
              );
            },
          }),
        encode: (file, options) =>
          tryPromise2({
            try: async () => {
              const bytes = new globalThis.Uint8Array(await file.arrayBuffer());
              return {
                data: encode(bytes),
                type: file.type,
                name: file.name,
                lastModified: file.lastModified,
              };
            },
            catch: () =>
              new InvalidValue(
                {
                  expected: "a readable File",
                },
                file,
                options,
              ),
          }),
      }),
    ),
});
var URLSearchParams2 = /* @__PURE__ */ instanceOf(globalThis.URLSearchParams, {
  representation: {
    id: "effect/schema/URLSearchParams",
    payload: null,
  },
  expected: "URLSearchParams",
  toCodecJson: () =>
    link2()(
      String5.annotate({
        expected: "a query string that will be decoded as URLSearchParams",
      }),
      transform2({
        decode: (e) => new globalThis.URLSearchParams(e),
        encode: (params) => params.toString(),
      }),
    ),
});
var Base64String = /* @__PURE__ */ String5.annotate({
  expected: "a base64 encoded string that will be decoded as Uint8Array",
  format: "byte",
  contentEncoding: "base64",
});
var Uint8Array2 = /* @__PURE__ */ instanceOf(globalThis.Uint8Array, {
  representation: {
    id: "effect/schema/Uint8Array",
    payload: null,
  },
  expected: "Uint8Array",
  toCodecJson: () => link2()(Base64String, uint8ArrayFromBase64String),
});
var arbitraryMinimumDateTimestamp = -864e13;
var arbitraryMaximumDateTimestamp = 864e13;
var arbitraryMinimumZonedDateTimeTimestamp =
  arbitraryMinimumDateTimestamp + 14 * 60 * 60 * 1e3;
var arbitraryMaximumZonedDateTimeTimestamp =
  arbitraryMaximumDateTimestamp - 14 * 60 * 60 * 1e3;
var arbitraryMinimumTimeZoneOffset = -12 * 60 * 60 * 1e3;
var arbitraryMaximumTimeZoneOffset = 14 * 60 * 60 * 1e3;

// custom_components/kompromiss/frontend/src/lib/connection.ts
var HomeAssistantError = class extends TaggedError2("HomeAssistantError") {};
var RejectionReason = Struct({
  code: Union2([String5, Number5]),
  message: String5,
});
var Rejection = Union2([RejectionReason, Struct({ error: RejectionReason })]);
var decodeRejection = decodeUnknownOption2(Rejection);
var TRANSIENT_CODES = /* @__PURE__ */ new Set([
  3,
  "unknown_command",
  "not_found",
]);
function rejected(cause) {
  return match(decodeRejection(cause), {
    onNone: () =>
      new HomeAssistantError({ message: String(cause), transient: false }),
    onSome: (rejection) => {
      const reason = "error" in rejection ? rejection.error : rejection;
      return new HomeAssistantError({
        message: reason.message,
        transient: TRANSIENT_CODES.has(reason.code),
      });
    },
  });
}
function subscription(connection, message, onReply) {
  return acquireRelease2(
    tryPromise2({
      try: () =>
        connection.subscribeMessage(onReply, message, { resubscribe: false }),
      catch: rejected,
    }),
    (unsubscribe) => ignore2(tryPromise2(unsubscribe)),
  );
}
var backoff = min3([exponential("1 second"), spaced("30 seconds")]);

// custom_components/kompromiss/frontend/src/lib/types.ts
var SettingKind = Literals([
  "number",
  "integer",
  "boolean",
  "text",
  "sensor",
  "sensors",
  "names",
  "power_sensors",
  "addon_heaters",
  "compressor_sensor",
  "price_source",
  "output",
  "switch",
  "weather",
  "slider",
]);
var SettingGroup = Literals([
  "sensors",
  "output",
  "comfort",
  "price",
  "weather",
  "heat_pump",
  "building",
  "optimizer",
]);
var SettingValue = Union2([Number5, Boolean3, String5]);
var Settings = Record(String5, SettingValue);
var NullableNumber = NullOr(Number5);
var NullableString = NullOr(String5);
var PriceSource = Struct({
  id: String5,
  provider: Literals(["nordpool", "tibber", "sensor"]),
  name: String5,
  currency: NullableString,
});
var SettingDefinition = Struct({
  key: String5,
  group: SettingGroup,
  kind: SettingKind,
  default: SettingValue,
  minimum: NullableNumber,
  maximum: NullableNumber,
  step: NullableNumber,
  unit: NullableString,
});
var PlanStep = Struct({
  start: String5,
  end: String5,
  indoor: NullableNumber,
  heat: NullableNumber,
  simulated_outdoor: NullableNumber,
  offset: NullableNumber,
  outdoor: optional2(NullableNumber),
  // The radiators' or the floor slab's temperature, as the filter estimates
  // it. Absent from older versions.
  emitter: optional2(NullableNumber),
  supply: optional2(NullableNumber),
  power: optional2(NullableNumber),
});
var PricePoint = Struct({
  start: String5,
  end: NullableString,
  price: Number5,
});
var ReadinessStatus = Literals(["done", "waiting", "failed"]);
var ReadinessStep = Struct({
  step: Literals(["outdoor_sensor", "indoor_sensor", "prices", "plan"]),
  status: ReadinessStatus,
  entity_id: NullableString,
  name: NullableString,
  state: NullableString,
  error: NullableString,
});
var SupplyStatus = Literals([
  "no_sensor",
  "waiting",
  "following",
  "catching_up",
  "real_outdoor",
  "warmer",
  "colder",
]);
var Supply = Struct({
  entity_id: NullableString,
  status: SupplyStatus,
  measured: NullableNumber,
  expected: NullableNumber,
  expected_real: NullableNumber,
  setpoint_entity_id: optional2(NullableString),
  setpoint: optional2(NullableNumber),
  return_entity_id: optional2(NullableString),
  return: optional2(NullableNumber),
  input: optional2(NullOr(Literals(["supply", "return"]))),
});
var Reported = Struct({
  entity_id: NullableString,
  status: Literals([
    "no_sensor",
    "unavailable",
    "waiting",
    "matching",
    "differs",
  ]),
  value: NullableNumber,
  expected: NullableNumber,
});
var Accuracy = Struct({
  lead: Number5,
  count: Number5,
  bias: NullableNumber,
  mean_abs: NullableNumber,
  // The mean error of assuming the reading `lead` hours earlier holds, and
  // one minus the ratio of the two. Older backends leave them out.
  no_change_mean_abs: optional2(NullableNumber),
  skill: optional2(NullableNumber),
});
var HouseDescription = Struct({
  supply_gain: Number5,
  fast_hours: Number5,
  slow_hours: Number5,
});
var Fit = Struct({
  status: String5,
  fitted_at: optional2(NullableNumber),
  hours: optional2(Number5),
  confidence: optional2(String5),
  model: optional2(HouseDescription),
  skill: optional2(ArraySchema(Accuracy)),
  prior_skill: optional2(ArraySchema(Accuracy)),
  addon: optional2(
    Struct({
      hours: Number5,
      gain: Number5,
      used: Boolean3,
    }),
  ),
  compressor: optional2(
    Struct({
      hours: Number5,
      weight: Number5,
      used: Boolean3,
    }),
  ),
});
var LearningProgress = Struct({
  history_hours: Number5,
  history_needed: Number5,
  swing: NullableNumber,
  swing_needed: Number5,
  forecasts: Number5,
  forecasts_needed: Number5,
  error: NullableNumber,
  error_needed: Number5,
  next_fit_at: NullableNumber,
});
var Electricity = Struct({
  supply: Number5,
  outdoor: Number5,
  constant: Number5,
  watts: NullableNumber,
  base: NullableNumber,
  source: Literals(["assumed", "scaled", "measured"]),
  count: Number5,
  residual: NullableNumber,
  addon_source: optional2(NullOr(Literals(["entity", "power"]))),
  heater_watts: optional2(ArraySchema(NullableNumber)),
  addon_levels: optional2(ArraySchema(Number5)),
  addon_knee: optional2(NullableNumber),
  addon_rate: optional2(Number5),
  addon_kept: optional2(Boolean3),
});
var Learning = Struct({
  fitted: Boolean3,
  heating: optional2(NullOr(Literals(["radiators", "floor"]))),
  model: HouseDescription,
  supply_curve: Struct({
    slope: Number5,
    intercept: Number5,
    source: Literals(["measured", "setpoint", "settings"]),
  }),
  electricity: optional2(Electricity),
  addon: optional2(Struct({ gain: Number5 })),
  compressor: optional2(
    Struct({
      weight: Number5,
      share: NullableNumber,
      planned: Number5,
    }),
  ),
  confidence: Number5,
  authority: NullableNumber,
  price_share: Number5,
  probing: Boolean3,
  filter: Struct({
    emitter: NullableNumber,
    disturbance: Number5,
  }),
  fit: NullOr(Fit),
  accuracy: NullOr(ArraySchema(Accuracy)),
  progress: LearningProgress,
});
var IndoorSensor = Struct({
  entity_id: String5,
  name: NullableString,
  value: NullableNumber,
  // Stayed below the lowest allowed long enough that the plan holds back no
  // heat. Older backends leave it out.
  too_cold: optional2(Boolean3),
});
var OutdoorSensor = Struct({
  entity_id: String5,
  name: NullableString,
  value: NullableNumber,
});
var MeasuredSavings = Struct({
  hours: Number5,
  energy: Number5,
  cost: Number5,
  average_price: Number5,
  flat_cost: Number5,
  saved: Number5,
  share: NullableNumber,
});
var SpendDay = Struct({
  date: String5,
  start: Number5,
  end: Number5,
  energy: Number5,
  cost: Number5,
  flat_cost: Number5,
  hours: Number5,
  mean: Number5,
  low: Number5,
  high: Number5,
  stuck: optional2(Number5),
  quarters: NullOr(ArraySchema(Tuple([Number5, Number5, Number5]))),
  stuck_quarters: optional2(NullOr(ArraySchema(Tuple([Number5, Number5])))),
});
var Spend = Struct({
  today: String5,
  days: ArraySchema(SpendDay),
});
var Problem = Struct({
  key: String5,
  severity: String5,
  values: Record(String5, String5),
});
var Snapshot = Struct({
  panel_version: optional2(NullableString),
  entry_id: String5,
  title: String5,
  // False while paused with the Enabled switch. Older backends leave it out.
  enabled: optional2(Boolean3),
  solved_at: NullableNumber,
  next_plan_at: NullableNumber,
  computation_ms: NullableNumber,
  problems: optional2(ArraySchema(Problem)),
  sensors: Struct({
    outdoor: ArraySchema(String5),
    indoor: ArraySchema(String5),
    names: optional2(Record(String5, String5)),
  }),
  outdoor_sensors: ArraySchema(OutdoorSensor),
  indoor_sensors: ArraySchema(IndoorSensor),
  now: Struct({
    indoor: NullableNumber,
    outdoor: NullableNumber,
    simulated_outdoor: NullableNumber,
    offset: NullableNumber,
    heat: NullableNumber,
  }),
  plan: ArraySchema(PlanStep),
  supply: Supply,
  reported: Reported,
  learning: Learning,
  measured_savings: optional2(NullOr(MeasuredSavings)),
  energy: optional2(NullableNumber),
  power: optional2(
    Struct({
      entity_ids: ArraySchema(String5),
      watts: NullableNumber,
      scales: optional2(Record(String5, Number5)),
    }),
  ),
  addon: optional2(
    Struct({
      entity_ids: ArraySchema(String5),
      heaters: ArraySchema(
        Struct({
          entity_id: String5,
          name: NullableString,
          state: NullableString,
        }),
      ),
      stages: NullableNumber,
    }),
  ),
  compressor: optional2(
    NullOr(
      Struct({
        entity_id: String5,
        name: NullableString,
        state: NullableString,
        unit: NullableString,
        reading: NullableNumber,
        share: NullableNumber,
      }),
    ),
  ),
  tank: optional2(
    Struct({
      entity_id: NullableString,
      temperature: NullableNumber,
      heating: NullOr(Boolean3),
    }),
  ),
  readiness: ArraySchema(ReadinessStep),
  prices: ArraySchema(PricePoint),
  price: Struct({
    enabled: Boolean3,
    source: NullOr(PriceSource),
    sources: ArraySchema(PriceSource),
    followed: NullOr(Boolean3),
  }),
  weather: Struct({
    entity_id: NullableString,
    updated_at: NullableNumber,
    error: NullableString,
    now: optional2(NullableNumber),
  }),
  output: Struct({
    entity_id: NullableString,
    value: NullableNumber,
    source: NullOr(Literals(["plan", "fallback"])),
    error: NullableString,
  }),
  settings: Settings,
  definitions: ArraySchema(SettingDefinition),
});
var HistoryRow = Struct({
  start: String5,
  end: String5,
  indoor: NullableNumber,
  outdoor: NullableNumber,
  told: NullableNumber,
  heat: NullableNumber,
  price: NullableNumber,
  paused: Boolean3,
  supply: optional2(NullableNumber),
  setpoint: optional2(NullableNumber),
  return: optional2(NullableNumber),
  power: optional2(NullableNumber),
  tank: optional2(NullableNumber),
  addon: optional2(NullableNumber),
  compressor: optional2(NullableNumber),
  hot_water: optional2(NullableNumber),
  supply_expected: optional2(NullableNumber),
  power_expected: optional2(NullableNumber),
  predicted: Record(String5, NullableNumber),
});
var RecordedStates = Record(
  String5,
  ArraySchema(Struct({ s: String5, lu: Number5 })),
);
var History = Struct({
  leads: ArraySchema(Number5),
  rows: ArraySchema(HistoryRow),
  accuracy: ArraySchema(Accuracy),
});
var EntrySummary = Struct({
  entry_id: String5,
  title: String5,
});
var SaveResult = Union2([
  Struct({ saved: Literal2(true), settings: Settings }),
  Struct({
    saved: Literal2(false),
    field: NullableString,
    error: String5,
  }),
]);
var TemperatureSensor = Struct({
  entity_id: String5,
  name: String5,
  state: String5,
  unit: NullableString,
  area: NullableString,
});
var OnOffEntity = Struct({
  entity_id: String5,
  name: String5,
  state: String5,
  area: NullableString,
});
var SaveSensorsResult = Union2([
  Struct({ saved: Literal2(true) }),
  Struct({
    saved: Literal2(false),
    field: Literals(["outdoor", "indoor"]),
    error: String5,
  }),
]);

// custom_components/kompromiss/frontend/src/lib/card.ts
var THRESHOLD = 0.2;
var NullableNumber2 = NullOr(Number5);
var Status = Literals([
  "setup",
  "waiting",
  "active",
  "planning_only",
  "paused",
  "error",
]);
var Overview = Struct({
  title: String5,
  status: Status,
  reason: String5,
  summary: String5,
  enabled: Boolean3,
  solved_at: NullableNumber2,
  next_plan_at: NullableNumber2,
  now: Struct({
    indoor: NullableNumber2,
    outdoor: NullableNumber2,
    simulated_outdoor: NullableNumber2,
    heat: NullableNumber2,
  }),
  comfort: Struct({
    target: Number5,
    minimum: Number5,
    maximum: Number5,
  }),
  plan: ArraySchema(
    Struct({
      start: String5,
      end: String5,
      indoor: NullableNumber2,
      heat: NullableNumber2,
      simulated_outdoor: NullableNumber2,
      // Positive when the heat pump is told it is warmer than it is. Absent
      // from older versions.
      offset: optional2(NullableNumber2),
      outdoor: optional2(NullableNumber2),
    }),
  ),
  prices: ArraySchema(PricePoint),
  currency: NullOr(String5),
  // The quarter hours before now: the measured indoor temperature, what the
  // plan made three hours earlier expected and the offset the heat pump got.
  // Empty unless asked for, and absent from older versions.
  history: optional2(
    ArraySchema(
      Struct({
        start: String5,
        end: String5,
        indoor: NullableNumber2,
        predicted: NullableNumber2,
        offset: optional2(NullableNumber2),
      }),
    ),
  ),
});
var decodeOverview = decodeUnknownOption2(Overview);
function followOverview(
  connection,
  language,
  onUpdate,
  { historyHours = 0, entryId } = {},
) {
  const message = {
    type: "kompromiss/overview",
    language,
    ...(historyHours > 0 && { history_hours: historyHours }),
    ...(entryId && { entry_id: entryId }),
  };
  const follow = () =>
    subscription(connection, message, (reply) => {
      onUpdate(getOrNull(decodeOverview(reply)));
    }).pipe(
      andThen2(never2),
      scoped2,
      tapError2(() => sync2(() => onUpdate(null))),
      retry2({ schedule: backoff, while: (error) => error.transient }),
      ignore2,
      runFork2,
    );
  let fiber2 = follow();
  const reconnected = () => {
    runFork2(interrupt2(fiber2));
    fiber2 = follow();
  };
  connection.addEventListener("ready", reconnected);
  return () => {
    connection.removeEventListener("ready", reconnected);
    runFork2(interrupt2(fiber2));
  };
}
function direction(offset) {
  if (offset === null || Math.abs(offset) <= THRESHOLD) {
    return "same";
  }
  return offset > 0 ? "less" : "more";
}
function series(plan, pick) {
  const points = [];
  for (const step of plan) {
    const value = pick(step);
    const start = Date.parse(step.start);
    const end = Date.parse(step.end);
    if (value !== null && Number.isFinite(start) && Number.isFinite(end)) {
      points.push({ start, end, value });
    }
  }
  return points;
}
function upcoming(points, now, hours) {
  const until = now + hours * 36e5;
  return points.filter((point) => point.end > now && point.start < until);
}
function recent(points, now, hours) {
  const since = now - hours * 36e5;
  return points.filter((point) => point.end > since && point.start < now);
}
function gapScale(outdoor, sent) {
  const low = Math.min(outdoor, sent);
  const high = Math.max(outdoor, sent);
  const margin = Math.max(4, (high - low) * 0.75);
  const from = low - margin;
  const span = high + margin - from;
  const position = (value) => ((value - from) / span) * 100;
  return { outdoor: position(outdoor), sent: position(sent) };
}

// custom_components/kompromiss/frontend/src/lib/format.ts
var MINUS = "\u2212";
function formatNumber(value, locale, digits = 1) {
  if (value === null || value === void 0 || !Number.isFinite(value)) {
    return "\u2013";
  }
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const text2 = formatter.format(Math.abs(value));
  return value < 0 && text2 !== formatter.format(0)
    ? `${MINUS}${text2}`
    : text2;
}
function formatTemperature(value, locale) {
  return `${formatNumber(value, locale, 1)}\xA0\xB0C`;
}
function formatClock(time, locale, hour12, seconds = false) {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
  };
  if (seconds) {
    options.second = "2-digit";
  }
  if (hour12 !== void 0) {
    options.hour12 = hour12;
  }
  return new Intl.DateTimeFormat(locale, options).format(new Date(time));
}
function hour12Preference(timeFormat) {
  if (timeFormat === "12") {
    return true;
  }
  return timeFormat === "24" ? false : void 0;
}

// custom_components/kompromiss/frontend/src/lib/components/OutdoorGap.svelte
var root = from_html(
  `<p class="kc-gap-label"><span class="kc-gap-value"> </span> <span class="kc-gap-caption"> </span></p>`,
);
var root_1 = from_html(`<!> <!>`, 1);
var root_2 = from_html(
  `<div class="kc-gap"><div class="kc-gap-track" aria-hidden="true"><span class="kc-gap-band"></span> <span class="kc-gap-mark" data-kind="outdoor"></span> <span class="kc-gap-mark" data-kind="sent"></span></div> <div class="kc-gap-labels"><!></div></div>`,
);
function OutdoorGap($$anchor, $$props) {
  push($$props, true);
  const label = ($$anchor2, kind = noop, value = noop, onRight = noop) => {
    var p = root();
    var span = child(p);
    var text2 = only_child(span, true);
    var span_1 = sibling(span, 2);
    var text_1 = only_child(span_1, true);
    reset(p);
    template_effect(
      ($0, $1) => {
        set_attribute2(p, "data-kind", kind());
        set_attribute2(p, "data-side", onRight() ? "right" : "left");
        set_text(text2, $0);
        set_text(text_1, $1);
      },
      [
        () => formatTemperature(value(), $$props.locale),
        () => $$props.t(kind() === "outdoor" ? "card_outdoor" : "card_sent"),
      ],
    );
    append($$anchor2, p);
  };
  const scale = user_derived(() => gapScale($$props.outdoor, $$props.sent));
  const left = user_derived(() =>
    Math.min(get(scale).outdoor, get(scale).sent),
  );
  const right = user_derived(() =>
    Math.max(get(scale).outdoor, get(scale).sent),
  );
  const sentOnRight = user_derived(() => $$props.mode === "less");
  var div = root_2();
  var div_1 = child(div);
  var span_2 = child(div_1);
  var span_3 = sibling(span_2, 2);
  var span_4 = sibling(span_3, 2);
  reset(div_1);
  var div_2 = sibling(div_1, 2);
  var node = child(div_2);
  {
    var consequent = ($$anchor2) => {
      var fragment = root_1();
      var node_1 = first_child(fragment);
      label(
        node_1,
        () => "outdoor",
        () => $$props.outdoor,
        () => false,
      );
      var node_2 = sibling(node_1, 2);
      label(
        node_2,
        () => "sent",
        () => $$props.sent,
        () => true,
      );
      append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var fragment_1 = root_1();
      var node_3 = first_child(fragment_1);
      label(
        node_3,
        () => "sent",
        () => $$props.sent,
        () => false,
      );
      var node_4 = sibling(node_3, 2);
      label(
        node_4,
        () => "outdoor",
        () => $$props.outdoor,
        () => true,
      );
      append($$anchor2, fragment_1);
    };
    if_block(node, ($$render) => {
      if (get(sentOnRight)) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  reset(div_2);
  reset(div);
  template_effect(() => {
    set_attribute2(div, "data-mode", $$props.mode);
    set_style(span_2, `left: ${get(left)}%; width: ${get(right) - get(left)}%`);
    set_style(span_3, `left: ${get(scale).outdoor}%`);
    set_style(span_4, `left: ${get(scale).sent}%`);
    set_style(
      div_2,
      `grid-template-columns: minmax(min-content, ${get(left)}%) 1fr minmax(min-content, ${100 - get(right)}%)`,
    );
  });
  append($$anchor, div);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/chart.ts
var HOUR = 36e5;
function usualSpacing(starts) {
  const counts = /* @__PURE__ */ new Map();
  for (const [index2, start] of starts.entries()) {
    const next2 = starts[index2 + 1];
    if (next2 === void 0 || next2 <= start) {
      continue;
    }
    counts.set(next2 - start, (counts.get(next2 - start) ?? 0) + 1);
  }
  const [usual] = [...counts].toSorted(
    ([, fewer], [, more]) => more - fewer,
  )[0] ?? [HOUR];
  return usual;
}
function priceSegments(prices, windowStart, windowEnd) {
  const result2 = [];
  const usual = usualSpacing(prices.map((point) => Date.parse(point.start)));
  for (const [index2, point] of prices.entries()) {
    const start = Date.parse(point.start);
    const next2 = prices[index2 + 1];
    let end = start + usual;
    if (point.end) {
      end = Date.parse(point.end);
    } else if (next2) {
      end = Date.parse(next2.start);
    }
    if (end <= windowStart || start >= windowEnd) {
      continue;
    }
    result2.push({
      start: Math.max(start, windowStart),
      end: Math.min(end, windowEnd),
      value: point.price,
    });
  }
  return result2;
}
function timeWeightedMean(items) {
  let total = 0;
  let duration = 0;
  for (const item of items) {
    if (item.value === null || item.end <= item.start) {
      continue;
    }
    total += item.value * (item.end - item.start);
    duration += item.end - item.start;
  }
  return duration > 0 ? total / duration : null;
}

// custom_components/kompromiss/frontend/src/lib/components/PlanStrip.svelte
var root2 = from_svg(`<clipPath><rect x="0" width="100"></rect></clipPath>`);
var root_12 = from_svg(
  `<rect class="kc-plan-past" x="0" y="0"></rect><line class="kc-plan-now" y1="0"></line>`,
  1,
);
var root_22 = from_svg(
  `<g><path class="kc-plan-area"></path><path class="kc-plan-step"></path></g>`,
);
var root_3 = from_svg(
  `<!><line class="kc-plan-average" x1="0" x2="100"></line>`,
  1,
);
var root_4 = from_html(`<span> </span>`);
var root_5 = from_html(`<li><span></span> </li>`);
var root_6 = from_html(
  `<figure class="kc-plan"><svg preserveAspectRatio="none" role="img"><defs></defs><!><line class="kc-plan-zero" x1="0" x2="100"></line><!><!></svg> <div class="kc-plan-ticks" aria-hidden="true"></div> <ul class="kc-plan-legend" aria-hidden="true"></ul></figure>`,
);
function PlanStrip($$anchor, $$props) {
  const uid2 = props_id();
  push($$props, true);
  let past = prop($$props, "past", 19, () => []),
    pastHours = prop($$props, "pastHours", 3, 0);
  const OFFSET_TOP = 2;
  const OFFSET_BOTTOM = 30;
  const PRICE_TOP = 38;
  const PRICE_BOTTOM = 56;
  const end = user_derived(() =>
    Math.min(
      $$props.now + $$props.hours * 36e5,
      Math.max(
        ...$$props.offsets.map((point) => point.end),
        $$props.now + 36e5,
      ),
    ),
  );
  const begin = user_derived(() =>
    past().length > 0 && pastHours() > 0
      ? $$props.now - pastHours() * 36e5
      : $$props.now,
  );
  function x(time) {
    return (
      ((Math.min(Math.max(time, get(begin)), get(end)) - get(begin)) /
        (get(end) - get(begin))) *
      100
    );
  }
  const nowAt = user_derived(() => x($$props.now));
  const steps = user_derived(() => [
    ...past()
      .filter((point) => point.start < $$props.now)
      .map((point) => ({ ...point, end: Math.min(point.end, $$props.now) })),
    ...$$props.offsets
      .filter((point) => point.end > $$props.now)
      .map((point) => ({
        ...point,
        start: Math.max(point.start, $$props.now),
      })),
  ]);
  const reach = user_derived(
    () =>
      Math.max(2, ...get(steps).map((point) => Math.abs(point.value))) * 1.1,
  );
  const zero2 = (OFFSET_TOP + OFFSET_BOTTOM) / 2;
  function offsetY(value) {
    return zero2 - (value / get(reach)) * (zero2 - OFFSET_TOP);
  }
  function trace2(points, level, base) {
    let line = "";
    let area = "";
    let previous;
    for (const point of points) {
      const left = x(point.start);
      const right = x(point.end);
      const top = level(point.value);
      if (previous === point.start) {
        line += `V${top}H${right}`;
        area += `V${top}H${right}`;
      } else {
        if (area) {
          area += `V${base}Z`;
        }
        line += `M${left} ${top}H${right}`;
        area += `M${left} ${base}V${top}H${right}`;
      }
      previous = point.end;
    }
    return { line, area: area ? `${area}V${base}Z` : "" };
  }
  const offsetTrace = user_derived(() => trace2(get(steps), offsetY, zero2));
  const priceShown = user_derived(() =>
    $$props.prices
      .filter((point) => point.end > get(begin) && point.start < get(end))
      .map((point) => ({
        ...point,
        start: Math.max(point.start, get(begin)),
        end: Math.min(point.end, get(end)),
      })),
  );
  const average = user_derived(() => timeWeightedMean(get(priceShown)));
  const priceLevel = user_derived(() => {
    const values = get(priceShown).map((point) => point.value);
    const low = Math.min(...values);
    const spread = Math.max(...values) - low || 1;
    return (value) =>
      PRICE_BOTTOM - ((value - low) / spread) * (PRICE_BOTTOM - PRICE_TOP);
  });
  const averageY = user_derived(() =>
    get(average) === null ? null : get(priceLevel)(get(average)),
  );
  const priceTrace = user_derived(() => {
    return get(averageY) === null
      ? null
      : trace2(get(priceShown), get(priceLevel), get(averageY));
  });
  const hasPrices = user_derived(() => get(priceTrace) !== null);
  const height = user_derived(
    () => (get(hasPrices) ? PRICE_BOTTOM : OFFSET_BOTTOM) + 2,
  );
  const halves = user_derived(() => [
    { id: `${uid2}-less`, class: "kc-plan-less", y: 0, height: zero2 },
    {
      id: `${uid2}-more`,
      class: "kc-plan-more",
      y: zero2,
      height: OFFSET_BOTTOM + 2 - zero2,
    },
  ]);
  const priceHalves = user_derived(() =>
    get(averageY) === null
      ? []
      : [
          {
            id: `${uid2}-dear`,
            class: "kc-plan-dear",
            y: PRICE_TOP - 2,
            height: get(averageY) - PRICE_TOP + 2,
          },
          {
            id: `${uid2}-cheap`,
            class: "kc-plan-cheap",
            y: get(averageY),
            height: PRICE_BOTTOM + 2 - get(averageY),
          },
        ],
  );
  const ticks = user_derived(() => {
    const last = {
      at: 100,
      align: "end",
      text: formatClock(get(end), $$props.locale, $$props.hour12),
    };
    if (get(begin) === $$props.now) {
      return [
        { at: 0, align: "start", text: $$props.t("card_now") },
        {
          at: 50,
          align: "middle",
          text: formatClock(
            ($$props.now + get(end)) / 2,
            $$props.locale,
            $$props.hour12,
          ),
        },
        last,
      ];
    }
    const ticks2 = [
      {
        at: get(nowAt),
        align: "middle",
        text: $$props.t("card_now"),
      },
      last,
    ];
    return get(nowAt) > 18
      ? [
          {
            at: 0,
            align: "start",
            text: formatClock(get(begin), $$props.locale, $$props.hour12),
          },
          ...ticks2,
        ]
      : ticks2;
  });
  const legend = user_derived(() => [
    { kind: "more", text: $$props.t("series_more") },
    { kind: "less", text: $$props.t("series_less") },
    ...(get(hasPrices)
      ? [
          { kind: "dear", text: $$props.t("series_price_dear") },
          { kind: "cheap", text: $$props.t("series_price_cheap") },
        ]
      : []),
  ]);
  const label = user_derived(() =>
    [
      $$props.t(
        get(hasPrices) ? "card_chart_label_prices" : "card_chart_label",
        { hours: $$props.hours },
      ),
      get(begin) === $$props.now
        ? ""
        : $$props.t("card_chart_past", { past: pastHours() }),
    ]
      .join(" ")
      .trim(),
  );
  var figure = root_6();
  var svg = child(figure);
  var defs = child(svg);
  each(
    defs,
    21,
    () => [...get(halves), ...get(priceHalves)],
    (half) => half.id,
    ($$anchor2, half) => {
      var clipPath = root2();
      var rect = only_child(clipPath);
      template_effect(
        ($0) => {
          set_attribute2(clipPath, "id", get(half).id);
          set_attribute2(rect, "y", get(half).y);
          set_attribute2(rect, "height", $0);
        },
        [() => Math.max(get(half).height, 0)],
      );
      append($$anchor2, clipPath);
    },
  );
  reset(defs);
  var node = sibling(defs);
  {
    var consequent = ($$anchor2) => {
      var fragment = root_12();
      var rect_1 = first_child(fragment);
      var line_1 = sibling(rect_1);
      template_effect(() => {
        set_attribute2(rect_1, "width", get(nowAt));
        set_attribute2(rect_1, "height", get(height));
        set_attribute2(line_1, "x1", get(nowAt));
        set_attribute2(line_1, "x2", get(nowAt));
        set_attribute2(line_1, "y2", get(height));
      });
      append($$anchor2, fragment);
    };
    if_block(node, ($$render) => {
      if (get(begin) !== $$props.now) $$render(consequent);
    });
  }
  var line_2 = sibling(node);
  set_attribute2(line_2, "y1", zero2);
  set_attribute2(line_2, "y2", zero2);
  var node_1 = sibling(line_2);
  each(
    node_1,
    17,
    () => get(halves),
    (half) => half.id,
    ($$anchor2, half) => {
      var g = root_22();
      var path = child(g);
      var path_1 = sibling(path);
      reset(g);
      template_effect(() => {
        set_class(g, 0, clsx2(get(half).class));
        set_attribute2(g, "clip-path", `url(#${get(half).id})`);
        set_attribute2(path, "d", get(offsetTrace).area);
        set_attribute2(path_1, "d", get(offsetTrace).line);
      });
      append($$anchor2, g);
    },
  );
  var node_2 = sibling(node_1);
  {
    var consequent_1 = ($$anchor2) => {
      var fragment_1 = root_3();
      var node_3 = first_child(fragment_1);
      each(
        node_3,
        17,
        () => get(priceHalves),
        (half) => half.id,
        ($$anchor3, half) => {
          var g_1 = root_22();
          var path_2 = child(g_1);
          var path_3 = sibling(path_2);
          reset(g_1);
          template_effect(() => {
            set_class(g_1, 0, clsx2(get(half).class));
            set_attribute2(g_1, "clip-path", `url(#${get(half).id})`);
            set_attribute2(path_2, "d", get(priceTrace).area);
            set_attribute2(path_3, "d", get(priceTrace).line);
          });
          append($$anchor3, g_1);
        },
      );
      var line_3 = sibling(node_3);
      template_effect(() => {
        set_attribute2(line_3, "y1", get(averageY));
        set_attribute2(line_3, "y2", get(averageY));
      });
      append($$anchor2, fragment_1);
    };
    if_block(node_2, ($$render) => {
      if (get(priceTrace) && get(averageY) !== null) $$render(consequent_1);
    });
  }
  reset(svg);
  var div = sibling(svg, 2);
  each(
    div,
    21,
    () => get(ticks),
    (tick2) => tick2.at,
    ($$anchor2, tick2) => {
      var span = root_4();
      var text2 = only_child(span, true);
      template_effect(() => {
        set_attribute2(span, "data-align", get(tick2).align);
        set_style(span, `left: ${get(tick2).at}%`);
        set_text(text2, get(tick2).text);
      });
      append($$anchor2, span);
    },
  );
  reset(div);
  var ul = sibling(div, 2);
  each(
    ul,
    21,
    () => get(legend),
    (item) => item.kind,
    ($$anchor2, item) => {
      var li = root_5();
      var text_1 = sibling(child(li), 1, true);
      reset(li);
      template_effect(() => {
        set_attribute2(li, "data-kind", get(item).kind);
        set_text(text_1, get(item).text);
      });
      append($$anchor2, li);
    },
  );
  reset(ul);
  reset(figure);
  template_effect(() => {
    set_attribute2(svg, "viewBox", `0 0 100 ${get(height)}`);
    set_attribute2(svg, "data-prices", get(hasPrices));
    set_attribute2(svg, "aria-label", get(label));
  });
  append($$anchor, figure);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/i18n/en.json
var en_default = {
  title: "Kompromiss",
  back: "Back",
  view_forecast: "Forecast",
  view_cost: "Cost",
  view_settings: "Settings",
  entry: "Heat pump",
  loading: "Loading",
  connection_lost: "Lost the connection to Home Assistant. Reconnecting.",
  load_failed: "Could not load Kompromiss: {error}",
  panel_updated: "Kompromiss was updated. Reload to use the new version.",
  panel_reload: "Reload page",
  no_entries:
    "Kompromiss is not set up yet. Add it under Settings, Devices & services.",
  hero_colder: "Boosting the heat pump by {offset}.",
  hero_warmer: "Holding back the heat pump by {offset}.",
  hero_paused: "Paused. The heat pump runs on its own heat curve.",
  hero_same: "Heating as usual.",
  hero_indoor: "Indoors {indoor}, target {target}.",
  vote_title: "Indoor sensors",
  vote_minimum: "Lowest allowed",
  vote_maximum: "Highest allowed",
  vote_below: "Below the lowest allowed",
  vote_cold_rooms:
    "Below the lowest allowed for over 30 minutes: {rooms}. No holding back until every room is above {recovered}.",
  vote_two:
    "With two sensors this is their average. A third stops one warm room from pulling it up.",
  vote_missing: "No reading",
  outdoor_vote_title: "Outdoor sensors",
  outdoor_vote_two:
    "With two sensors this is their average. A third stops one sunny wall from pulling it up.",
  outdoor_vote_warmer: "Warmer than the others",
  outdoor_vote_colder: "Colder than the others",
  outdoor_vote_forecast: "Forecast",
  setup_title: "Choose your temperature sensors",
  setup_outdoor_question: "Outdoor sensors",
  setup_outdoor_help:
    "In the shade, away from sunny walls. The heat pump's own sensor works if Home Assistant can read it. With three or more, one sensor in the sun cannot turn down the heat.",
  setup_indoor_question: "Indoor sensors",
  setup_indoor_help:
    "Rooms you use. With three or more, one room warmed by sun or a fire cannot turn down the whole house.",
  setup_search: "Search by name, room or ID",
  setup_no_match: "No sensor matches the search.",
  setup_no_sensors:
    "Home Assistant has no temperature sensors. Add one, then come back.",
  setup_load_failed: "Could not load the sensors: {error}",
  setup_start: "Start planning",
  setup_change: "Change",
  setup_next: "Next",
  setup_error_same_sensor: "An outdoor sensor cannot also be an indoor sensor.",
  setup_error_not_a_sensor: "That sensor no longer reports a temperature.",
  setup_error_sensor_required:
    "Choose at least one outdoor sensor and one indoor sensor.",
  checklist_title: "Waiting for the first plan",
  step_outdoor_sensor: "Outdoor temperature",
  step_indoor_sensor: "Indoor temperature",
  step_prices: "Electricity prices from {source}",
  step_plan: "First plan",
  phase_done: "Done",
  phase_current: "In progress",
  phase_failed: "Failed",
  phase_pending: "Not started",
  sensor_loading: "Loading.",
  sensor_unavailable: "Unavailable.",
  sensor_unknown: "No reading yet.",
  sensor_not_numeric: 'Reports "{state}", not a temperature.',
  sensor_missing: "No such entity.",
  prices_waiting: "Fetching.",
  prices_failed: "Could not fetch prices: {error}",
  prices_empty: "{source} has no price for now.",
  prices_done: "{hours} hours ahead",
  retry_on_change: "Retries when a temperature changes.",
  plan_waiting: "Calculating.",
  plan_failed: "The planner failed: {error}",
  plan_failed_hint: "Check the settings, or the Home Assistant log.",
  simulation_note:
    "Kompromiss is experimental and controls your heat pump at your own risk. Keep an eye on the indoor temperature, especially in cold weather.",
  output_note_fallback:
    "No new plan, so the device has the real outdoor temperature, {value}.",
  output_note_moving:
    "No new plan, so the device is moving to the real outdoor temperature, {outdoor}. It now has {value}.",
  supply_note_catching_up: "{water} is {measured}, on its way to {expected}.",
  supply_note_warmer:
    "{water} is {measured}, warmer than the {expected} the heat curve gives. Hot water, or a heat curve that differs from Settings.",
  supply_note_colder:
    "{water} is {measured}, colder than the {expected} the heat curve gives. Defrosting, at its limit or in summer mode.",
  water_supply: "The supply water",
  water_return: "The return water",
  prices_missing_plan:
    "No electricity prices, so the plan aims for comfort until they return.",
  prices_wait_for_confidence:
    "Prices count once Kompromiss is confident in its plan; until then it aims for comfort.",
  chart_label: "Plan for the next {hours} hours",
  chart_hint: "Use the arrow keys to read values.",
  panel_indoor: "Indoor temperature",
  panel_projected_indoor: "Projected indoor temperature",
  panel_projected_supply: "Projected supply water temperature",
  panel_change: "Heating adjustment",
  panel_price: "Electricity price",
  panel_price_unit: "Electricity price, {currency}/kWh",
  series_planned: "Planned",
  series_target: "Target",
  series_minimum: "Lowest allowed",
  series_maximum: "Highest allowed",
  series_sent: "Simulated temperature",
  series_sent_paused: "Simulated temperature while paused",
  series_more: "Heats more",
  series_less: "Holds back",
  series_none: "No change",
  series_heat: "Heat",
  series_price: "Price",
  series_price_dear: "Dearer than average",
  series_price_average: "Average {value}",
  series_price_cheap: "Cheaper than average",
  series_emitter: "Radiators or floor",
  series_supply: "Supply water",
  panel_supply: "Supply water temperature",
  series_heat_curve: "Heat curve",
  series_supply_measured: "Supply water, measured",
  series_supply_curve: "Supply water, heat curve",
  series_return: "Return",
  series_return_measured: "Return water, measured",
  series_heat_pump_setpoint: "Heat pump setpoint",
  chart_label_history:
    "The last {past} hours and the plan for the next {hours}",
  history_failed: "Could not load the history: {error}",
  series_measured: "Measured",
  series_indoor_forecast: "Forecast from {lead} h earlier",
  series_miss_area: "Difference",
  series_assumed: "Assumed by the plan",
  now: "Now",
  price_off: "Price planning is off.",
  price_missing: "No prices yet.",
  table_show: "Show as table",
  table_time: "Time",
  save: "Save changes",
  saving: "Saving",
  saved: "Saved",
  discard: "Discard",
  unsaved: "{count} unsaved changes",
  unsaved_one: "1 unsaved change",
  save_failed: "Could not save: {error}",
  default_value: "Default {value}",
  error_required: "Enter a value.",
  error_not_a_number: "Enter a number.",
  error_whole_number: "Enter a whole number.",
  error_too_low: "Enter {minimum} or more.",
  error_too_high: "Enter {maximum} or less.",
  error_minimum_above_target: "Must be at or below the target.",
  error_maximum_below_target: "Must be at or above the target.",
  error_lowest_above_highest:
    "Must be below the highest simulated temperature.",
  error_supply_limit_above_highest:
    "The heat curve needs warmer water than this even at the highest simulated temperature. Raise it or check the heat curve.",
  error_not_a_sensor: "That sensor does not report a temperature.",
  error_no_such_entity: "No such entity.",
  group_sensors: "Temperature sensors",
  group_output: "Heat pump input",
  group_output_help:
    "The device standing in for the heat pump's outdoor sensor, such as an Ohmigo Ohm on WiFi.",
  output_entity: "Device",
  output_entity_help:
    "Set after every plan. Without a plan, or when Home Assistant stops, it gets the real outdoor temperature. Leave empty to send nothing.",
  output_switch: "Active switch",
  output_switch_help:
    "Optional. A switch that must be on for the device to pass the temperature on, such as the Ohmigo's relay (on is Active, off is Bypass). Kompromiss turns it on with every temperature it sends, so the device's safety timer falls back to Bypass only if Home Assistant stops. Pausing Kompromiss turns it off, and the heat pump reads its own sensor. Filled in from the device when it has one switch.",
  reported_temperature_sensor: "Heat pump's outdoor reading",
  reported_temperature_sensor_help:
    "Optional. Kompromiss warns if it differs from the simulated temperature by more than 1 \xB0C for 10 minutes.",
  outdoor_temperature_sensor: "Outdoor sensors",
  outdoor_temperature_sensor_help:
    "In the shade, away from sunny walls. The plan follows their middle reading, so with three or more one sensor in the sun cannot pull it up.",
  indoor_temperature_sensor: "Indoor sensors",
  indoor_temperature_sensor_help:
    "The plan keeps their middle reading near the target. With three or more, one warm room cannot pull it up.",
  indoor_add: "Add an indoor sensor",
  outdoor_add: "Add an outdoor sensor",
  indoor_remove: "Remove {name}",
  indoor_rename: "Rename {name}",
  indoor_rename_short: "Rename",
  indoor_name: "Name shown in Kompromiss for {entity}",
  indoor_name_hint: "Empty uses the name from Home Assistant.",
  indoor_remove_short: "Remove",
  error_sensor_required:
    "Planning needs at least one sensor outside and one indoors.",
  error_same_sensor: "An outdoor sensor is in this list.",
  group_comfort: "Comfort",
  group_price: "Electricity price",
  group_heat_pump: "Heat pump",
  group_heat_pump_help: "Copy these from the heat pump's own settings.",
  group_building: "House model",
  group_building_help: "Learned from the house's history.",
  group_optimizer: "Planner",
  target_temperature: "Target",
  minimum_indoor_temperature: "Lowest allowed",
  minimum_indoor_temperature_help:
    "Applies to every room with a sensor. If one stays below for 30 minutes, the plan stops holding back until it is warm again.",
  maximum_indoor_temperature: "Highest allowed",
  electricity_price_enabled: "Plan around electricity prices",
  electricity_price_source: "Price source",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Price sensors",
  price_source: "Prices in {currency} per kWh.",
  price_source_choose: "Choose a price source",
  price_source_missing:
    "Set up the official Nord Pool or Tibber integration, or a price sensor such as Nordpool from HACS or Energi Data Service.",
  sensor_none: "None",
  supply_temperature_sensor: "Supply water sensor",
  supply_temperature_sensor_help:
    "Recommended. On the water out to the radiators or floor. Kompromiss learns the heat pump's real curve from it, and prefers it when a return sensor is also set.",
  return_temperature_sensor: "Return water sensor",
  return_temperature_sensor_help:
    "Optional. On the water coming back to the heat pump. Without a supply water sensor, Kompromiss learns from this one. With both, it only helps spot when the heat pump makes hot water.",
  heating_setpoint_sensor: "Heat pump's heating setpoint",
  heating_setpoint_sensor_help:
    "Optional. The supply temperature the heat pump aims for, often called heating setpoint or calculated supply temperature. Tells a heat pump at its limit from one that ignores the simulated temperature.",
  heat_curve: "Heat curve",
  heat_curve_axes: "Supply water against outdoor temperature, \xB0C.",
  heat_curve_range: "Shaded: the range of simulated temperatures.",
  heat_curve_supply_limit:
    "Dashed: the warmest supply water. No simulated temperature is colder than {coldest} \xB0C unless the real outdoor temperature is colder.",
  heat_curve_measured:
    "Dot: the measured supply water, {supply} \xB0C, at {sent} \xB0C simulated.",
  heat_curve_slope: "Heat curve slope",
  heat_curve_slope_help:
    "Degrees warmer water per degree colder outside, as a negative number.",
  heat_curve_intercept: "Heat curve at 0 \xB0C",
  maximum_supply_temperature: "Warmest supply water",
  maximum_supply_temperature_help:
    "The warmest the heat pump makes without its electric add-on heater. The plan never counts on heat beyond it.",
  lowest_simulated_temperature: "Lowest simulated temperature",
  highest_simulated_temperature: "Highest simulated temperature",
  highest_simulated_temperature_help:
    "Below the heat pump's summer mode limit, so the circulation pump keeps running.",
  prediction_horizon: "Steps to plan ahead",
  prediction_horizon_help: "64 steps of 15 minutes is 16 hours.",
  time_step: "Step length",
  outdoor_ramp_limit: "Largest change per step",
  card_description:
    "What Kompromiss tells the heat pump, and its plan for the next hours.",
  card_less: "Holding back the heat pump by {offset}",
  card_more: "Boosting the heat pump by {offset}",
  card_same: "Heating as usual",
  card_same_detail:
    "The heat pump gets the real outdoor temperature, {actual}.",
  card_paused: "Paused",
  card_paused_detail:
    "The heat pump gets the real outdoor temperature and runs on its own heat curve.",
  card_waiting: "Waiting",
  card_setup: "Not set up yet",
  card_error: "Needs attention",
  card_missing: "Kompromiss is not running",
  card_missing_detail:
    "Its entities are missing or unavailable. Check that the integration is running.",
  card_outdoor: "outdoors",
  card_sent: "simulated",
  card_planning_only:
    "No device chosen, so the heat pump does not get this plan.",
  card_now: "Now",
  card_open: "Open Kompromiss",
  card_chart_label: "Planned heating adjustment for the next {hours} hours",
  card_chart_label_prices:
    "Planned heating adjustment and electricity price for the next {hours} hours",
  card_chart_past:
    "Before now: the adjustment sent over the last {past} hours.",
  card_history_close:
    "Over the last {hours} hours, indoors stayed within {error} of the 3-hour forecast.",
  group_weather: "Weather forecast",
  group_weather_help:
    "Optional. Without a forecast the plan assumes the outdoor temperature stays put.",
  weather_entity: "Weather",
  weather_entity_help:
    "A weather entity with an hourly forecast, such as Met.no or SMHI.",
  weather_updated: "Forecast fetched at {time}.",
  weather_waiting: "Fetching the forecast.",
  weather_failed:
    "No forecast, so the plan assumes the outdoor temperature stays put: {error}",
  error_no_hourly_forecast: "That weather entity has no hourly forecast.",
  series_forecast: "Forecast outdoors",
  series_outdoors: "Outdoors",
  tooltip_forecast: "{time} forecast",
  panel_outdoor_sent: "Outdoor forecast and simulated temperature",
  panel_outdoor_and_sent: "Outdoor and simulated temperature",
  learning_probing:
    "Learning: nudging the heat up and down to see how the house responds.",
  savings: "Comfort or savings",
  savings_help:
    "Towards savings, the house swings around the target within the allowed range to heat when electricity is cheap, as far as Kompromiss is confident in its plan. The average stays at the target.",
  savings_low: "Comfort",
  savings_high: "Savings",
  learning_gate: "Grow into control",
  learning_gate_help:
    "Start near the heat pump's own curve and widen the range as the forecasts prove right. Off gives full control at once.",
  learned_model: "Learned thermal model",
  learned_times: "Time constants",
  learned_time_heating: "Heating system",
  learned_time_rooms: "Rooms",
  learned_hours: "{hours} h",
  learned_addon: "Add-on heater",
  learned_addon_now: "Now",
  learned_addon_stages: "{on} of {of} stages on",
  learned_addon_heat: "Heat",
  learned_addon_gain: "+{gain} \xB0C supply per stage",
  learned_addon_hours: "Learning: {have} of {need} h with it on",
  learned_addon_none: "Nothing beyond the heat curve",
  learned_addon_starts: "Starts above",
  learned_addon_knee: "{supply} \xB0C supply, then {watts} W more per \xB0C",
  learned_addon_kept: "Kept from earlier, not seen lately",
  learned_addon_power: "Power",
  learned_addon_source: "Known from",
  learned_addon_source_entity: "Its entities",
  learned_addon_source_power: "Steps in the power",
  learned_addon_kw: "{kw} kW",
  learned_addon_heater: "{name}: {power}",
  learned_addon_unseen: "not learned yet",
  learned_compressor: "Compressor",
  learned_compressor_now: "Now",
  learned_compressor_heat: "Heat",
  learned_compressor_weight: "{value} % of the heat stops with it",
  learned_compressor_hours: "Learning: {have} of {need} h with it stopped",
  learned_compressor_none: "The heat does not follow it",
  learned_compressor_plan: "Plan",
  learned_compressor_share: "Expects {value} % running, as over the last day",
  learned_confidence: "Confidence",
  learned_percent: "{value} %",
  learned_clear: "Forget and start over",
  learned_failed: "Could not clear: {error}",
  savings_value: "{value} % towards savings",
  learned_progress: "Still to learn",
  learned_step_history: "History",
  learned_step_variation: "Varied heating",
  learned_step_fit: "Fitted to this house",
  learned_step_forecasts: "Forecasts checked",
  learned_step_error: "Forecasts close enough",
  learned_history_left: "{have} of {need} h, about {left} h left.",
  learned_variation_left:
    "The simulated temperature varied {have} of {need} \xB0C over the last two days.",
  learned_variation_probing: "Nudging the heat up and down to get there.",
  learned_fit_next: "Next fit at {time}.",
  learned_fit_rejected:
    "The typical house still forecasts better. Next try at {time}.",
  learned_forecasts_left: "{have} of {need}, about {left} h left.",
  learned_error_left:
    "Off by {have} \xB0C on average six hours ahead. {need} \xB0C earns full confidence.",
  learned_error_waiting: "Not checked yet.",
  learned_clear_title: "Forget what was learned?",
  learned_clear_text:
    "Kompromiss drops the fitted house model and supply curve and plans from a typical house. The history stays, and the next fit learns from it again.",
  learned_clear_confirm: "Forget",
  cancel: "Cancel",
  hot_water_tank_sensor: "Hot water tank sensor",
  hot_water_tank_sensor_help:
    "Optional. A temperature sensor in the hot water tank. While it warms, Kompromiss knows the heat pump is making hot water and not heating the house, with or without a supply water sensor.",
  power_sensors: "Heat pump power",
  power_sensors_help:
    "Optional. The heat pump's electric power: one sensor, or one per phase as on a Shelly 3EM, added together. Kompromiss learns how much electricity the heat pump uses for its heat in different weather, plans with it and shows the saving in money.",
  power_add: "Add a power sensor",
  error_not_a_power_sensor: "That sensor does not report power.",
  addon_heaters: "Add-on heater",
  addon_heaters_help:
    "Optional. Switches or binary sensors that are on while the heat pump's electric add-on heater runs, one per stage. Kompromiss learns how much heat the add-on adds so it does not mistake it for the house, and leaves it out of the heat pump's electricity. With them set, they alone say when the add-on runs, and the power sensor shows how much each one draws.",
  addon_add: "Add an add-on heater switch",
  addon_detection: "Find the add-on heater in the power",
  addon_detection_help:
    "Without an add-on heater entity, Kompromiss looks for the heater's steps in the heat pump's power and plans around what they cost. Turn it off if a compressor that changes speed gets taken for a heater. With an entity set, only the entity counts.",
  error_not_an_on_off_entity: "That entity is not a switch or binary sensor.",
  compressor_sensor: "Compressor",
  compressor_sensor_help:
    "Optional. A binary sensor or switch that is on while the compressor runs, or a sensor with its speed in %, Hz or rpm. Kompromiss learns how much of the heat stops when the compressor stops, and does not use the time it stood still to learn the heat curve or the heat pump's electricity.",
  error_not_a_compressor_sensor:
    "That entity does not show whether the compressor runs or how fast.",
  state_on: "On",
  state_off: "Off",
  panel_power: "Heat pump power",
  series_power_measured: "Power, measured",
  series_power_planned: "Power, planned",
  series_expected: "Expected",
  series_planned_energy: "Planned, {energy} kWh",
  series_power_expected: "Power, expected",
  power_learning:
    "The plan shows power once Kompromiss has learned what the heat pump draws",
  series_tank: "Hot water tank",
  spend_paid: "Paid {price}",
  spend_average: "Daily average {price}",
  spend_plot: "Energy used at each price",
  spend_tip_energy: "used, {share} % of the heating",
  spend_tip_hours: "at this price",
  spend_unit: "{currency}/kWh",
  plan_updated: "Plan last updated {time}, took {ms} ms.",
  plan_not_updated: "No plan yet.",
  plan_next: "Next plan in {countdown}.",
  plan_next_due: "Next plan any moment.",
  problem_output_unavailable_title: "Kompromiss cannot reach the heat pump",
  problem_output_unavailable_text:
    "{entity} is unavailable, so the heat pump does not get the plan. Check that the device has power and is connected to Home Assistant.",
  problem_output_failed_title:
    "Kompromiss cannot set the heat pump's temperature",
  problem_output_failed_text:
    "Could not set {entity}, so the heat pump does not get the plan. The error was: {error}",
  problem_output_stuck_title:
    "The device does not take the temperature Kompromiss sends",
  problem_output_stuck_text:
    "{entity} shows {value} but should show {expected}, so the heat pump does not get the plan. The device may have hung. Restart it, and update its firmware if there is a newer one.",
  problem_relay_stuck_title: "The Active switch stays off",
  problem_relay_stuck_text:
    "{entity} stays off although Kompromiss turns it on, so the heat pump reads its own outdoor sensor and does not get the plan. The device may have hung. Restart it, then turn the switch on in Home Assistant and check that it stays on.",
  problem_reported_differs_title:
    "The heat pump reads the wrong outdoor temperature",
  problem_reported_differs_text:
    "The heat pump reads {value} outside but should read {expected}, so it does not get the plan. Check the wiring between the device and the heat pump's outdoor sensor input.",
  problem_not_following_title: "The heat pump is not getting the plan",
  problem_not_following_text:
    "The heat pump heats for the real outdoor temperature and runs on its own heat curve. Check that the device is connected to the heat pump's outdoor sensor input in place of the real sensor.",
  problem_heating_stopped_title:
    "The heat pump stops heating at the temperature Kompromiss sends",
  problem_heating_stopped_text:
    "The heat pump gave the house no heat for hours, starting when Kompromiss told it that it was {value} outside. It most likely switched to summer mode. Set the highest simulated temperature under Settings a few degrees below the heat pump's summer mode limit, or a few degrees below {value} if you cannot find it.",
  problem_sensor_missing_title: "A temperature sensor is missing",
  problem_sensor_missing_text:
    "{entity} does not exist, so Kompromiss cannot plan and the heat pump runs on its own heat curve. Choose another sensor under Settings.",
  problem_outdoor_sensor_silent_title: "An outdoor sensor is not reporting",
  problem_outdoor_sensor_silent_text:
    "No temperature has come from {entity} for a while. The plan follows the outdoor sensors that do report. Check the sensor's battery and connection, or remove it under Settings.",
  problem_indoor_sensor_silent_title: "An indoor sensor is not reporting",
  problem_indoor_sensor_silent_text:
    "No temperature has come from {entity} for a while. The plan follows the indoor sensors that do report. Check the sensor's battery and connection, or remove it under Settings.",
  problem_power_frozen_title: "The heat pump's power meter is stuck",
  problem_power_frozen_text:
    "{entity} has shown {watts} W for over an hour while the heat pump ran, so the meter has stopped updating. Until it works again, Kompromiss leaves those hours out of the cost of heating and out of what it learns about electricity use. Check the meter and its integration, or restart the meter.",
  problem_power_missing_title: "The heat pump's power meter gives no reading",
  problem_power_missing_text:
    "{entity} has given no reading for over an hour while the heat pump ran. Until it works again, Kompromiss leaves those hours out of the cost of heating and out of what it learns about electricity use. Check the meter and its integration, or restart the meter.",
  problem_compressor_stuck_off_title:
    "The heat pump's compressor sensor is stuck at stopped",
  problem_compressor_stuck_off_text:
    "The power meter has shown the compressor running for over 2 hours in all while {entity} said it was stopped, so the sensor has most likely stopped updating. Until it works again, Kompromiss thinks no heat came while the heat pump heated. It leaves those hours out when it learns the heat curve and the heat pump's electricity, and it plans too little compressor time. Check the sensor and its integration, or restart the integration.",
  problem_compressor_stuck_on_title:
    "The heat pump's compressor sensor is stuck at running",
  problem_compressor_stuck_on_text:
    "The power meter has shown the heat pump idle for over 2 hours in all while {entity} said the compressor ran, so the sensor has most likely stopped updating. Until it works again, Kompromiss counts heat that never came and plans too much compressor time. Check the sensor and its integration, or restart the integration.",
  problem_sensor_stuck_title: "A heat pump sensor is stuck",
  problem_sensor_stuck_text:
    "{entity} has shown the same temperature for hours, although other sensors show that it should have changed. Until it works again, Kompromiss learns from a wrong temperature. Check the sensor and its integration, or remove it under Settings.",
  problem_outdoor_sensor_frozen_title:
    "An outdoor sensor is stuck on one temperature",
  problem_outdoor_sensor_frozen_text:
    "{entity} has shown the same temperature for hours while the outdoor temperature changed. The plan leaves it out while other outdoor sensors report. Restart the sensor, or remove it under Settings.",
  problem_indoor_sensor_frozen_title:
    "An indoor sensor is stuck on one temperature",
  problem_indoor_sensor_frozen_text:
    "{entity} has shown the same temperature for a day while the other rooms changed. The plan leaves it out. Restart the sensor, or remove it under Settings.",
  problem_prices_failed_title: "Kompromiss cannot fetch electricity prices",
  problem_prices_failed_text:
    "Could not fetch electricity prices. Kompromiss plans with the prices it already has and tries again every 5 minutes. When they run out, the plan aims for comfort alone. Check the price source under Settings. The error was: {error}",
  problem_weather_failed_title: "The weather forecast is missing",
  problem_weather_failed_text:
    "Could not fetch a forecast from {entity}, so the plan assumes the outdoor temperature stays put. The error was: {error}",
  problem_weather_stale_title: "The weather forecast has stopped updating",
  problem_weather_stale_text:
    "{entity} has given the same forecast for over 24 hours, so the plan follows an old forecast. Reload the weather integration or choose another weather entity under Settings.",
  problem_plan_failed_title: "Kompromiss cannot make a plan",
  problem_plan_failed_text:
    "The heat pump runs on its own heat curve until a plan works again. The error was: {error}",
  timing_kind_day: "Day",
  timing_kind_week: "Week",
  timing_kind_month: "Month",
  timing_period: "Period",
  timing_earlier: "Earlier",
  timing_later: "Later",
  timing_today: "Today",
  timing_yesterday: "Yesterday",
  timing_week: "Week {week}",
  timing_less_day:
    "Heating cost {amount} less than if the same amount of electricity had been used evenly over the day.",
  timing_more_day:
    "Heating cost {amount} more than if the same amount of electricity had been used evenly over the day.",
  timing_same_day:
    "Heating cost as much as if the electricity had been used evenly over the day.",
  timing_less:
    "Heating cost {amount} less than if the same amount of electricity had been used evenly over each day.",
  timing_more:
    "Heating cost {amount} more than if the same amount of electricity had been used evenly over each day.",
  timing_same:
    "Heating cost as much as if the electricity had been used evenly over each day.",
  timing_none: "The heat pump used no electricity.",
  timing_day_partial:
    "Only {hours} hours of this day have both a power reading and a price.",
  timing_days_partial: "Measured on {days} of the {total} days.",
  timing_used: "Electricity used",
  timing_cost: "Cost",
  timing_paid: "Paid per kWh",
  timing_average: "At even use, per kWh",
  timing_no_power:
    "Choose the heat pump's power sensors in Settings to see what heating costs.",
  timing_open_settings: "Open settings",
  timing_no_data:
    "No quarter hour has both a power reading and a price yet. The first one counts once it ends.",
  timing_failed: "Could not load the cost: {error}",
  timing_quarters_gone:
    "Kompromiss keeps quarter hours for 30 days. Only this day's totals are left.",
  timing_price_lane: "Price, {unit}",
  timing_energy_lane: "Electricity used each quarter hour",
  timing_day_plot: "Price and electricity used in each quarter hour",
  timing_ladder_plot:
    "Each day's prices and the price paid. Choose a day to see its quarter hours.",
  timing_legend_range: "Cheapest to dearest quarter hour",
  timing_legend_average: "Day's average",
  timing_legend_paid: "Paid",
  timing_column: "paid {paid}, day's average {average}, {saved}",
  timing_column_empty: "no measurements",
  timing_stuck_unknown:
    "What heating cost is unknown, because the power meter was stuck or gave no reading.",
  timing_stuck:
    "The power meter was stuck or gave no reading for {hours} hours while the heat pump ran. Those hours are left out of the cost and the comparison.",
  timing_column_stuck: "power meter stuck",
  timing_tip_stuck: "power meter stuck for {hours} h",
  timing_tip_price: "price",
  timing_tip_used: "used",
  timing_tip_unknown: "not known, the power meter was stuck",
  timing_tip_paid: "paid",
  timing_tip_average: "day's average",
  timing_tip_less: "less than at the average",
  timing_tip_more: "more than at the average",
  timing_histogram: "Electricity used at each price",
  timing_histogram_partial:
    "Covers the last {days} days of the period. Kompromiss keeps quarter hours for 30 days.",
};

// custom_components/kompromiss/frontend/src/lib/i18n/sv.json
var sv_default = {
  title: "Kompromiss",
  back: "Tillbaka",
  view_forecast: "Prognos",
  view_cost: "Kostnad",
  view_settings: "Inst\xE4llningar",
  entry: "V\xE4rmepump",
  loading: "Laddar",
  connection_lost: "Tappade anslutningen till Home Assistant. Ansluter igen.",
  load_failed: "Kunde inte ladda Kompromiss: {error}",
  panel_updated:
    "Kompromiss har uppdaterats. Ladda om f\xF6r att anv\xE4nda den nya versionen.",
  panel_reload: "Ladda om sidan",
  no_entries:
    "Kompromiss \xE4r inte konfigurerat \xE4n. L\xE4gg till det under Inst\xE4llningar, Enheter och tj\xE4nster.",
  hero_colder: "\xD6kar v\xE4rmepumpen med {offset}.",
  hero_warmer: "H\xE5ller igen v\xE4rmepumpen med {offset}.",
  hero_paused: "Pausad. V\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva.",
  hero_same: "V\xE4rmer som vanligt.",
  hero_indoor: "Inne {indoor}, m\xE5l {target}.",
  vote_title: "Innegivare",
  vote_minimum: "L\xE4gsta till\xE5tna",
  vote_maximum: "H\xF6gsta till\xE5tna",
  vote_below: "Under l\xE4gsta till\xE5tna",
  vote_cold_rooms:
    "Under l\xE4gsta till\xE5tna i mer \xE4n 30 minuter: {rooms}. Ingen \xE5terh\xE5llning f\xF6rr\xE4n alla rum \xE4r \xF6ver {recovered}.",
  vote_two:
    "Med tv\xE5 givare \xE4r detta deras medelv\xE4rde. En tredje hindrar ett varmt rum fr\xE5n att dra upp det.",
  vote_missing: "Inget v\xE4rde",
  outdoor_vote_title: "Utegivare",
  outdoor_vote_two:
    "Med tv\xE5 givare \xE4r detta deras medelv\xE4rde. En tredje hindrar en solig v\xE4gg fr\xE5n att dra upp det.",
  outdoor_vote_warmer: "Varmare \xE4n de andra",
  outdoor_vote_colder: "Kallare \xE4n de andra",
  outdoor_vote_forecast: "Prognos",
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_outdoor_question: "Utegivare",
  setup_outdoor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. V\xE4rmepumpens egen givare fungerar om Home Assistant kan l\xE4sa den. Med tre eller fler kan inte en givare i solen s\xE4nka v\xE4rmen.",
  setup_indoor_question: "Innegivare",
  setup_indoor_help:
    "Rum som ni anv\xE4nder. Med tre eller fler kan inte ett rum som v\xE4rms av sol eller en brasa s\xE4nka v\xE4rmen i hela huset.",
  setup_search: "S\xF6k p\xE5 namn, rum eller ID",
  setup_no_match: "Ingen givare matchar s\xF6kningen.",
  setup_no_sensors:
    "Home Assistant har inga temperaturgivare. L\xE4gg till en och kom sedan tillbaka.",
  setup_load_failed: "Kunde inte l\xE4sa in givarna: {error}",
  setup_start: "B\xF6rja planera",
  setup_change: "\xC4ndra",
  setup_next: "N\xE4sta",
  setup_error_same_sensor: "En utegivare kan inte ocks\xE5 vara innegivare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur.",
  setup_error_sensor_required: "V\xE4lj minst en utegivare och en innegivare.",
  checklist_title: "V\xE4ntar p\xE5 den f\xF6rsta planen",
  step_outdoor_sensor: "Utetemperatur",
  step_indoor_sensor: "Innetemperatur",
  step_prices: "Elpriser fr\xE5n {source}",
  step_plan: "F\xF6rsta planen",
  phase_done: "Klart",
  phase_current: "P\xE5g\xE5r",
  phase_failed: "Misslyckades",
  phase_pending: "Inte p\xE5b\xF6rjat",
  sensor_loading: "Laddar.",
  sensor_unavailable: "Inte tillg\xE4nglig.",
  sensor_unknown: "Inget v\xE4rde \xE4n.",
  sensor_not_numeric: 'Rapporterar "{state}", inte en temperatur.',
  sensor_missing: "Ingen s\xE5dan entitet.",
  prices_waiting: "H\xE4mtar.",
  prices_failed: "Kunde inte h\xE4mta priser: {error}",
  prices_empty: "{source} har inget pris f\xF6r nu.",
  prices_done: "{hours} timmar fram\xE5t",
  retry_on_change: "F\xF6rs\xF6ker igen n\xE4r en temperatur \xE4ndras.",
  plan_waiting: "R\xE4knar.",
  plan_failed: "Planeraren misslyckades: {error}",
  plan_failed_hint:
    "Kontrollera inst\xE4llningarna eller Home Assistants logg.",
  simulation_note:
    "Kompromiss \xE4r experimentell och styr din v\xE4rmepump p\xE5 egen risk. H\xE5ll koll p\xE5 innetemperaturen, s\xE4rskilt n\xE4r det \xE4r kallt.",
  output_note_fallback:
    "Ingen ny plan, s\xE5 enheten har den verkliga utetemperaturen, {value}.",
  output_note_moving:
    "Ingen ny plan, s\xE5 enheten g\xE5r mot den verkliga utetemperaturen, {outdoor}. Den har nu {value}.",
  supply_note_catching_up:
    "{water} \xE4r {measured}, p\xE5 v\xE4g mot {expected}.",
  supply_note_warmer:
    "{water} \xE4r {measured}, varmare \xE4n de {expected} som v\xE4rmekurvan ger. Varmvatten, eller en v\xE4rmekurva som skiljer sig fr\xE5n Inst\xE4llningar.",
  supply_note_colder:
    "{water} \xE4r {measured}, kallare \xE4n de {expected} som v\xE4rmekurvan ger. Avfrostning, max eller sommarl\xE4ge.",
  water_supply: "Framledningen",
  water_return: "Returen",
  prices_missing_plan:
    "Inga elpriser, s\xE5 planen siktar p\xE5 komfort tills de \xE4r tillbaka.",
  prices_wait_for_confidence:
    "Priserna r\xE4knas n\xE4r Kompromiss \xE4r s\xE4ker p\xE5 sin plan; tills dess siktar den p\xE5 komfort.",
  chart_label: "Plan f\xF6r de kommande {hours} timmarna",
  chart_hint: "Anv\xE4nd piltangenterna f\xF6r att l\xE4sa v\xE4rden.",
  panel_indoor: "Innetemperatur",
  panel_projected_indoor: "Ber\xE4knad innetemperatur",
  panel_projected_supply: "Ber\xE4knad framledningstemperatur",
  panel_change: "V\xE4rmejustering",
  panel_price: "Elpris",
  panel_price_unit: "Elpris, {currency}/kWh",
  series_planned: "Planerad",
  series_target: "M\xE5l",
  series_minimum: "L\xE4gsta till\xE5tna",
  series_maximum: "H\xF6gsta till\xE5tna",
  series_sent: "Simulerad temperatur",
  series_sent_paused: "Simulerad temperatur under paus",
  series_more: "V\xE4rmer mer",
  series_less: "H\xE5ller igen",
  series_none: "Ingen \xE4ndring",
  series_heat: "V\xE4rme",
  series_price: "Pris",
  series_price_dear: "Dyrare \xE4n snittet",
  series_price_average: "Snitt {value}",
  series_price_cheap: "Billigare \xE4n snittet",
  series_emitter: "Element eller golv",
  series_supply: "Framledning",
  panel_supply: "Framledningstemperatur",
  series_heat_curve: "V\xE4rmekurva",
  series_supply_measured: "Framledning, uppm\xE4tt",
  series_supply_curve: "Framledning, v\xE4rmekurva",
  series_return: "Retur",
  series_return_measured: "Retur, uppm\xE4tt",
  series_heat_pump_setpoint: "V\xE4rmepumpens b\xF6rv\xE4rde",
  chart_label_history:
    "De senaste {past} timmarna och planen f\xF6r de kommande {hours}",
  history_failed: "Kunde inte l\xE4sa in historiken: {error}",
  series_measured: "Uppm\xE4tt",
  series_indoor_forecast: "Prognos fr\xE5n {lead} h tidigare",
  series_miss_area: "Skillnad",
  series_assumed: "Planen r\xE4knar med",
  now: "Nu",
  price_off: "Planering efter elpris \xE4r avst\xE4ngd.",
  price_missing: "Inga priser \xE4n.",
  table_show: "Visa som tabell",
  table_time: "Tid",
  save: "Spara \xE4ndringar",
  saving: "Sparar",
  saved: "Sparat",
  discard: "\xC5ngra",
  unsaved: "{count} osparade \xE4ndringar",
  unsaved_one: "1 osparad \xE4ndring",
  save_failed: "Kunde inte spara: {error}",
  default_value: "Standard {value}",
  error_required: "Ange ett v\xE4rde.",
  error_not_a_number: "Ange ett tal.",
  error_whole_number: "Ange ett heltal.",
  error_too_low: "Ange {minimum} eller mer.",
  error_too_high: "Ange {maximum} eller mindre.",
  error_minimum_above_target: "F\xE5r inte vara h\xF6gre \xE4n m\xE5let.",
  error_maximum_below_target: "F\xE5r inte vara l\xE4gre \xE4n m\xE5let.",
  error_lowest_above_highest:
    "M\xE5ste vara l\xE4gre \xE4n den h\xF6gsta simulerade temperaturen.",
  error_supply_limit_above_highest:
    "V\xE4rmekurvan beh\xF6ver varmare vatten \xE4n s\xE5 h\xE4r \xE4ven vid den h\xF6gsta simulerade temperaturen. H\xF6j v\xE4rdet eller kontrollera v\xE4rmekurvan.",
  error_not_a_sensor: "Den givaren rapporterar ingen temperatur.",
  error_no_such_entity: "Ingen s\xE5dan entitet.",
  group_sensors: "Temperaturgivare",
  group_output: "V\xE4rmepumpens givaring\xE5ng",
  group_output_help:
    "Enheten som ers\xE4tter v\xE4rmepumpens utegivare, till exempel en Ohmigo Ohm on WiFi.",
  output_entity: "Enhet",
  output_entity_help:
    "St\xE4lls in efter varje plan. Utan plan, eller n\xE4r Home Assistant st\xE4ngs av, f\xE5r den den verkliga utetemperaturen. L\xE4mna tomt f\xF6r att inte skicka n\xE5got.",
  output_switch: "Aktiv-brytare",
  output_switch_help:
    "Valfri. En brytare som m\xE5ste vara p\xE5 f\xF6r att enheten ska skicka temperaturen vidare, till exempel Ohmigons rel\xE4 (p\xE5 \xE4r Active, av \xE4r Bypass). Kompromiss sl\xE5r p\xE5 den med varje temperatur den skickar, s\xE5 att enhetens s\xE4kerhetstimer g\xE5r \xF6ver till Bypass bara om Home Assistant stannar. N\xE4r du pausar Kompromiss sl\xE5s den av, och v\xE4rmepumpen l\xE4ser sin egen givare. Fylls i fr\xE5n enheten n\xE4r den har en brytare.",
  reported_temperature_sensor: "V\xE4rmepumpens utetemperatur",
  reported_temperature_sensor_help:
    "Valfri. Kompromiss varnar om den skiljer sig mer \xE4n 1 \xB0C fr\xE5n den simulerade temperaturen i 10 minuter.",
  outdoor_temperature_sensor: "Utegivare",
  outdoor_temperature_sensor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. Planen f\xF6ljer deras mittv\xE4rde, s\xE5 med tre eller fler kan inte en givare i solen dra upp det.",
  indoor_temperature_sensor: "Innegivare",
  indoor_temperature_sensor_help:
    "Planen h\xE5ller deras mittv\xE4rde n\xE4ra m\xE5let. Med tre eller fler kan inte ett varmt rum dra upp det.",
  indoor_add: "L\xE4gg till en innegivare",
  outdoor_add: "L\xE4gg till en utegivare",
  indoor_remove: "Ta bort {name}",
  indoor_rename: "Byt namn p\xE5 {name}",
  indoor_rename_short: "Byt namn",
  indoor_name: "Namn som visas i Kompromiss f\xF6r {entity}",
  indoor_name_hint: "Tomt ger namnet fr\xE5n Home Assistant.",
  indoor_remove_short: "Ta bort",
  error_sensor_required:
    "Planeringen beh\xF6ver minst en givare ute och en inne.",
  error_same_sensor: "En utegivare finns i listan.",
  group_comfort: "Komfort",
  group_price: "Elpris",
  group_heat_pump: "V\xE4rmepump",
  group_heat_pump_help:
    "H\xE4mta v\xE4rdena fr\xE5n v\xE4rmepumpens egna inst\xE4llningar.",
  group_building: "Husmodell",
  group_building_help: "L\xE4rs in fr\xE5n husets historik.",
  group_optimizer: "Planerare",
  target_temperature: "M\xE5l",
  minimum_indoor_temperature: "L\xE4gsta till\xE5tna",
  minimum_indoor_temperature_help:
    "G\xE4ller varje rum med en givare. Ligger ett rum under i 30 minuter slutar planen h\xE5lla igen tills det \xE4r varmt igen.",
  maximum_indoor_temperature: "H\xF6gsta till\xE5tna",
  electricity_price_enabled: "Planera efter elpris",
  electricity_price_source: "Prisk\xE4lla",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Prissensorer",
  price_source: "Priser i {currency} per kWh.",
  price_source_choose: "V\xE4lj en prisk\xE4lla",
  price_source_missing:
    "L\xE4gg till den officiella Nord Pool- eller Tibber-integrationen, eller en prissensor som Nordpool fr\xE5n HACS eller Energi Data Service.",
  sensor_none: "Ingen",
  supply_temperature_sensor: "Framledningsgivare",
  supply_temperature_sensor_help:
    "Rekommenderas. P\xE5 vattnet ut till radiatorerna eller golvet. Kompromiss l\xE4r sig v\xE4rmepumpens verkliga kurva fr\xE5n den, och anv\xE4nder den hellre \xE4n en returgivare om b\xE5da finns.",
  return_temperature_sensor: "Returgivare",
  return_temperature_sensor_help:
    "Valfri. P\xE5 vattnet tillbaka till v\xE4rmepumpen. Utan framledningsgivare l\xE4r sig Kompromiss fr\xE5n den h\xE4r. Med b\xE5da hj\xE4lper den bara till att se n\xE4r v\xE4rmepumpen g\xF6r varmvatten.",
  heating_setpoint_sensor: "V\xE4rmepumpens b\xF6rv\xE4rde f\xF6r v\xE4rme",
  heating_setpoint_sensor_help:
    "Valfri. Framledningstemperaturen som v\xE4rmepumpen siktar p\xE5, ofta kallad b\xF6rv\xE4rde eller ber\xE4knad framledning. Skiljer en v\xE4rmepump som g\xE5r p\xE5 max fr\xE5n en som struntar i den simulerade temperaturen.",
  heat_curve: "V\xE4rmekurva",
  heat_curve_axes: "Framledning mot utetemperatur, \xB0C.",
  heat_curve_range: "Skuggat: intervallet f\xF6r simulerade temperaturer.",
  heat_curve_supply_limit:
    "Streckat: den varmaste framledningen. Ingen simulerad temperatur \xE4r kallare \xE4n {coldest} \xB0C, utom n\xE4r den verkliga utetemperaturen \xE4r kallare.",
  heat_curve_measured:
    "Punkt: den uppm\xE4tta framledningen, {supply} \xB0C, vid {sent} \xB0C simulerat.",
  heat_curve_slope: "V\xE4rmekurvans lutning",
  heat_curve_slope_help:
    "Grader varmare vatten per grad kallare ute, som ett negativt tal.",
  heat_curve_intercept: "V\xE4rmekurvan vid 0 \xB0C",
  maximum_supply_temperature: "Varmaste framledning",
  maximum_supply_temperature_help:
    "Det varmaste v\xE4rmepumpen g\xF6r utan sin elpatron. Planen r\xE4knar aldrig med v\xE4rme ut\xF6ver det.",
  lowest_simulated_temperature: "L\xE4gsta simulerade temperatur",
  highest_simulated_temperature: "H\xF6gsta simulerade temperatur",
  highest_simulated_temperature_help:
    "Under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge, s\xE5 att cirkulationspumpen forts\xE4tter g\xE5.",
  prediction_horizon: "Steg att planera fram\xE5t",
  prediction_horizon_help: "64 steg p\xE5 15 minuter \xE4r 16 timmar.",
  time_step: "Stegl\xE4ngd",
  outdoor_ramp_limit: "St\xF6rsta \xE4ndring per steg",
  card_description:
    "Vad Kompromiss s\xE4ger till v\xE4rmepumpen, och planen f\xF6r de n\xE4rmaste timmarna.",
  card_less: "H\xE5ller igen v\xE4rmepumpen med {offset}",
  card_more: "\xD6kar v\xE4rmepumpen med {offset}",
  card_same: "V\xE4rmer som vanligt",
  card_same_detail:
    "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen, {actual}.",
  card_paused: "Pausad",
  card_paused_detail:
    "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen och g\xE5r p\xE5 sin egen v\xE4rmekurva.",
  card_waiting: "V\xE4ntar",
  card_setup: "Inte inst\xE4lld \xE4n",
  card_error: "Beh\xF6ver \xE5tg\xE4rdas",
  card_missing: "Kompromiss k\xF6rs inte",
  card_missing_detail:
    "Dess entiteter saknas eller \xE4r inte tillg\xE4ngliga. Kontrollera att integrationen k\xF6rs.",
  card_outdoor: "ute",
  card_sent: "simulerad",
  card_planning_only:
    "Ingen enhet vald, s\xE5 v\xE4rmepumpen f\xE5r inte planen.",
  card_now: "Nu",
  card_open: "\xD6ppna Kompromiss",
  card_chart_label:
    "Planerad v\xE4rmejustering de n\xE4rmaste {hours} timmarna",
  card_chart_label_prices:
    "Planerad v\xE4rmejustering och elpris de n\xE4rmaste {hours} timmarna",
  card_chart_past:
    "F\xF6re nu: justeringen som skickats de senaste {past} timmarna.",
  card_history_close:
    "De senaste {hours} timmarna l\xE5g innetemperaturen inom {error} fr\xE5n prognosen tre timmar tidigare.",
  group_weather: "V\xE4derprognos",
  group_weather_help:
    "Valfritt. Utan prognos antar planen att utetemperaturen ligger kvar.",
  weather_entity: "V\xE4der",
  weather_entity_help:
    "En v\xE4derentitet med timprognos, till exempel Met.no eller SMHI.",
  weather_updated: "Prognosen h\xE4mtades {time}.",
  weather_waiting: "H\xE4mtar prognosen.",
  weather_failed:
    "Ingen prognos, s\xE5 planen antar att utetemperaturen ligger kvar: {error}",
  error_no_hourly_forecast: "Den v\xE4derentiteten har ingen timprognos.",
  series_forecast: "Prognos ute",
  series_outdoors: "Ute",
  tooltip_forecast: "{time} prognos",
  panel_outdoor_sent: "Utomhusprognos och simulerad temperatur",
  panel_outdoor_and_sent: "Utetemperatur och simulerad temperatur",
  learning_probing:
    "L\xE4r sig: h\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att se hur huset svarar.",
  savings: "Komfort eller besparing",
  savings_help:
    "Mot besparing sv\xE4nger huset kring m\xE5let inom det till\xE5tna intervallet f\xF6r att v\xE4rma n\xE4r elen \xE4r billig, s\xE5 l\xE5ngt Kompromiss \xE4r s\xE4ker p\xE5 sin plan. Medeltemperaturen ligger kvar p\xE5 m\xE5let.",
  savings_low: "Komfort",
  savings_high: "Besparing",
  learning_gate: "V\xE4x in i styrningen",
  learning_gate_help:
    "B\xF6rja n\xE4ra v\xE4rmepumpens egen kurva och vidga utrymmet n\xE4r prognoserna visar sig st\xE4mma. Av ger full styrning direkt.",
  learned_model: "Inl\xE4rd v\xE4rmemodell",
  learned_times: "Tidskonstanter",
  learned_time_heating: "V\xE4rmesystem",
  learned_time_rooms: "Rum",
  learned_hours: "{hours} h",
  learned_addon: "Eltillsats",
  learned_addon_now: "Nu",
  learned_addon_stages: "{on} av {of} steg p\xE5",
  learned_addon_heat: "V\xE4rme",
  learned_addon_gain: "+{gain} \xB0C framledning per steg",
  learned_addon_hours: "L\xE4r sig: {have} av {need} h med den p\xE5",
  learned_addon_none: "Inget ut\xF6ver v\xE4rmekurvan",
  learned_addon_starts: "Startar \xF6ver",
  learned_addon_knee:
    "{supply} \xB0C framledning, sedan {watts} W mer per \xB0C",
  learned_addon_kept: "Kvar sedan tidigare, inte sedd p\xE5 sistone",
  learned_addon_power: "Effekt",
  learned_addon_source: "K\xE4nd fr\xE5n",
  learned_addon_source_entity: "Dess entiteter",
  learned_addon_source_power: "Steg i effekten",
  learned_addon_kw: "{kw} kW",
  learned_addon_heater: "{name}: {power}",
  learned_addon_unseen: "inte inl\xE4rd \xE4n",
  learned_compressor: "Kompressor",
  learned_compressor_now: "Nu",
  learned_compressor_heat: "V\xE4rme",
  learned_compressor_weight:
    "{value} % av v\xE4rmen upph\xF6r n\xE4r den st\xE5r",
  learned_compressor_hours: "L\xE4r sig: {have} av {need} h med den stoppad",
  learned_compressor_none: "V\xE4rmen f\xF6ljer den inte",
  learned_compressor_plan: "Plan",
  learned_compressor_share:
    "R\xE4knar med {value} % drift, som det senaste dygnet",
  learned_confidence: "F\xF6rtroende",
  learned_percent: "{value} %",
  learned_clear: "Gl\xF6m och b\xF6rja om",
  learned_failed: "Kunde inte nollst\xE4lla: {error}",
  savings_value: "{value} % mot besparing",
  learned_progress: "Kvar att l\xE4ra",
  learned_step_history: "Historik",
  learned_step_variation: "Varierad v\xE4rme",
  learned_step_fit: "Anpassad till huset",
  learned_step_forecasts: "Kontrollerade prognoser",
  learned_step_error: "Prognoserna tr\xE4ffar n\xE4ra nog",
  learned_history_left: "{have} av {need} h, ungef\xE4r {left} h kvar.",
  learned_variation_left:
    "Den simulerade temperaturen har varierat {have} av {need} \xB0C de senaste tv\xE5 dygnen.",
  learned_variation_probing:
    "H\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att komma dit.",
  learned_fit_next: "N\xE4sta anpassning {time}.",
  learned_fit_rejected:
    "Det typiska huset ger fortfarande b\xE4ttre prognoser. Nytt f\xF6rs\xF6k {time}.",
  learned_forecasts_left: "{have} av {need}, ungef\xE4r {left} h kvar.",
  learned_error_left:
    "I snitt {have} \xB0C fel sex timmar fram. {need} \xB0C ger fullt f\xF6rtroende.",
  learned_error_waiting: "Inte kontrollerat \xE4n.",
  learned_clear_title: "Gl\xF6mma det inl\xE4rda?",
  learned_clear_text:
    "Kompromiss sl\xE4pper den anpassade husmodellen och framledningskurvan och planerar utifr\xE5n ett typiskt hus. Historiken finns kvar, och n\xE4sta anpassning l\xE4r sig av den igen.",
  learned_clear_confirm: "Gl\xF6m",
  cancel: "Avbryt",
  hot_water_tank_sensor: "Givare i varmvattenberedaren",
  hot_water_tank_sensor_help:
    "Valfri. En temperaturgivare i varmvattenberedaren. N\xE4r den blir varmare vet Kompromiss att v\xE4rmepumpen g\xF6r varmvatten och inte v\xE4rmer huset, med eller utan framledningsgivare.",
  power_sensors: "V\xE4rmepumpens effekt",
  power_sensors_help:
    "Valfri. V\xE4rmepumpens eleffekt: en givare, eller en per fas som p\xE5 en Shelly 3EM, som l\xE4ggs ihop. Kompromiss l\xE4r sig hur mycket el v\xE4rmepumpen anv\xE4nder f\xF6r sin v\xE4rme i olika v\xE4der, planerar med det och visar besparingen i pengar.",
  power_add: "L\xE4gg till en effektgivare",
  error_not_a_power_sensor: "Den givaren rapporterar ingen effekt.",
  addon_heaters: "Eltillsats",
  addon_heaters_help:
    "Valfri. Brytare eller bin\xE4ra givare som \xE4r p\xE5 medan v\xE4rmepumpens eltillsats g\xE5r, en per steg. Kompromiss l\xE4r sig hur mycket v\xE4rme tillsatsen ger s\xE5 att den inte tas f\xF6r husets egen, och r\xE4knar inte med den i v\xE4rmepumpens el. N\xE4r de \xE4r valda avg\xF6r bara de n\xE4r tillsatsen g\xE5r, och effektgivaren visar hur mycket var och en drar.",
  addon_add: "L\xE4gg till en brytare f\xF6r eltillsatsen",
  addon_detection: "Hitta eltillsatsen i effekten",
  addon_detection_help:
    "Utan entitet f\xF6r eltillsatsen letar Kompromiss efter tillsatsens steg i v\xE4rmepumpens effekt och planerar efter vad de kostar. St\xE4ng av om en kompressor som \xE4ndrar varvtal tas f\xF6r en tillsats. Med en entitet vald r\xE4knas bara den.",
  error_not_an_on_off_entity:
    "Den entiteten \xE4r ingen brytare eller bin\xE4r givare.",
  compressor_sensor: "Kompressor",
  compressor_sensor_help:
    "Valfri. En bin\xE4r givare eller brytare som \xE4r p\xE5 medan kompressorn g\xE5r, eller en givare med dess varvtal i %, Hz eller rpm. Kompromiss l\xE4r sig hur mycket av v\xE4rmen som upph\xF6r n\xE4r kompressorn st\xE5r, och anv\xE4nder inte tiden den stod still f\xF6r att l\xE4ra sig v\xE4rmekurvan eller v\xE4rmepumpens el.",
  error_not_a_compressor_sensor:
    "Den entiteten visar inte om kompressorn g\xE5r eller hur fort.",
  state_on: "P\xE5",
  state_off: "Av",
  panel_power: "V\xE4rmepumpens effekt",
  series_power_measured: "Effekt, uppm\xE4tt",
  series_power_planned: "Effekt, planerad",
  series_expected: "F\xF6rv\xE4ntad",
  series_planned_energy: "Planerad, {energy} kWh",
  series_power_expected: "Effekt, f\xF6rv\xE4ntad",
  power_learning:
    "Planen visar effekt n\xE4r Kompromiss har l\xE4rt sig vad v\xE4rmepumpen drar",
  series_tank: "Varmvattenberedare",
  spend_paid: "Betalt {price}",
  spend_average: "Dygnsmedel {price}",
  spend_plot: "Energi anv\xE4nd vid varje pris",
  spend_tip_energy: "anv\xE4nt, {share} % av uppv\xE4rmningen",
  spend_tip_hours: "till det h\xE4r priset",
  spend_unit: "{currency}/kWh",
  plan_updated: "Planen uppdaterades senast {time} och tog {ms} ms.",
  plan_not_updated: "Ingen plan \xE4n.",
  plan_next: "N\xE4sta plan om {countdown}.",
  plan_next_due: "N\xE4sta plan n\xE4r som helst.",
  problem_output_unavailable_title: "Kompromiss n\xE5r inte v\xE4rmepumpen",
  problem_output_unavailable_text:
    "{entity} \xE4r inte tillg\xE4nglig, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Kontrollera att enheten har str\xF6m och \xE4r ansluten till Home Assistant.",
  problem_output_failed_title:
    "Kompromiss kan inte st\xE4lla in v\xE4rmepumpens temperatur",
  problem_output_failed_text:
    "Kunde inte st\xE4lla in {entity}, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Felet var: {error}",
  problem_output_stuck_title:
    "Enheten tar inte emot temperaturen som Kompromiss skickar",
  problem_output_stuck_text:
    "{entity} visar {value} men borde visa {expected}, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Enheten kan ha h\xE4ngt sig. Starta om den och uppdatera dess firmware om det finns en nyare.",
  problem_relay_stuck_title: "Aktiv-brytaren f\xF6rblir av",
  problem_relay_stuck_text:
    "{entity} f\xF6rblir av fast Kompromiss sl\xE5r p\xE5 den, s\xE5 v\xE4rmepumpen l\xE4ser sin egen utegivare och f\xE5r inte planen. Enheten kan ha h\xE4ngt sig. Starta om den, sl\xE5 sedan p\xE5 brytaren i Home Assistant och kontrollera att den f\xF6rblir p\xE5.",
  problem_reported_differs_title: "V\xE4rmepumpen l\xE4ser fel utetemperatur",
  problem_reported_differs_text:
    "V\xE4rmepumpen l\xE4ser {value} ute men borde l\xE4sa {expected}, s\xE5 den f\xE5r inte planen. Kontrollera kopplingen mellan enheten och v\xE4rmepumpens ing\xE5ng f\xF6r utegivaren.",
  problem_not_following_title: "V\xE4rmepumpen f\xE5r inte planen",
  problem_not_following_text:
    "V\xE4rmepumpen v\xE4rmer f\xF6r den verkliga utetemperaturen och g\xE5r p\xE5 sin egen v\xE4rmekurva. Kontrollera att enheten sitter p\xE5 v\xE4rmepumpens ing\xE5ng f\xF6r utegivaren i st\xE4llet f\xF6r den riktiga givaren.",
  problem_heating_stopped_title:
    "V\xE4rmepumpen slutar v\xE4rma vid temperaturen som Kompromiss skickar",
  problem_heating_stopped_text:
    "V\xE4rmepumpen gav huset ingen v\xE4rme p\xE5 flera timmar, med b\xF6rjan n\xE4r Kompromiss sa till den att det var {value} ute. Den gick troligen \xF6ver i sommarl\xE4ge. S\xE4tt h\xF6gsta simulerade temperatur under Inst\xE4llningar n\xE5gra grader under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge, eller n\xE5gra grader under {value} om du inte hittar den.",
  problem_sensor_missing_title: "En temperaturgivare saknas",
  problem_sensor_missing_text:
    "{entity} finns inte, s\xE5 Kompromiss kan inte planera och v\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva. V\xE4lj en annan givare under Inst\xE4llningar.",
  problem_outdoor_sensor_silent_title: "En utegivare rapporterar inte",
  problem_outdoor_sensor_silent_text:
    "Ingen temperatur har kommit fr\xE5n {entity} p\xE5 ett tag. Planen f\xF6ljer de utegivare som rapporterar. Kontrollera givarens batteri och anslutning, eller ta bort den under Inst\xE4llningar.",
  problem_indoor_sensor_silent_title: "En innegivare rapporterar inte",
  problem_indoor_sensor_silent_text:
    "Ingen temperatur har kommit fr\xE5n {entity} p\xE5 ett tag. Planen f\xF6ljer de innegivare som rapporterar. Kontrollera givarens batteri och anslutning, eller ta bort den under Inst\xE4llningar.",
  problem_power_frozen_title: "V\xE4rmepumpens elm\xE4tare har fastnat",
  problem_power_frozen_text:
    "{entity} har visat {watts} W i mer \xE4n en timme medan v\xE4rmepumpen gick, s\xE5 m\xE4taren har slutat uppdatera. Tills den fungerar igen r\xE4knar Kompromiss inte med de timmarna i kostnaden f\xF6r v\xE4rmen eller i det den l\xE4r sig om elf\xF6rbrukningen. Kontrollera m\xE4taren och dess integration, eller starta om m\xE4taren.",
  problem_power_missing_title: "V\xE4rmepumpens elm\xE4tare ger inget v\xE4rde",
  problem_power_missing_text:
    "{entity} har inte gett n\xE5got v\xE4rde p\xE5 mer \xE4n en timme medan v\xE4rmepumpen gick. Tills den fungerar igen r\xE4knar Kompromiss inte med de timmarna i kostnaden f\xF6r v\xE4rmen eller i det den l\xE4r sig om elf\xF6rbrukningen. Kontrollera m\xE4taren och dess integration, eller starta om m\xE4taren.",
  problem_compressor_stuck_off_title:
    "V\xE4rmepumpens kompressorgivare har fastnat i l\xE4get av",
  problem_compressor_stuck_off_text:
    "Elm\xE4taren har visat att kompressorn g\xE5tt i sammanlagt mer \xE4n 2 timmar medan {entity} visat att den st\xE5tt still, s\xE5 givaren har troligen slutat uppdatera. Tills den fungerar igen tror Kompromiss att ingen v\xE4rme kom medan v\xE4rmepumpen v\xE4rmde. Kompromiss l\xE4mnar de timmarna utanf\xF6r n\xE4r den l\xE4r sig v\xE4rmekurvan och v\xE4rmepumpens el, och planerar f\xF6r lite kompressortid. Kontrollera givaren och dess integration, eller starta om integrationen.",
  problem_compressor_stuck_on_title:
    "V\xE4rmepumpens kompressorgivare har fastnat i l\xE4get p\xE5",
  problem_compressor_stuck_on_text:
    "Elm\xE4taren har visat att v\xE4rmepumpen st\xE5tt stilla i sammanlagt mer \xE4n 2 timmar medan {entity} visat att kompressorn g\xE5tt, s\xE5 givaren har troligen slutat uppdatera. Tills den fungerar igen r\xE4knar Kompromiss med v\xE4rme som aldrig kom och planerar f\xF6r mycket kompressortid. Kontrollera givaren och dess integration, eller starta om integrationen.",
  problem_sensor_stuck_title: "En givare p\xE5 v\xE4rmepumpen har fastnat",
  problem_sensor_stuck_text:
    "{entity} har visat samma temperatur i flera timmar, fast andra givare visar att den borde ha \xE4ndrats. Tills den fungerar igen l\xE4r sig Kompromiss av en felaktig temperatur. Kontrollera givaren och dess integration, eller ta bort den under Inst\xE4llningar.",
  problem_outdoor_sensor_frozen_title:
    "En utegivare st\xE5r still p\xE5 en temperatur",
  problem_outdoor_sensor_frozen_text:
    "{entity} har visat samma temperatur i flera timmar medan utetemperaturen har \xE4ndrats. Planen l\xE4mnar den utanf\xF6r s\xE5 l\xE4nge andra utegivare rapporterar. Starta om givaren eller ta bort den under Inst\xE4llningar.",
  problem_indoor_sensor_frozen_title:
    "En innegivare st\xE5r still p\xE5 en temperatur",
  problem_indoor_sensor_frozen_text:
    "{entity} har visat samma temperatur i ett dygn medan de andra rummen har \xE4ndrats. Planen l\xE4mnar den utanf\xF6r. Starta om givaren eller ta bort den under Inst\xE4llningar.",
  problem_prices_failed_title: "Kompromiss kan inte h\xE4mta elpriser",
  problem_prices_failed_text:
    "Kunde inte h\xE4mta elpriser. Kompromiss planerar med de priser den redan har och f\xF6rs\xF6ker igen var 5:e minut. N\xE4r de tar slut siktar planen bara p\xE5 komfort. Kontrollera prisk\xE4llan under Inst\xE4llningar. Felet var: {error}",
  problem_weather_failed_title: "V\xE4derprognosen saknas",
  problem_weather_failed_text:
    "Kunde inte h\xE4mta en prognos fr\xE5n {entity}, s\xE5 planen antar att utetemperaturen ligger kvar. Felet var: {error}",
  problem_weather_stale_title: "V\xE4derprognosen uppdateras inte l\xE4ngre",
  problem_weather_stale_text:
    "{entity} har gett samma prognos i mer \xE4n 24 timmar, s\xE5 planen f\xF6ljer en gammal prognos. Ladda om v\xE4derintegrationen eller v\xE4lj en annan v\xE4derentitet under Inst\xE4llningar.",
  problem_plan_failed_title: "Kompromiss kan inte g\xF6ra en plan",
  problem_plan_failed_text:
    "V\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva tills en plan fungerar igen. Felet var: {error}",
  timing_kind_day: "Dag",
  timing_kind_week: "Vecka",
  timing_kind_month: "M\xE5nad",
  timing_period: "Period",
  timing_earlier: "Tidigare",
  timing_later: "Senare",
  timing_today: "I dag",
  timing_yesterday: "I g\xE5r",
  timing_week: "Vecka {week}",
  timing_less_day:
    "V\xE4rmen kostade {amount} mindre \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_more_day:
    "V\xE4rmen kostade {amount} mer \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_same_day:
    "V\xE4rmen kostade lika mycket som om elen hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_less:
    "V\xE4rmen kostade {amount} mindre \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_more:
    "V\xE4rmen kostade {amount} mer \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_same:
    "V\xE4rmen kostade lika mycket som om elen hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_none: "V\xE4rmepumpen anv\xE4nde ingen el.",
  timing_day_partial:
    "Bara {hours} timmar av dygnet har b\xE5de en effektm\xE4tning och ett pris.",
  timing_days_partial: "M\xE4tt under {days} av {total} dagar.",
  timing_used: "Anv\xE4nd el",
  timing_cost: "Kostnad",
  timing_paid: "Betalt per kWh",
  timing_average: "Vid j\xE4mn f\xF6rbrukning, per kWh",
  timing_no_power:
    "V\xE4lj v\xE4rmepumpens effektsensorer i Inst\xE4llningar f\xF6r att se vad v\xE4rmen kostar.",
  timing_open_settings: "\xD6ppna inst\xE4llningar",
  timing_no_data:
    "Ingen kvart har b\xE5de en effektm\xE4tning och ett pris \xE4n. Den f\xF6rsta r\xE4knas n\xE4r den \xE4r slut.",
  timing_failed: "Kunde inte l\xE4sa kostnaden: {error}",
  timing_quarters_gone:
    "Kompromiss sparar kvartarna i 30 dagar. Bara dygnets summor finns kvar.",
  timing_price_lane: "Pris, {unit}",
  timing_energy_lane: "Anv\xE4nd el varje kvart",
  timing_day_plot: "Pris och anv\xE4nd el varje kvart",
  timing_ladder_plot:
    "Varje dygns priser och det betalda priset. V\xE4lj en dag f\xF6r att se dess kvartar.",
  timing_legend_range: "Billigaste till dyraste kvarten",
  timing_legend_average: "Dygnets medelpris",
  timing_legend_paid: "Betalt",
  timing_column: "betalt {paid}, dygnets medelpris {average}, {saved}",
  timing_column_empty: "inga m\xE4tningar",
  timing_stuck_unknown:
    "Vad v\xE4rmen kostade g\xE5r inte att veta, eftersom elm\xE4taren hade fastnat eller inte gav n\xE5got v\xE4rde.",
  timing_stuck:
    "Elm\xE4taren hade fastnat eller gav inget v\xE4rde i {hours} timmar medan v\xE4rmepumpen gick. De timmarna r\xE4knas inte med i kostnaden eller j\xE4mf\xF6relsen.",
  timing_column_stuck: "elm\xE4taren hade fastnat",
  timing_tip_stuck: "elm\xE4taren fastnade i {hours} h",
  timing_tip_price: "pris",
  timing_tip_used: "anv\xE4nt",
  timing_tip_unknown: "ok\xE4nt, elm\xE4taren hade fastnat",
  timing_tip_paid: "betalt",
  timing_tip_average: "dygnets medelpris",
  timing_tip_less: "mindre \xE4n till medelpriset",
  timing_tip_more: "mer \xE4n till medelpriset",
  timing_histogram: "Anv\xE4nd el vid varje pris",
  timing_histogram_partial:
    "G\xE4ller periodens sista {days} dagar. Kompromiss sparar kvartarna i 30 dagar.",
};

// custom_components/kompromiss/frontend/src/lib/i18n/translations.ts
function messagesFor(language) {
  return language?.split("-", 1)[0] === "sv" ? sv_default : en_default;
}
function translator(language) {
  const localized = messagesFor(language);
  return (key2, values) =>
    (localized[key2] ?? en_default[key2]).replaceAll(
      /\{(\w+)\}/g,
      (match5, name) =>
        values && name in values ? String(values[name]) : match5,
    );
}

// custom_components/kompromiss/frontend/src/lib/components/OverviewCard.svelte
var root3 = from_html(`<span class="kc-value"> </span>`);
var root_13 = from_html(`<p class="kc-detail"> </p>`);
var root_23 = from_html(`<p class="kc-line"><!></p>`);
var root_32 = from_html(
  `<footer class="kc-footer"><a href="/kompromiss"> </a></footer>`,
);
var root_42 = from_html(
  `<ha-card><div class="kc-root"><header class="kc-header"><h2> </h2></header> <p class="kc-heading" aria-live="polite"> </p> <!> <!> <!> <!> <!> <!> <!></div></ha-card>`,
  2,
);
function OverviewCard($$anchor, $$props) {
  push($$props, true);
  const sentence = ($$anchor2, template = noop, values = noop) => {
    var fragment = comment();
    var node = first_child(fragment);
    each(
      node,
      17,
      () => parts(template()),
      index,
      ($$anchor3, part) => {
        var fragment_1 = comment();
        var node_1 = first_child(fragment_1);
        {
          var consequent = ($$anchor4) => {
            var span = root3();
            var text2 = only_child(span, true);
            template_effect(() => {
              set_attribute2(span, "data-series", values()[get(part)].series);
              set_text(text2, values()[get(part)].text);
            });
            append($$anchor4, span);
          };
          var alternate = ($$anchor4) => {
            var text_1 = text();
            template_effect(() => set_text(text_1, get(part)));
            append($$anchor4, text_1);
          };
          if_block(node_1, ($$render) => {
            if (values()[get(part)]) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        append($$anchor3, fragment_1);
      },
    );
    append($$anchor2, fragment);
  };
  let historyHours = prop($$props, "historyHours", 3, 0);
  const hassValue = user_derived(() => fromStore($$props.hass));
  const current = user_derived(() => get(hassValue).current);
  const language = user_derived(
    () => get(current)?.locale?.language ?? get(current)?.language ?? "en",
  );
  const locale = user_derived(() => get(language));
  const t = user_derived(() => translator(get(language)));
  const hour12 = user_derived(() =>
    hour12Preference(get(current)?.locale?.time_format),
  );
  const dark = user_derived(() => get(current)?.themes?.darkMode === true);
  const connection = user_derived(() => get(current)?.connection);
  let overview = state(void 0);
  user_effect(() => {
    if (!get(connection)) {
      return;
    }
    return followOverview(
      get(connection),
      get(language),
      (value) => {
        set(overview, value, true);
      },
      { historyHours: historyHours(), entryId: $$props.entryId },
    );
  });
  const sent = user_derived(() => get(overview)?.now.simulated_outdoor ?? null);
  const outdoor = user_derived(() => get(overview)?.now.outdoor ?? null);
  const offset = user_derived(() =>
    get(sent) === null || get(outdoor) === null
      ? null
      : get(sent) - get(outdoor),
  );
  const mode = user_derived(() => direction(get(offset)));
  const planning = user_derived(
    () =>
      get(overview)?.status === "active" ||
      get(overview)?.status === "planning_only",
  );
  const heading = user_derived(() => {
    if (get(overview) === void 0) {
      return get(t)("loading");
    }
    switch (get(overview)?.status) {
      case void 0: {
        return get(t)("card_missing");
      }
      case "paused": {
        return get(t)("card_paused");
      }
      case "waiting": {
        return get(t)("card_waiting");
      }
      case "setup": {
        return get(t)("card_setup");
      }
      case "error": {
        return get(t)("card_error");
      }
      case "active":
      case "planning_only": {
        if (get(mode) === "same") {
          return get(t)("card_same");
        }
        return get(t)(get(mode) === "less" ? "card_less" : "card_more", {
          offset: `${formatNumber(Math.abs(get(offset) ?? 0), get(locale))}\xA0\xB0C`,
        });
      }
    }
  });
  const detail = user_derived(() => {
    if (get(overview) === void 0) {
      return null;
    }
    if (!get(overview)) {
      return get(t)("card_missing_detail");
    }
    if (get(overview).status === "paused") {
      return get(t)("card_paused_detail");
    }
    if (!get(planning)) {
      return get(overview).summary;
    }
    return get(mode) === "same"
      ? get(t)("card_same_detail", {
          actual: formatTemperature(get(outdoor), get(locale)),
        })
      : null;
  });
  let now = state(proxy(Date.now()));
  user_effect(() => {
    const timer = setInterval(() => {
      set(now, Date.now(), true);
    }, 6e4);
    return () => clearInterval(timer);
  });
  const plan = user_derived(() => get(overview)?.plan ?? []);
  const offsetPlan = user_derived(() =>
    upcoming(
      series(get(plan), (step) => step.offset ?? null),
      get(now),
      $$props.hours,
    ),
  );
  const history = user_derived(() => get(overview)?.history ?? []);
  const pastOffset = user_derived(() =>
    recent(
      series(get(history), (step) => step.offset ?? null),
      get(now),
      historyHours(),
    ),
  );
  const pastIndoor = user_derived(() =>
    recent(
      series(get(history), (step) => step.indoor),
      get(now),
      historyHours(),
    ),
  );
  const pastForecast = user_derived(() =>
    recent(
      series(get(history), (step) => step.predicted),
      get(now),
      historyHours(),
    ),
  );
  const prices = user_derived(() => {
    const points = [];
    for (const segment of priceSegments(
      get(overview)?.prices ?? [],
      get(now) - historyHours() * 36e5,
      get(now) + $$props.hours * 36e5,
    )) {
      if (segment.value !== null) {
        points.push({ ...segment, value: segment.value });
      }
    }
    return points;
  });
  const forecastMiss = user_derived(() => {
    const forecastAt = new Map(
      get(pastForecast).map((point) => [point.start, point.value]),
    );
    const misses = [];
    for (const point of get(pastIndoor)) {
      const forecast = forecastAt.get(point.start);
      if (forecast !== void 0) {
        misses.push(Math.abs(point.value - forecast));
      }
    }
    return misses.length >= 2 ? Math.max(...misses) : null;
  });
  function parts(template) {
    return template.split(/(\{\w+\})/).filter((part) => part !== "");
  }
  function openPanel(event2) {
    if (
      event2.ctrlKey ||
      event2.metaKey ||
      event2.shiftKey ||
      event2.button !== 0
    ) {
      return;
    }
    event2.preventDefault();
    globalThis.history.pushState(null, "", "/kompromiss");
    globalThis.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: false } }),
    );
  }
  var ha_card = root_42();
  var div = child(ha_card);
  var header = child(div);
  var h2 = child(header);
  var text_2 = only_child(h2, true);
  reset(header);
  var p = sibling(header, 2);
  var text_3 = only_child(p, true);
  var node_2 = sibling(p, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_13();
      var text_4 = only_child(p_1, true);
      template_effect(() => set_text(text_4, get(detail)));
      append($$anchor2, p_1);
    };
    if_block(node_2, ($$render) => {
      if (get(detail)) $$render(consequent_1);
    });
  }
  var node_3 = sibling(node_2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      OutdoorGap($$anchor2, {
        get outdoor() {
          return get(outdoor);
        },
        get sent() {
          return get(sent);
        },
        get mode() {
          return get(mode);
        },
        get t() {
          return get(t);
        },
        get locale() {
          return get(locale);
        },
      });
    };
    if_block(node_3, ($$render) => {
      if (
        get(planning) &&
        get(mode) !== "same" &&
        get(outdoor) !== null &&
        get(sent) !== null
      )
        $$render(consequent_2);
    });
  }
  var node_4 = sibling(node_3, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p_2 = root_13();
      var text_5 = only_child(p_2, true);
      template_effect(
        ($0) => set_text(text_5, $0),
        [() => get(t)("card_planning_only")],
      );
      append($$anchor2, p_2);
    };
    if_block(node_4, ($$render) => {
      if (get(overview)?.status === "planning_only") $$render(consequent_3);
    });
  }
  var node_5 = sibling(node_4, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p_3 = root_23();
      var node_6 = child(p_3);
      {
        let $0 = user_derived(() => get(t)("hero_indoor"));
        let $1 = user_derived(() => ({
          "{indoor}": {
            text: formatTemperature(get(overview).now.indoor, get(locale)),
            series: "",
          },
          "{target}": {
            text: formatTemperature(get(overview).comfort.target, get(locale)),
            series: "",
          },
        }));
        sentence(
          node_6,
          () => get($0),
          () => get($1),
        );
      }
      reset(p_3);
      append($$anchor2, p_3);
    };
    if_block(node_5, ($$render) => {
      if (get(overview) && get(overview).now.indoor !== null)
        $$render(consequent_4);
    });
  }
  var node_7 = sibling(node_5, 2);
  {
    var consequent_5 = ($$anchor2) => {
      PlanStrip($$anchor2, {
        get offsets() {
          return get(offsetPlan);
        },
        get prices() {
          return get(prices);
        },
        get past() {
          return get(pastOffset);
        },
        get pastHours() {
          return historyHours();
        },
        get now() {
          return get(now);
        },
        get hours() {
          return $$props.hours;
        },
        get t() {
          return get(t);
        },
        get locale() {
          return get(locale);
        },
        get hour12() {
          return get(hour12);
        },
      });
    };
    if_block(node_7, ($$render) => {
      if (get(overview) && get(offsetPlan).length > 1) $$render(consequent_5);
    });
  }
  var node_8 = sibling(node_7, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var p_4 = root_23();
      var node_9 = child(p_4);
      {
        let $0 = user_derived(() =>
          get(t)("card_history_close", { hours: historyHours() }),
        );
        let $1 = user_derived(() => ({
          "{error}": {
            text: formatTemperature(get(forecastMiss), get(locale)),
            series: "",
          },
        }));
        sentence(
          node_9,
          () => get($0),
          () => get($1),
        );
      }
      reset(p_4);
      append($$anchor2, p_4);
    };
    if_block(node_8, ($$render) => {
      if (get(forecastMiss) !== null) $$render(consequent_6);
    });
  }
  var node_10 = sibling(node_8, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var footer = root_32();
      var a = child(footer);
      var text_6 = only_child(a, true);
      reset(footer);
      template_effect(
        ($0) => set_text(text_6, $0),
        [() => get(t)("card_open")],
      );
      delegated("click", a, openPanel);
      append($$anchor2, footer);
    };
    if_block(node_10, ($$render) => {
      if (get(current)?.user?.is_admin) $$render(consequent_7);
    });
  }
  reset(div);
  reset(ha_card);
  template_effect(() => {
    set_attribute2(div, "data-mode", get(dark) ? "dark" : "light");
    set_text(text_2, $$props.title);
    set_attribute2(p, "data-mode", get(planning) ? get(mode) : "idle");
    set_text(text_3, get(heading));
  });
  append($$anchor, ha_card);
  pop();
}
delegate(["click"]);

// custom_components/kompromiss/frontend/src/card-view.ts
var CardView = class {
  constructor(root4) {
    this.root = root4;
  }
  root;
  hass = writable(null);
  component;
  update(hass) {
    this.hass.set(hass);
  }
  render(options) {
    this.destroy();
    const style = document.createElement("style");
    style.textContent = card_default;
    this.root.replaceChildren(style);
    this.component = mount(OverviewCard, {
      target: this.root,
      props: { hass: this.hass, ...options },
    });
  }
  destroy() {
    if (this.component) {
      void unmount(this.component);
      this.component = void 0;
    }
    this.root.replaceChildren();
  }
};
export { CardView };
