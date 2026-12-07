// Generated from custom_components/kompromiss/frontend/src/kompromiss-panel.ts by pnpm run build. Do not edit.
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
function is_function(thing) {
  return typeof thing === "function";
}
var noop = () => {};
function run_all(arr) {
  for (var i = 0; i < arr.length; i++) {
    arr[i]();
  }
}
function deferred() {
  var resolve;
  var reject;
  var promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function fallback(value, fallback2, lazy = false) {
  return value === void 0
    ? lazy
      ? /** @type {() => V} */
        fallback2()
      : /** @type {V} */
        fallback2
    : value;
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
var FORM_RESET_HANDLER = /* @__PURE__ */ Symbol("form reset");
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
var ELEMENT_NODE = 1;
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
var NAMESPACE_SVG = "http://www.w3.org/2000/svg";
var ATTACHMENT_KEY = "@attach";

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
function select_multiple_invalid_value() {
  if (dev_fallback_default) {
    console.warn(
      `%c[svelte] select_multiple_invalid_value
%cThe \`value\` property of a \`<select multiple>\` element should be an array, but it received a non-array value. The selection will be kept as is.
https://svelte.dev/e/select_multiple_invalid_value`,
      bold,
      normal,
    );
  } else {
    console.warn(`https://svelte.dev/e/select_multiple_invalid_value`);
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
function lifecycle_outside_component(name) {
  if (dev_fallback_default) {
    const error = new Error(`lifecycle_outside_component
\`${name}(...)\` can only be used during component initialisation
https://svelte.dev/e/lifecycle_outside_component`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/lifecycle_outside_component`);
  }
}
function set_context_after_init() {
  if (dev_fallback_default) {
    const error = new Error(`set_context_after_init
\`setContext\` must be called when a component first initializes, not in a subsequent effect or after an \`await\` expression
https://svelte.dev/e/set_context_after_init`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/set_context_after_init`);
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
function bind_invalid_checkbox_value() {
  if (dev_fallback_default) {
    const error = new Error(`bind_invalid_checkbox_value
Using \`bind:value\` together with a checkbox input is not allowed. Use \`bind:checked\` instead
https://svelte.dev/e/bind_invalid_checkbox_value`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/bind_invalid_checkbox_value`);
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
function invalid_snippet() {
  if (dev_fallback_default) {
    const error = new Error(`invalid_snippet
Could not \`{@render}\` snippet due to the expression being \`null\` or \`undefined\`. Consider using optional chaining \`{@render snippet?.()}\`
https://svelte.dev/e/invalid_snippet`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/invalid_snippet`);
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
function props_rest_readonly(property) {
  if (dev_fallback_default) {
    const error = new Error(`props_rest_readonly
Rest element properties of \`$props()\` such as \`${property}\` are readonly
https://svelte.dev/e/props_rest_readonly`);
    error.name = "Svelte error";
    throw error;
  } else {
    throw new Error(`https://svelte.dev/e/props_rest_readonly`);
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/shared/context.js
function get_parent_context(context) {
  let parent = context.p;
  while (parent !== null && parent.c === null) {
    parent = parent.p;
  }
  return parent?.c ?? null;
}
function get_or_init_context_map(context, name) {
  if (context === null) {
    lifecycle_outside_component(name);
  }
  return (context.c ??= new Map(get_parent_context(context) || void 0));
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/context.js
var component_context = null;
function set_component_context(context) {
  component_context = context;
}
var dev_stack = null;
function set_dev_stack(stack2) {
  dev_stack = stack2;
}
var dev_current_component_function = null;
function set_dev_current_component_function(fn) {
  dev_current_component_function = fn;
}
function getContext(key2) {
  const context_map = get_or_init_context_map(component_context, "getContext");
  const result =
    /** @type {T} */
    context_map.get(key2);
  return result;
}
function setContext(key2, context) {
  const context_map = get_or_init_context_map(component_context, "setContext");
  if (async_mode_flag) {
    var flags2 =
      /** @type {Effect} */
      active_effect.f;
    var valid =
      !active_reaction &&
      (flags2 & BRANCH_EFFECT) !== 0 && // pop() runs synchronously, so this indicates we're setting context after an await
      !(/** @type {ComponentContext} */ component_context.i);
    if (!valid) {
      set_context_after_init();
    }
  }
  context_map.set(key2, context);
  return context;
}
function push(props, runes = false, fn) {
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
    component_context.function = fn;
    dev_current_component_function = fn;
  }
}
function pop(component2) {
  var context =
    /** @type {ComponentContext} */
    component_context;
  var effects = context.e;
  if (effects !== null) {
    context.e = null;
    for (var fn of effects) {
      create_user_effect(fn);
    }
  }
  if (component2 !== void 0) {
    context.x = component2;
  }
  context.i = true;
  component_context = context.p;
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
function queue_micro_task(fn) {
  if (micro_tasks.length === 0 && !is_flushing_sync) {
    var tasks = micro_tasks;
    queueMicrotask(() => {
      if (tasks === micro_tasks) run_micro_tasks();
    });
  }
  micro_tasks.push(fn);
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/misc.js
function autofocus(dom, value) {
  if (value) {
    const body = document.body;
    dom.autofocus = true;
    queue_micro_task(() => {
      if (document.activeElement === body) {
        dom.focus();
      }
    });
  }
}
var listening_to_form_reset = false;
function add_form_reset_listener() {
  if (!listening_to_form_reset) {
    listening_to_form_reset = true;
    document.addEventListener(
      "reset",
      (evt) => {
        Promise.resolve().then(() => {
          if (!evt.defaultPrevented) {
            for (const e of /**@type {HTMLFormElement} */
            evt.target.elements) {
              e[FORM_RESET_HANDLER]?.();
            }
          }
        });
      },
      // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
      { capture: true },
    );
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function without_reactive_context(fn) {
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  set_active_reaction(null);
  set_active_effect(null);
  try {
    return fn();
  } finally {
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
  }
}
function listen_to_event_and_reset_event(
  element2,
  event2,
  handler,
  on_reset = handler,
) {
  element2.addEventListener(event2, () => without_reactive_context(handler));
  const prev =
    /** @type {any} */
    element2[FORM_RESET_HANDLER];
  if (prev) {
    element2[FORM_RESET_HANDLER] = () => {
      prev();
      on_reset(true);
    };
  } else {
    element2[FORM_RESET_HANDLER] = () => on_reset(true);
  }
  add_form_reset_listener();
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/async.js
function flatten(blockers, sync, async2, fn) {
  const d = is_runes() ? derived : derived_safe_equal;
  var pending2 = blockers.filter((b) => !b.settled);
  var deriveds = sync.map(d);
  if (dev_fallback_default) {
    deriveds.forEach((d2, i) => {
      d2.label = sync[i]
        .toString()
        .replace("() => ", "")
        .replaceAll("$.eager(() => ", "$state.eager(")
        .replace(/\$\.get\((.+?)\)/g, (_, id) => id);
    });
  }
  if (async2.length === 0 && pending2.length === 0) {
    fn(deriveds);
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
      fn([...deriveds, ...async3]);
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
  function run3() {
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
      run3();
      unset_context();
    });
  } else {
    run3();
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
function derived(fn) {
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
    fn,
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
function async_derived(fn, label, location) {
  let parent =
    /** @type {Effect | null} */
    active_effect;
  if (parent === null) {
    async_derived_orphan();
  }
  var promise =
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0;
  var signal = source(
    /** @type {V} */
    UNINITIALIZED,
  );
  if (dev_fallback_default) signal.label = label ?? fn.toString();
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
    promise = d.promise;
    try {
      Promise.resolve(fn())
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
        if (p === promise) {
          fulfil(signal);
        } else {
          next2(promise);
        }
      }
      p.then(go, go);
    }
    next2(promise);
  });
}
// @__NO_SIDE_EFFECTS__
function user_derived(fn) {
  const d = /* @__PURE__ */ derived(fn);
  if (!async_mode_flag) push_reaction_value(d);
  return d;
}
// @__NO_SIDE_EFFECTS__
function derived_safe_equal(fn) {
  const signal = /* @__PURE__ */ derived(fn);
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
  unskip_effect(effect2, callback = (e) => this.schedule(e)) {
    var tracked = this.#skipped_branches.get(effect2);
    if (tracked) {
      this.#skipped_branches.delete(effect2);
      for (var e of tracked.d) {
        set_signal_status(e, DIRTY);
        callback(e);
      }
      for (e of tracked.m) {
        set_signal_status(e, MAYBE_DIRTY);
        callback(e);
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
      for (const root12 of this.#resolve()) {
        try {
          this.#traverse(root12, effects, render_effects);
        } catch (e) {
          reset_all(root12);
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
    for (const fn of this.#commit_callbacks) fn(this);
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
  #traverse(root12, effects, render_effects) {
    root12.f ^= CLEAN;
    var effect2 = root12.first;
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
    for (const fn of this.#discard_callbacks) fn(this);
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
          for (var root12 of batch.#resolve()) {
            batch.#traverse(root12, [], []);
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
  oncommit(fn) {
    this.#commit_callbacks.add(fn);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(fn) {
    this.#discard_callbacks.add(fn);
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
function flushSync(fn) {
  var was_flushing_sync = is_flushing_sync;
  var prev_previous_batch = previous_batch;
  previous_batch = null;
  is_flushing_sync = true;
  try {
    var result;
    if (fn) {
      flushSync();
      result = fn();
    }
    while (true) {
      flush_tasks();
      if (current_batch === null) {
        return (
          /** @type {T} */
          result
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
  var with_parent = (fn) => {
    if (update_version === parent_version) {
      return fn();
    }
    var reaction = active_reaction;
    var version2 = update_version;
    set_active_reaction(null);
    set_update_version(parent_version);
    var result = fn();
    set_active_reaction(reaction);
    set_update_version(version2);
    return result;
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
function is(a, b) {
  return Object.is(get_proxied_value(a), get_proxied_value(b));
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
function inspectable_array(array) {
  return new Proxy(array, {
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
      return function (...args) {
        set_eager_effects_deferred();
        var result = value.apply(this, args);
        flush_eager_effects();
        return result;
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
function create_element(tag2, namespace, is2) {
  if (namespace == null || namespace === NAMESPACE_HTML) {
    return (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      is2
        ? document.createElement(tag2, { is: is2 })
        : document.createElement(tag2)
    );
  }
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    is2
      ? document.createElementNS(namespace, tag2, { is: is2 })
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
  var context = effect2.ctx;
  while (context !== null) {
    component_stack += `
${indent}in ${context.function?.[FILENAME].split("/").pop()}`;
    context = context.p;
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
function create_effect(type, fn) {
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
    fn,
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
  } else if (fn !== null) {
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
function teardown(fn) {
  const effect2 = create_effect(RENDER_EFFECT, null);
  set_signal_status(effect2, CLEAN);
  effect2.teardown = fn;
  return effect2;
}
function user_effect(fn) {
  validate_effect("$effect");
  if (dev_fallback_default) {
    define_property(fn, "name", {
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
    var context =
      /** @type {ComponentContext} */
      component_context;
    (context.e ??= []).push(fn);
  } else {
    return create_user_effect(fn);
  }
}
function create_user_effect(fn) {
  return create_effect(EFFECT | USER_EFFECT, fn);
}
function user_pre_effect(fn) {
  validate_effect("$effect.pre");
  if (dev_fallback_default) {
    define_property(fn, "name", {
      value: "$effect.pre",
    });
  }
  return create_effect(RENDER_EFFECT | USER_EFFECT, fn);
}
function effect_root(fn) {
  Batch.ensure();
  const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
  return () => {
    destroy_effect(effect2);
  };
}
function component_root(fn) {
  Batch.ensure();
  const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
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
function effect(fn) {
  return create_effect(EFFECT, fn);
}
function async_effect(fn) {
  return create_effect(ASYNC | EFFECT_PRESERVED, fn);
}
function render_effect(fn, flags2 = 0) {
  return create_effect(RENDER_EFFECT | flags2, fn);
}
function template_effect(fn, sync = [], async2 = [], blockers = []) {
  flatten(blockers, sync, async2, (values) => {
    create_effect(RENDER_EFFECT, () => {
      fn(...values.map(get));
    });
  });
}
function block(fn, flags2 = 0) {
  var effect2 = create_effect(BLOCK_EFFECT | flags2, fn);
  if (dev_fallback_default) {
    effect2.dev_stack = dev_stack;
  }
  return effect2;
}
function managed(fn, flags2 = 0) {
  var effect2 = create_effect(MANAGED_EFFECT | flags2, fn);
  if (dev_fallback_default) {
    effect2.dev_stack = dev_stack;
  }
  return effect2;
}
function branch(fn) {
  return create_effect(BRANCH_EFFECT | EFFECT_PRESERVED, fn);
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
function pause_effect(effect2, callback, destroy = true) {
  var transitions = [];
  effect2.f |= PAUSED;
  pause_children(effect2, transitions, true);
  var fn = () => {
    if (destroy) destroy_effect(effect2);
    if (callback) callback();
  };
  var remaining = transitions.length;
  if (remaining > 0) {
    var check = () => --remaining || fn();
    for (var transition2 of transitions) {
      transition2.out(check);
    }
  } else {
    fn();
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
  root12 = true,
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
      if (root12) {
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
    var fn =
      /** @type {Function} */
      reaction.fn;
    var result = fn();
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
    return result;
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
async function tick() {
  if (async_mode_flag) {
    return new Promise((f) => {
      requestAnimationFrame(() => f());
      setTimeout(() => f());
    });
  }
  await Promise.resolve();
  flushSync();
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
function untrack(fn) {
  var previous_untracking = untracking;
  try {
    untracking = true;
    return fn();
  } finally {
    untracking = previous_untracking;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/utils.js
function is_capture_event(name) {
  return (
    name.endsWith("capture") &&
    name !== "gotpointercapture" &&
    name !== "lostpointercapture"
  );
}
var DELEGATED_EVENTS = [
  "beforeinput",
  "click",
  "change",
  "dblclick",
  "contextmenu",
  "focusin",
  "focusout",
  "input",
  "keydown",
  "keyup",
  "mousedown",
  "mousemove",
  "mouseout",
  "mouseover",
  "mouseup",
  "pointerdown",
  "pointermove",
  "pointerout",
  "pointerover",
  "pointerup",
  "touchend",
  "touchmove",
  "touchstart",
];
function can_delegate_event(event_name) {
  return DELEGATED_EVENTS.includes(event_name);
}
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
var ATTRIBUTE_ALIASES = {
  // no `class: 'className'` because we handle that separately
  formnovalidate: "formNoValidate",
  ismap: "isMap",
  nomodule: "noModule",
  playsinline: "playsInline",
  readonly: "readOnly",
  defaultvalue: "defaultValue",
  defaultchecked: "defaultChecked",
  srcobject: "srcObject",
  novalidate: "noValidate",
  allowfullscreen: "allowFullscreen",
  disablepictureinpicture: "disablePictureInPicture",
  disableremoteplayback: "disableRemotePlayback",
};
function normalize_attribute(name) {
  name = name.toLowerCase();
  return ATTRIBUTE_ALIASES[name] ?? name;
}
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
var RAW_TEXT_ELEMENTS =
  /** @type {const} */
  ["textarea", "script", "style", "title"];
function is_raw_text_element(name) {
  return RAW_TEXT_ELEMENTS.includes(
    /** @type {typeof RAW_TEXT_ELEMENTS[number]} */
    name,
  );
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var event_symbol = /* @__PURE__ */ Symbol("events");
var all_registered_events = /* @__PURE__ */ new Set();
var root_event_handles = /* @__PURE__ */ new Set();
function create_event(event_name, dom, handler, options = {}) {
  function target_handler(event2) {
    if (!options.capture) {
      handle_event_propagation.call(dom, event2);
    }
    if (!event2.cancelBubble) {
      return without_reactive_context(() => {
        return handler?.call(this, event2);
      });
    }
  }
  if (
    event_name.startsWith("pointer") ||
    event_name.startsWith("touch") ||
    event_name === "wheel"
  ) {
    target_handler.__removed = false;
    queue_micro_task(() => {
      if (!target_handler.__removed) {
        dom.addEventListener(event_name, target_handler, options);
      }
    });
  } else {
    dom.addEventListener(event_name, target_handler, options);
  }
  return target_handler;
}
function event(event_name, dom, handler, capture2, passive2) {
  var options = { capture: capture2, passive: passive2 };
  var target_handler = create_event(event_name, dom, handler, options);
  if (
    dom === document.body || // @ts-ignore
    dom === window || // @ts-ignore
    dom === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
    dom instanceof HTMLMediaElement
  ) {
    teardown(() => {
      target_handler.__removed = true;
      dom.removeEventListener(event_name, target_handler, options);
    });
  }
}
function delegated(event_name, element2, handler) {
  (element2[event_symbol] ??= {})[event_name] = handler;
}
function delegate(events) {
  for (var i = 0; i < events.length; i++) {
    all_registered_events.add(events[i]);
  }
  for (var fn of root_event_handles) {
    fn(events);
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
      var root12 =
        /** @type {Element} */
        get_first_child(fragment);
      if (is_fragment) {
        node = document.createDocumentFragment();
        while (get_first_child(root12)) {
          node.appendChild(
            /** @type {TemplateNode} */
            get_first_child(root12),
          );
        }
      } else {
        node = /** @type {Element} */ get_first_child(root12);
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
  #run(fn) {
    var previous_effect = active_effect;
    var previous_reaction = active_reaction;
    var previous_ctx = component_context;
    set_active_effect(this.#effect);
    set_active_reaction(this.#effect);
    set_component_context(this.#effect.ctx);
    try {
      Batch.ensure();
      return fn();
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
      var result;
      try {
        result = this.transform_error(error);
      } catch (e) {
        invoke_error_boundary(e, this.#effect && this.#effect.parent);
        return;
      }
      if (
        result !== null &&
        typeof result === "object" &&
        typeof (/** @type {any} */ result.then) === "function"
      ) {
        result.then(
          handle_error_result,
          /** @param {unknown} e */
          (e) => invoke_error_boundary(e, this.#effect && this.#effect.parent),
        );
      } else {
        handle_error_result(result);
      }
    });
  }
};

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/render.js
var should_intro = true;
function set_should_intro(value) {
  should_intro = value;
}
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
    const instance2 = _mount(component2, { ...options, anchor });
    set_hydrating(false);
    return (
      /**  @type {Exports} */
      instance2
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
  { target, anchor, props = {}, events, context, intro = true, transformError },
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
        if (context) ctx.c = context;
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
  const fn = mounted_components.get(component2);
  if (fn) {
    mounted_components.delete(component2);
    return fn(options);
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
  ensure(key2, fn) {
    var batch =
      /** @type {Batch} */
      current_batch;
    var defer = should_defer_append();
    if (fn && !this.#onscreen.has(key2) && !this.#offscreen.has(key2)) {
      if (defer) {
        var fragment = document.createDocumentFragment();
        var target = create_text();
        fragment.append(target);
        this.#offscreen.set(key2, {
          effect: branch(() => fn(target)),
          fragment,
        });
      } else {
        this.#onscreen.set(
          key2,
          branch(() => fn(this.anchor)),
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
function if_block(node, fn, elseif = false) {
  var marker;
  if (hydrating) {
    marker = hydrate_node;
    hydrate_next();
  }
  var branches = new BranchManager(node);
  var flags2 = elseif ? EFFECT_TRANSPARENT : 0;
  function update_branch(key2, fn2) {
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
        branches.ensure(key2, fn2);
        set_hydrating(true);
        return;
      }
    }
    branches.ensure(key2, fn2);
  }
  block(() => {
    var has_branch = false;
    fn((fn2, key2 = 0) => {
      has_branch = true;
      update_branch(key2, fn2);
    });
    if (!has_branch) {
      update_branch(-1, null);
    }
  }, flags2);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/key.js
var NAN = /* @__PURE__ */ Symbol("NaN");
function key(node, get_key, render_fn) {
  if (hydrating) {
    hydrate_next();
  }
  var branches = new BranchManager(node);
  var legacy = !is_runes();
  block(() => {
    var key2 = get_key();
    if (key2 !== key2) {
      key2 = /** @type {any} */ NAN;
    }
    if (legacy && key2 !== null && typeof key2 === "object") {
      key2 = /** @type {V} */ {};
    }
    branches.ensure(key2, render_fn);
  });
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
    var array = get(each_array);
    state2.fallback = fallback2;
    reconcile(state2, array, anchor, flags2, get_key);
    if (fallback2 !== null) {
      if (array.length === 0) {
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
    var array =
      /** @type {V[]} */
      get(each_array);
    var length = array.length;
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
      var value = array[index2];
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
        validate_each_keys(array, get_key);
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
function reconcile(state2, array, anchor, flags2, get_key) {
  var is_animated = (flags2 & EACH_IS_ANIMATED) !== 0;
  var length = array.length;
  var items = state2.items;
  var current = skip_to_branch(state2.effect.first);
  var seen2;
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
      value = array[i];
      key2 = get_key(value, i);
      effect2 = /** @type {EachItem} */ items.get(key2).e;
      if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
        effect2.nodes?.a?.measure();
        (to_animate ??= /* @__PURE__ */ new Set()).add(effect2);
      }
    }
  }
  for (i = 0; i < length; i += 1) {
    value = array[i];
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
      if (seen2 !== void 0 && seen2.has(effect2)) {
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
            seen2.delete(stashed[j]);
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
          seen2.delete(effect2);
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
        (seen2 ??= /* @__PURE__ */ new Set()).add(current);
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
  if (current !== null || seen2 !== void 0) {
    var to_destroy = [];
    if (seen2 !== void 0) {
      for (effect2 of seen2) {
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
function validate_each_keys(array, key_fn) {
  const keys = /* @__PURE__ */ new Map();
  const length = array.length;
  for (let i = 0; i < length; i++) {
    const key2 = key_fn(array[i], i);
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function snippet(node, get_snippet, ...args) {
  var branches = new BranchManager(node);
  block(() => {
    const snippet2 = get_snippet() ?? null;
    if (dev_fallback_default && snippet2 == null) {
      invalid_snippet();
    }
    branches.ensure(
      snippet2,
      snippet2 && ((anchor) => snippet2(anchor, ...args)),
    );
  }, EFFECT_TRANSPARENT);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function component(node, get_component, render_fn) {
  var hydration_start_node;
  if (hydrating) {
    hydration_start_node = hydrate_node;
    hydrate_next();
  }
  var branches = new BranchManager(node);
  block(() => {
    var component2 = get_component() ?? null;
    if (hydrating) {
      var data = read_hydration_instruction(
        /** @type {TemplateNode} */
        hydration_start_node,
      );
      var server_had_component = data === HYDRATION_START;
      var client_has_component = component2 !== null;
      if (server_had_component !== client_has_component) {
        var anchor = skip_nodes();
        set_hydrate_node(anchor);
        branches.anchor = anchor;
        set_hydrating(false);
        branches.ensure(
          component2,
          component2 && ((target) => render_fn(target, component2)),
        );
        set_hydrating(true);
        return;
      }
    }
    branches.ensure(
      component2,
      component2 && ((target) => render_fn(target, component2)),
    );
  }, EFFECT_TRANSPARENT);
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/transitions.js
var animation_effect_override = null;
function set_animation_effect_override(v) {
  animation_effect_override = v;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-element.js
function element(node, get_tag, is_svg, render_fn, get_namespace, location) {
  let was_hydrating = hydrating;
  if (hydrating) {
    hydrate_next();
  }
  var filename =
    dev_fallback_default && location && component_context?.function[FILENAME];
  var element2 = null;
  if (hydrating && hydrate_node.nodeType === ELEMENT_NODE) {
    element2 = /** @type {Element} */ hydrate_node;
    hydrate_next();
  }
  var anchor =
    /** @type {TemplateNode} */
    hydrating ? hydrate_node : node;
  var parent_effect =
    /** @type {Effect} */
    active_effect;
  var branches = new BranchManager(anchor, false);
  block(() => {
    const next_tag = get_tag() || null;
    var ns = get_namespace
      ? get_namespace()
      : is_svg || next_tag === "svg"
        ? NAMESPACE_SVG
        : void 0;
    if (next_tag === null) {
      branches.ensure(null, null);
      set_should_intro(true);
      return;
    }
    branches.ensure(next_tag, (anchor2) => {
      if (next_tag) {
        var is_hydrating = hydrating;
        element2 = hydrating
          ? /** @type {Element} */
            element2
          : create_element(next_tag, ns);
        if (dev_fallback_default && location) {
          element2.__svelte_meta = {
            parent: dev_stack,
            loc: {
              file: filename,
              line: location[0],
              column: location[1],
            },
          };
        }
        assign_nodes(element2, element2);
        if (render_fn) {
          var tmp_comment = null;
          if (hydrating && is_raw_text_element(next_tag)) {
            element2.append((tmp_comment = document.createComment("")));
          }
          var child_anchor = hydrating
            ? get_first_child(element2)
            : element2.appendChild(create_text());
          if (hydrating) {
            if (child_anchor === null) {
              set_hydrating(false);
            } else {
              set_hydrate_node(child_anchor);
            }
          }
          set_animation_effect_override(parent_effect);
          render_fn(element2, child_anchor);
          tmp_comment?.remove();
          set_animation_effect_override(null);
        }
        active_effect.nodes.end = element2;
        if (!is_hydrating) anchor2.before(element2);
      }
      if (hydrating) {
        set_hydrate_node(anchor2);
      }
    });
    set_should_intro(true);
    return () => {
      if (next_tag) {
        set_should_intro(false);
      }
    };
  }, EFFECT_TRANSPARENT);
  teardown(() => {
    set_should_intro(true);
  });
  if (was_hydrating) {
    set_hydrating(true);
    set_hydrate_node(anchor);
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function attach(node, get_fn) {
  var fn = void 0;
  var e;
  managed(() => {
    if (fn !== (fn = get_fn())) {
      if (e) {
        destroy_effect(e);
        e = null;
      }
      if (fn) {
        e = branch(() => {
          effect(() =>
            /** @type {(node: Element) => void} */
            fn(node),
          );
        });
      }
    }
  });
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
function to_class(value, hash2, directives) {
  var classname = value == null ? "" : "" + value;
  if (hash2) {
    classname = classname ? classname + " " + hash2 : hash2;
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
function set_class(dom, is_html, value, hash2, prev_classes, next_classes) {
  var prev =
    /** @type {any} */
    dom[CLASS_CACHE];
  if (hydrating || prev !== value || prev === void 0) {
    var next_class_name = to_class(value, hash2, next_classes);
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function set_selected(option, selected) {
  if (selected) {
    if (!option.hasAttribute("selected")) option.setAttribute("selected", "");
  } else {
    option.removeAttribute("selected");
  }
}
function set_default_select_value(select, value) {
  var mounting = !("__defaultValue" in select);
  if (!mounting && select.__defaultValue === value) return;
  select.__defaultValue = value;
  apply_default_select_value(select, !mounting || "__value" in select);
}
function apply_default_select_value(select, preserve) {
  var value = select.__defaultValue;
  var multiple = select.multiple;
  var values = multiple ? (value ?? []) : null;
  if (multiple && !is_array(values)) return;
  var index2 = select.selectedIndex;
  var selected = preserve && multiple ? new Set(select.selectedOptions) : null;
  for (var option of select.options) {
    var option_value = get_option_value(option);
    set_selected(
      option,
      multiple
        ? /** @type {any[]} */
          values.includes(option_value)
        : is(option_value, value),
    );
  }
  if (!preserve) return;
  if (selected !== null) {
    for (option of select.options) {
      var was_selected = selected.has(option);
      if (option.selected !== was_selected) option.selected = was_selected;
    }
  } else if (select.selectedIndex !== index2) {
    select.selectedIndex = index2;
  }
}
function select_option(select, value, mounting = false) {
  if (select.multiple) {
    if (value == void 0) {
      return;
    }
    if (!is_array(value)) {
      return select_multiple_invalid_value();
    }
    for (var option of select.options) {
      option.selected = value.includes(get_option_value(option));
    }
    return;
  }
  for (option of select.options) {
    var option_value = get_option_value(option);
    if (is(option_value, value)) {
      option.selected = true;
      return;
    }
  }
  if (!mounting || value !== void 0) {
    select.selectedIndex = -1;
  }
}
function init_select(select) {
  var observer = new MutationObserver((entries) => {
    if (entries.every(is_selectedcontent_mutation)) return;
    if ("__defaultValue" in select) {
      apply_default_select_value(select, false);
    }
    if ("__value" in select) {
      select_option(select, select.__value);
    }
  });
  observer.observe(select, {
    // Listen to option element changes
    childList: true,
    subtree: true,
    // because of <optgroup>
    // Listen to option element value attribute changes
    // (doesn't get notified of select value changes,
    // because that property is not reflected as an attribute)
    attributes: true,
    attributeFilter: ["value"],
  });
  teardown(() => {
    observer.disconnect();
  });
}
function get_option_value(option) {
  if ("__value" in option) {
    return option.__value;
  } else {
    return option.value;
  }
}
function is_selectedcontent_mutation(entry) {
  if (
    /** @type {Element} */
    entry.target.closest("selectedcontent") !== null
  ) {
    return true;
  }
  if (entry.type === "childList") {
    var nodes = [...entry.addedNodes, ...entry.removedNodes];
    return (
      nodes.length > 0 &&
      nodes.every((node) => node.nodeName === "SELECTEDCONTENT")
    );
  }
  return false;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var CLASS = /* @__PURE__ */ Symbol("class");
var STYLE = /* @__PURE__ */ Symbol("style");
var IS_CUSTOM_ELEMENT = /* @__PURE__ */ Symbol("is custom element");
var IS_HTML = /* @__PURE__ */ Symbol("is html");
var LINK_TAG = IS_XHTML ? "link" : "LINK";
var INPUT_TAG = IS_XHTML ? "input" : "INPUT";
var OPTION_TAG = IS_XHTML ? "option" : "OPTION";
var SELECT_TAG = IS_XHTML ? "select" : "SELECT";
var PROGRESS_TAG = IS_XHTML ? "progress" : "PROGRESS";
function remove_input_defaults(input) {
  if (!hydrating) return;
  var already_removed = false;
  var remove_defaults = () => {
    if (already_removed) return;
    already_removed = true;
    if (input.hasAttribute("value")) {
      var value = input.value;
      set_attribute2(input, "value", null);
      input.value = value;
    }
    if (input.hasAttribute("checked")) {
      var checked = input.checked;
      set_attribute2(input, "checked", null);
      input.checked = checked;
    }
  };
  input[FORM_RESET_HANDLER] = remove_defaults;
  queue_micro_task(remove_defaults);
  add_form_reset_listener();
}
function set_value(element2, value) {
  var attributes = get_attributes(element2);
  if (
    attributes.value ===
      (attributes.value = value ?? void 0) || // treat null and undefined the same for the initial value // @ts-expect-error
    // `progress` elements always need their value set when it's `0`
    (element2.value === value &&
      (value !== 0 || element2.nodeName !== PROGRESS_TAG))
  ) {
    return;
  }
  element2.value = value ?? "";
}
function set_checked(element2, checked) {
  var attributes = get_attributes(element2);
  if (
    attributes.checked ===
    (attributes.checked = checked ?? void 0) // treat null and undefined the same for the initial value
  ) {
    return;
  }
  element2.checked = checked;
}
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
function set_custom_element_data(node, prop2, value) {
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  let was_hydrating = hydrating;
  if (hydrating) {
    set_hydrating(false);
  }
  set_active_reaction(null);
  set_active_effect(null);
  try {
    if (
      // `style` should use `set_attribute` rather than the setter
      prop2 !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
      // because during their upgrade/instantiation they might add more setters.
      // Instead, fall back to a simple "an object, then set as property" heuristic.
      (setters_cache.has(node.getAttribute("is") || node.nodeName) || // customElements may not be available in browser extension contexts
      !customElements ||
      customElements.get(node.getAttribute("is") || node.nodeName.toLowerCase())
        ? get_setters(node).has(prop2)
        : value && typeof value === "object")
    ) {
      node[prop2] = value;
    } else {
      set_attribute2(node, prop2, value == null ? value : String(value));
    }
  } finally {
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
    if (was_hydrating) {
      set_hydrating(true);
    }
  }
}
function set_attributes(
  element2,
  prev,
  next2,
  css_hash,
  should_remove_defaults = false,
  skip_warning = false,
) {
  if (hydrating && should_remove_defaults && element2.nodeName === INPUT_TAG) {
    if (!("defaultValue" in next2 || "defaultChecked" in next2)) {
      remove_input_defaults(
        /** @type {HTMLInputElement} */
        element2,
      );
    }
  }
  var attributes = get_attributes(element2);
  var is_custom_element = attributes[IS_CUSTOM_ELEMENT];
  var preserve_attribute_case = !attributes[IS_HTML];
  let is_hydrating_custom_element = hydrating && is_custom_element;
  if (is_hydrating_custom_element) {
    set_hydrating(false);
  }
  var current = prev || {};
  var is_option_element = element2.nodeName === OPTION_TAG;
  var is_select_element = element2.nodeName === SELECT_TAG;
  try {
    for (var key2 in prev) {
      if (!(key2 in next2) && key2[0] + key2[1] !== "$$") {
        next2[key2] = null;
      }
    }
    if (next2.class) {
      next2.class = clsx2(next2.class);
    } else if (css_hash || next2[CLASS]) {
      next2.class = null;
    }
    if (next2[STYLE]) {
      next2.style ??= null;
    }
    var setters = get_setters(element2);
    if (
      element2.nodeName === INPUT_TAG &&
      "type" in next2 &&
      ("value" in next2 || "__value" in next2)
    ) {
      var type = next2.type;
      if (
        type !== current.type ||
        (type === void 0 && element2.hasAttribute("type"))
      ) {
        current.type = type;
        set_attribute2(element2, "type", type, skip_warning);
      }
    }
    for (const key3 in next2) {
      let value = next2[key3];
      if (is_option_element && key3 === "value" && value == null) {
        element2.value = element2.__value = "";
        current[key3] = value;
        continue;
      }
      if (key3 === "class") {
        var is_html = element2.namespaceURI === "http://www.w3.org/1999/xhtml";
        set_class(
          element2,
          is_html,
          value,
          css_hash,
          prev?.[CLASS],
          next2[CLASS],
        );
        current[key3] = value;
        current[CLASS] = next2[CLASS];
        continue;
      }
      if (key3 === "style") {
        set_style(element2, value, prev?.[STYLE], next2[STYLE]);
        current[key3] = value;
        current[STYLE] = next2[STYLE];
        continue;
      }
      var prev_value = current[key3];
      if (
        value === prev_value &&
        !(value === void 0 && element2.hasAttribute(key3))
      ) {
        continue;
      }
      current[key3] = value;
      var prefix = key3[0] + key3[1];
      if (prefix === "$$") continue;
      if (prefix === "on") {
        const opts = {};
        const event_handle_key = "$$" + key3;
        let event_name = key3.slice(2);
        var is_delegated = can_delegate_event(event_name);
        if (is_capture_event(event_name)) {
          event_name = event_name.slice(0, -7);
          opts.capture = true;
        }
        if (!is_delegated && prev_value) {
          if (value != null) continue;
          element2.removeEventListener(
            event_name,
            current[event_handle_key],
            opts,
          );
          current[event_handle_key] = null;
        }
        if (is_delegated) {
          delegated(event_name, element2, value);
          delegate([event_name]);
        } else if (value != null) {
          let handle = function (evt) {
            current[key3].call(this, evt);
          };
          current[event_handle_key] = create_event(
            event_name,
            element2,
            handle,
            opts,
          );
        }
      } else if (key3 === "style") {
        set_attribute2(element2, key3, value);
      } else if (key3 === "autofocus") {
        autofocus(
          /** @type {HTMLElement} */
          element2,
          Boolean(value),
        );
      } else if (
        !is_custom_element &&
        (key3 === "__value" || (key3 === "value" && value != null))
      ) {
        element2.__value = value;
        if (
          prev_value == null || // @ts-ignore
          element2.value !== value ||
          (value === 0 && element2.nodeName === PROGRESS_TAG)
        ) {
          element2.value = value;
        }
      } else if (key3 === "selected" && is_option_element) {
        set_selected(
          /** @type {HTMLOptionElement} */
          element2,
          value,
        );
      } else {
        var name = key3;
        if (!preserve_attribute_case) {
          name = normalize_attribute(name);
        }
        var is_default = name === "defaultValue" || name === "defaultChecked";
        if (is_select_element && name === "defaultValue") continue;
        if (value == null && !is_custom_element && !is_default) {
          attributes[key3] = null;
          if (name === "value" || name === "checked") {
            let input =
              /** @type {HTMLInputElement} */
              element2;
            const use_default = prev === void 0;
            if (name === "value") {
              let previous = input.defaultValue;
              input.removeAttribute(name);
              input.defaultValue = previous;
              input.value = input.__value = use_default ? previous : null;
            } else {
              let previous = input.defaultChecked;
              input.removeAttribute(name);
              input.defaultChecked = previous;
              input.checked = use_default ? previous : false;
            }
          } else {
            element2.removeAttribute(key3);
          }
        } else if (
          is_default ||
          ((is_custom_element || typeof value !== "string") &&
            setters.has(name))
        ) {
          element2[name] = value;
          if (name in attributes) attributes[name] = UNINITIALIZED;
        } else if (typeof value !== "function") {
          set_attribute2(element2, name, value, skip_warning);
        }
      }
    }
  } finally {
    if (is_hydrating_custom_element) {
      set_hydrating(true);
    }
  }
  return current;
}
function attribute_effect(
  element2,
  fn,
  sync = [],
  async2 = [],
  blockers = [],
  css_hash,
  should_remove_defaults = false,
  skip_warning = false,
) {
  flatten(blockers, sync, async2, (values) => {
    var prev = void 0;
    var effects = {};
    var is_select = element2.nodeName === SELECT_TAG;
    var inited = false;
    managed(() => {
      var next2 = fn(...values.map(get));
      var current = set_attributes(
        element2,
        prev,
        next2,
        css_hash,
        should_remove_defaults,
        skip_warning,
      );
      if (inited && is_select) {
        var select2 =
          /** @type {HTMLSelectElement} */
          element2;
        if ("defaultValue" in next2) {
          set_default_select_value(select2, next2.defaultValue);
        }
        if ("value" in next2) {
          select_option(select2, next2.value);
        }
      }
      for (let symbol of Object.getOwnPropertySymbols(effects)) {
        if (!next2[symbol]) destroy_effect(effects[symbol]);
      }
      for (let symbol of Object.getOwnPropertySymbols(next2)) {
        var n = next2[symbol];
        if (
          symbol.description === ATTACHMENT_KEY &&
          (!prev || n !== prev[symbol])
        ) {
          if (effects[symbol]) destroy_effect(effects[symbol]);
          effects[symbol] = branch(() => attach(element2, () => n));
        }
        current[symbol] = n;
      }
      prev = current;
    });
    if (is_select) {
      var select =
        /** @type {HTMLSelectElement} */
        element2;
      effect(() => {
        var attrs =
          /** @type {Record<string | symbol, any>} */
          prev;
        if ("defaultValue" in attrs) {
          set_default_select_value(select, attrs.defaultValue);
        }
        select_option(select, attrs.value, true);
        init_select(select);
      });
    }
    inited = true;
  });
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function bind_value(input, get3, set2 = get3) {
  var batches = /* @__PURE__ */ new WeakSet();
  listen_to_event_and_reset_event(input, "input", async (is_reset) => {
    if (dev_fallback_default && input.type === "checkbox") {
      bind_invalid_checkbox_value();
    }
    var value = is_reset ? input.defaultValue : input.value;
    value = is_numberlike_input(input) ? to_number(value) : value;
    set2(value);
    if (current_batch !== null) {
      batches.add(current_batch);
    }
    await tick();
    if (value !== (value = get3())) {
      var start = input.selectionStart;
      var end = input.selectionEnd;
      var length = input.value.length;
      input.value = value ?? "";
      if (end !== null) {
        var new_length = input.value.length;
        if (start === end && end === length && new_length > length) {
          input.selectionStart = new_length;
          input.selectionEnd = new_length;
        } else {
          input.selectionStart = start;
          input.selectionEnd = Math.min(end, new_length);
        }
      }
    }
  });
  if (
    // If we are hydrating and the value has since changed,
    // then use the updated value from the input instead.
    (hydrating && input.defaultValue !== input.value) || // If defaultValue is set, then value == defaultValue
    // TODO Svelte 6: remove input.value check and set to empty string?
    (untrack(get3) == null && input.value)
  ) {
    set2(is_numberlike_input(input) ? to_number(input.value) : input.value);
    if (current_batch !== null) {
      batches.add(current_batch);
    }
  }
  render_effect(() => {
    if (dev_fallback_default && input.type === "checkbox") {
      bind_invalid_checkbox_value();
    }
    var value = get3();
    if (input === document.activeElement) {
      var batch =
        /** @type {Batch} */
        async_mode_flag ? previous_batch : current_batch;
      if (batches.has(batch)) {
        return;
      }
    }
    if (is_numberlike_input(input) && value === to_number(input.value)) {
      return;
    }
    if (input.type === "date" && !value && !input.value) {
      return;
    }
    if (value !== input.value) {
      input.value = value ?? "";
    }
  });
}
function is_numberlike_input(input) {
  var type = input.type;
  return type === "number" || type === "range";
}
function to_number(value) {
  return value === "" ? null : +value;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/size.js
var ResizeObserverSingleton = class _ResizeObserverSingleton {
  /** */
  #listeners = /* @__PURE__ */ new WeakMap();
  /** @type {ResizeObserver | undefined} */
  #observer;
  /** @type {ResizeObserverOptions} */
  #options;
  /** @static */
  static entries = /* @__PURE__ */ new WeakMap();
  /** @param {ResizeObserverOptions} options */
  constructor(options) {
    this.#options = options;
  }
  /**
   * @param {Element} element
   * @param {(entry: ResizeObserverEntry) => any} listener
   */
  observe(element2, listener) {
    var listeners2 = this.#listeners.get(element2) || /* @__PURE__ */ new Set();
    listeners2.add(listener);
    this.#listeners.set(element2, listeners2);
    this.#getObserver().observe(element2, this.#options);
    return () => {
      var listeners3 = this.#listeners.get(element2);
      listeners3.delete(listener);
      if (listeners3.size === 0) {
        this.#listeners.delete(element2);
        this.#observer.unobserve(element2);
      }
    };
  }
  #getObserver() {
    return (
      this.#observer ??
      (this.#observer = new ResizeObserver(
        /** @param {any} entries */
        (entries) => {
          for (var entry of entries) {
            _ResizeObserverSingleton.entries.set(entry.target, entry);
            for (var listener of this.#listeners.get(entry.target) || []) {
              listener(entry);
            }
          }
        },
      ))
    );
  }
};
var resize_observer_border_box = /* @__PURE__ */ new ResizeObserverSingleton({
  box: "border-box",
});
function bind_element_size(element2, type, set2) {
  var unsub = resize_observer_border_box.observe(element2, () =>
    set2(element2[type]),
  );
  effect(() => {
    untrack(() => set2(element2[type]));
    return unsub;
  });
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function is_bound_this(bound_value, element_or_component) {
  return (
    bound_value === element_or_component ||
    bound_value?.[STATE_SYMBOL] === element_or_component
  );
}
function bind_this(
  element_or_component = mark_as_component(),
  update2,
  get_value,
  get_parts,
) {
  var component_effect =
    /** @type {ComponentContext} */
    component_context.r;
  var parent =
    /** @type {Effect} */
    active_effect;
  effect(() => {
    var old_parts;
    var parts;
    render_effect(() => {
      old_parts = parts;
      parts = get_parts?.() || [];
      untrack(() => {
        if (!is_bound_this(get_value(...parts), element_or_component)) {
          update2(element_or_component, ...parts);
          if (
            old_parts &&
            is_bound_this(get_value(...old_parts), element_or_component)
          ) {
            update2(null, ...old_parts);
          }
        }
      });
    });
    return () => {
      let p = parent;
      while (
        p !== component_effect &&
        p.parent !== null &&
        p.parent.f & DESTROYING
      ) {
        p = p.parent;
      }
      const teardown2 = () => {
        if (parts && is_bound_this(get_value(...parts), element_or_component)) {
          update2(null, ...parts);
        }
      };
      const original_teardown = p.teardown;
      p.teardown = () => {
        teardown2();
        original_teardown?.();
      };
    };
  });
  return element_or_component;
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/store/utils.js
function subscribe_to_store(store, run3, invalidate) {
  if (store == null) {
    run3(void 0);
    if (invalidate) invalidate(void 0);
    return noop;
  }
  const unsub = untrack(() =>
    store.subscribe(
      run3,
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
  function update2(fn) {
    set2(
      fn(
        /** @type {T} */
        value,
      ),
    );
  }
  function subscribe(run3, invalidate = noop) {
    const subscriber = [run3, invalidate];
    subscribers.add(subscriber);
    if (subscribers.size === 1) {
      stop = start(set2, update2) || noop;
    }
    run3(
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
function capture_store_binding(fn) {
  var previous_is_store_binding = is_store_binding;
  try {
    is_store_binding = false;
    return [fn(), is_store_binding];
  } finally {
    is_store_binding = previous_is_store_binding;
  }
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/reactivity/props.js
var rest_props_handler = {
  get(target, key2) {
    if (target.exclude.has(key2)) return;
    return target.props[key2];
  },
  set(target, key2) {
    if (dev_fallback_default) {
      props_rest_readonly(`${target.name}.${String(key2)}`);
    }
    return false;
  },
  getOwnPropertyDescriptor(target, key2) {
    if (target.exclude.has(key2)) return;
    if (key2 in target.props) {
      return {
        enumerable: true,
        configurable: true,
        value: target.props[key2],
      };
    }
  },
  has(target, key2) {
    if (target.exclude.has(key2)) return false;
    return key2 in target.props;
  },
  ownKeys(target) {
    return Reflect.ownKeys(target.props).filter(
      (key2) => !target.exclude.has(key2),
    );
  },
};
// @__NO_SIDE_EFFECTS__
function rest_props(props, exclude, name) {
  return new Proxy(
    dev_fallback_default ? { props, exclude, name } : { props, exclude },
    rest_props_handler,
  );
}
var spread_props_handler = {
  get(target, key2) {
    let i = target.props.length;
    while (i--) {
      let p = target.props[i];
      if (is_function(p)) p = p();
      if (typeof p === "object" && p !== null && key2 in p) return p[key2];
    }
  },
  set(target, key2, value) {
    let i = target.props.length;
    while (i--) {
      let p = target.props[i];
      if (is_function(p)) p = p();
      const desc = get_descriptor(p, key2);
      if (desc && desc.set) {
        desc.set(value);
        return true;
      }
    }
    return false;
  },
  getOwnPropertyDescriptor(target, key2) {
    let i = target.props.length;
    while (i--) {
      let p = target.props[i];
      if (is_function(p)) p = p();
      if (typeof p === "object" && p !== null && key2 in p) {
        const descriptor = get_descriptor(p, key2);
        if (descriptor && !descriptor.configurable) {
          descriptor.configurable = true;
        }
        return descriptor;
      }
    }
  },
  has(target, key2) {
    if (key2 === STATE_SYMBOL || key2 === LEGACY_PROPS) return false;
    for (let p of target.props) {
      if (is_function(p)) p = p();
      if (p != null && key2 in p) return true;
    }
    return false;
  },
  ownKeys(target) {
    const keys = [];
    for (let p of target.props) {
      if (is_function(p)) p = p();
      if (!p) continue;
      for (const key2 in p) {
        if (!keys.includes(key2)) keys.push(key2);
      }
      for (const key2 of Object.getOwnPropertySymbols(p)) {
        if (!keys.includes(key2)) keys.push(key2);
      }
    }
    return keys;
  },
};
function spread_props(...props) {
  return new Proxy({ props }, spread_props_handler);
}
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
  $on(event2, callback) {
    this.#events[event2] = this.#events[event2] || [];
    const cb = (...args) => callback.call(this, ...args);
    this.#events[event2].push(cb);
    return () => {
      this.#events[event2] = this.#events[event2].filter(
        /** @param {any} fn */
        (fn) => fn !== cb,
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
function get_custom_element_value(prop2, value, props_definition, transform) {
  const type = props_definition[prop2]?.type;
  value =
    type === "Boolean" && typeof value !== "boolean" ? value != null : value;
  if (!transform || !props_definition[prop2]) {
    return value;
  } else if (transform === "toAttribute") {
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
  const result = {};
  element2.childNodes.forEach((node) => {
    result[
      /** @type {Element} node */
      node.slot || "default"
    ] = true;
  });
  return result;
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
function onMount(fn) {
  if (component_context === null) {
    lifecycle_outside_component("onMount");
  }
  if (legacy_mode_flag && component_context.l !== null) {
    init_update_callbacks(component_context).m.push(fn);
  } else {
    user_effect(() => {
      const cleanup = untrack(fn);
      if (typeof cleanup === "function")
        return (
          /** @type {() => void} */
          cleanup
        );
    });
  }
}
function init_update_callbacks(context) {
  var l =
    /** @type {ComponentContextLegacy} */
    context.l;
  return (l.u ??= { a: [], b: [], m: [] });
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/version.js
var PUBLIC_VERSION = "5";

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/disclose-version.js
if (typeof window !== "undefined") {
  ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(
    PUBLIC_VERSION,
  );
}

// node_modules/.pnpm/cn@0.5.2/node_modules/cn/dist/tables.js
var P = 48;
var U = (s, o = 0) => {
  const out = new Int32Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) - P - o;
  return out;
};
var PS = (counts) => {
  const out = new Int32Array(counts.length + 1);
  for (let i = 0; i < counts.length; i++) out[i + 1] = out[i] + counts[i];
  return out;
};
var DZ = (s) => {
  const out = new Int32Array(s.length);
  let a = 0;
  for (let i = 0; i < s.length; i++) {
    const z = s.charCodeAt(i) - P;
    a += (z >>> 1) ^ -(z & 1);
    out[i] = a;
  }
  return out;
};
var GROUP_COUNT = 384;
var customValidatorNames = [];
var edgeStart = PS(
  U(
    "E0500002005282000000002000150000020021820000011200000003022202000300004200120000200420001200021200301200010400162000010000220021010:2192001200220012000220012000200200200400010200040000000000400200108200110100000022010313000162002000020020012020080213000228200000000082000000000120002000120020020040101020300130001001010",
  ),
);
var labelStart = PS(
  U(
    ":11111111211111119311546544411119731869:671397415686432441111111111161114151214313433415:78311132233313187211117221449443411141111151152226611131111112212518142224214215421421542142424242516171151615616347111111111197911327451111111111111111111113134714133513411111311111111111111111111112444411111342312715245411117:3",
  ),
);
var labelText =
  "@containerabcdefghinlmoprstunderlineviawzccentlignnimatespectuto-colsrowsaglorightnessckdrop-sisbcontrastfiltergrayscalehue-rotateinvertopacityslurrightnessaturateepia-coniclinearpositionradialsizeockurrderttom-belrstxyespacing-xyaretoursorlnt-umnsendspantartainentrasteividerop-shadowurationcorationlay-xyasendillexontromlter-featuresstretchapr-xyayscaleidow-colsrowsue-rotatedentlinesetvert-beringsxyeshadoweiadingftnest-clamp-imageabein-lrstxyskx--b-coniclpositionrsizet-x-y-fromto-fromto-inearfromto-fromto-adialfromto-fromtofromtofromtofromtoblockhinlinew-screenesblockhinlinewbjectpacityrutlinederigin-offsetbelrstxyesrspective-originaceholderioghtng-offsettateundedw-xyz-belrstlreseslr-endspantartaturatecepiahizekewpace-taleroll-xyz-barmpbelrstxyesbelrstxyes-thumbrackadowrink-xyxyartrokeabextora-shadowpckingnsformitionlate-xyz-offsetill-changeoom";
var edgeTarget = (() => {
  const N = edgeStart.length - 1;
  const sizes = new Int32Array(N);
  for (let i = N - 1; i >= 0; i--) {
    let s = 1;
    let c = i + 1;
    for (let k = edgeStart[i]; k < edgeStart[i + 1]; k++) {
      s += sizes[c];
      c += sizes[c];
    }
    sizes[i] = s;
  }
  const out = new Int32Array(edgeStart[N]);
  let e = 0;
  for (let i = 0; i < N; i++) {
    let c = i + 1;
    for (let k = edgeStart[i]; k < edgeStart[i + 1]; k++) {
      out[e++] = c;
      c += sizes[c];
    }
  }
  return out;
})();
var nodeGroup = U(
  "02000000000000900<=0?000B000F00F00\u014FI0J0LNPRTVX0000]_a00000000000000000000000rst0000000z\u014F00000000000\x85\u014F000\x880000\u014F000000\x900000\x970000000000000000000000000000000000000000000000000000\xCB000000000000000000000\xDE000000000000000000\xF00000000\xF80\xF9\xFA\xFB\xFC\xFD\xFE\xFF\u0100\u0101\u0102\u0103\u0104\u0105\u0106000000000000000000000000000000000000000000\u01270\u0128\u012A00000000000000000000\u013C\u013D00000\u016C000000",
  1,
);
var vlistPat = PS(U("123333359346463635126536711576"));
var vlistOps = U(
  "93203242332583253248325D>E?F@03263243255B:032523853:0325B:8GA032542H<C=12727B:0328432553;D>E?3257D>032585:0325B:;0328B:032",
);
var vlistRef = U(
  "012113445661666666789111:5;;;;;;;;444;;;:62999<1161=62>>?61:21@ABCD4446996:64E:::;:?::64:F114GHHIHHHHIHH1HH1HH1HHHHHH::EEJ4444::EE4444441691;644444114244444:;K6666555555555555555999666664444444444444444444444226?6:66644L9M?D:111::::6DE199",
);
var vlistGroup = DZ(
  "020200202020020020020020020020200200200200200200200002020202001003040106000200200200200200200200200200200200200200200200200200200200200200200200200200200200020020020020020020002020200202002002002002002002002002002020002002020020200220200200200200200200200200200200020020020000200020002000200200200020020020002000200200200020020202002020202000200200020022000200200020020002002000200220002002000200W0Z00020020002002020002002000200g0j0002002000200200020020002002000200200020020002000200002000002002002002002000200020000200002002002002002002002020020020200200200200200200200200202020020020020020020020020002002002020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020002002002002002002000200200200200200200200200200020202020002000200020002002002002000020200200",
);
var nodeVlist = (() => {
  const out = /* @__PURE__ */ new Int32Array(319).fill(-1);
  const A = DZ(
    "02422242:222222242224222242442222222422222244442242226224222426222422442462222422622222222626222462242622422622422424242422222222422222222242422222222222222222622442224222222222222224424442262222222222222222222226224222424242422224422422422222",
  );
  const V = DZ(
    "02222222222222222222202222222222222222222222221422222222222222222222222222222222222Y\\222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222221422222222222222222222222222222222222222\u013F\u0142222222222222222222",
  );
  for (let i = 0; i < A.length; i++) out[A[i]] = V[i];
  return out;
})();
var SETS =
  "container |break-after- all auto avoid avoid-page column left page right|break-before- all auto avoid avoid-page column left page right|break-inside-a uto void void-column void-page|box-decoration- clone slice|box- border content| contents flow-root hidden table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row table-row-group| not-sr-only sr-only|float- end left none right start|clear- both end left none right start|isolat e ion-auto|overflow- auto clip hidden scroll visible|overflow-x- auto clip hidden scroll visible|overflow-y- auto clip hidden scroll visible|overscroll- auto contain none|overscroll-x- auto contain none|overscroll-y- auto contain none| absolute fixed relative static sticky| collapse invisible visible|justify- around baseline between center center-safe end end-safe evenly normal start stretch|justify-items- center center-safe end end-safe normal start stretch|justify-self- auto center center-safe end end-safe start stretch|items- baseline baseline-last center center-safe end end-safe start stretch|self- auto baseline baseline-last center center-safe end end-safe start stretch|place-content- around baseline between center center-safe end end-safe evenly start stretch|place-items- baseline center center-safe end end-safe start stretch|place-self- auto center center-safe end end-safe start stretch| antialiased subpixel-antialiased| italic not-italic|normal-nums |ordinal |slashed-zero | lining-nums oldstyle-nums| proportional-nums tabular-nums| diagonal-fractions stacked-fractions| no-underline overline| capitalize lowercase normal-case uppercase|truncate |whitespace- break-spaces normal nowrap pre pre-line pre-wrap|break- all keep normal words|wrap- anywhere break-word normal|hyphens- auto manual none|mix-blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay plus-darker plus-lighter saturation screen soft-light|table- auto fixed|caption- bottom top|backface- hidden visible|appearance- auto none|scheme- dark light light-dark normal only-dark only-light|field-sizing- content fixed|pointer-events- auto none|resize  -none -x -y|snap- align-none center end start|snap- always normal|snap- both none x y|snap- mandatory proximity|touch- auto manipulation none|touch-pan- left right x|touch-pan- down up y|touch-pinch-zoom |select- all auto none text|forced-color-adjust- auto none| normal size| baseline bottom middle sub super text-bottom text-top top| bounce none ping pulse spin| auto square video| auto fr max min px|none | auto full px| fixed local scroll|clip- border content padding text|origin- border content padding| bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| no-repeat repeat repeat-round repeat-space repeat-x repeat-y| auto contain cover|blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay saturation screen soft-light|to- b bl br l r t tl tr| auto dvh fit full lh lvh max min px screen svh| dashed dotted double hidden none solid| collapse separate|px |auto |full | content none strict| inline-size size|layout |paint |style | around baseline between center center-safe end end-safe evenly normal start stretch| alias all-scroll auto cell col-resize context-menu copy crosshair default e-resize ew-resize grab grabbing help move n-resize ne-resize nesw-resize no-drop none not-allowed ns-resize nw-resize nwse-resize pointer progress row-resize s-resize se-resize sw-resize text vertical-text w-resize wait zoom-in zoom-out| dashed dotted double solid wavy| auto from-font|reverse |initial | in in-out initial linear out| col col-reverse row row-reverse| nowrap wrap wrap-reverse| auto initial none| black bold extrabold extralight light medium normal semibold thin| condensed expanded extra-condensed extra-expanded normal semi-condensed semi-expanded ultra-condensed ultra-expanded|flow- col col-dense dense row row-dense| none subgrid| auto dvh dvw fit full lh lvh lvw max min px screen svh svw| block flex grid table| auto dvw fit full lvw max min px screen svw| loose none normal px relaxed snug tight|through |item | inside outside| decimal disc none| auto px| clip-border clip-content clip-fill clip-padding clip-stroke clip-view no-clip| add exclude intersect subtract| alpha luminance match|origin- border content fill padding stroke view|type- alpha luminance| circle ellipse| closest-corner closest-side farthest-corner farthest-side|at- bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| dvh fit full lh lvh max min none px screen svh| auto dvh dvw fit full lh lvh lvw max min none px screen svh svw| dvw fit full lvw max min none px screen svw| auto dvh dvw fit full lvh lvw max min none prose px svh svw| auto dvh dvw fit full lvh lvw max min none px screen svh svw| contain cover fill none scale-down| first last none| distant dramatic midrange near none normal|inset | full none|3d | auto smooth|gutter- auto both stable| auto none thin| inner none| auto dvh dvw fit full lvh lvw max min px svh svw|base | center end justify left right start| clip ellipsis| balance nowrap pretty wrap| normal tight tighter wide wider widest| cpu gpu none| 3d flat| all colors none opacity shadow transform| discrete normal| full px| auto dvh dvw fit full lvh lvw max min px screen svh svw| auto contents scroll transform"
    .split("|")
    .map((s) => {
      const tails = s.split(" ");
      const prefix = tails.shift();
      for (let i = 0; i < tails.length; i++) tails[i] = prefix + tails[i];
      return tails;
    });
var AA = DZ(
  "0000000000000000000000000000000000000000000000000000000000000262242:6@200000006:240B428:4422400002046044222426220026642642462026224222824220022400000000\\00N222422242222222224062242222222422226264222422222222222222442804222422222222222222222222220<4<0204260002444020204224422",
);
var AG = DZ(
  "\u0260222222222222222222222222222222222222222222222222222222222222\u02D54222226>6\u02B022\u02B7\u02BA\u02B7\u02BA\u02B742\u02B42\u029322>621422\u0276222\u0279\u027C\u0277\u027A\u0277\u027A22\u027142222\u02682\u026726622\u0258\u0253244\u01B8\u01B5222]d24242\u01D6\u01D3\u019A\xC4\u022B2263\u0228\u0225\u02282222222\u01E3222222222222222222\u01C2\u01BD2\u01BE\u01B52222222422222\u019C\u019122222222222222222222144\u0166\u016322\u0162\u015F222222222222222222222\u01382\u013168\u0126\u0123\u0126\u0261\u01704\u0120\xAB\xAE\u011D822\u0114\u0111\u01142\u01132222622",
);
var AS = DZ(
  "02222222222222222222222222222222222222222222222222222222222222222202021422222222CF2200GJ021042222WZ222IL0ad2c10h2222U00X202[^2w0000120zy|}\x8022\x83\x86\x85:22z22222222222G000q\x86OVI00000{\x982\x99<40000\x8C\x9B@00000G\xA6\xA7000\xAA00000000000000\x8D021K\xAC\xAB00\xAE\x93000000000000000000000\x96222\x9BHGH_1\xB8222\xBD2\xBE2222\xC7\xCA000\xAD\xB02\xB1",
);
var litAnchor = /* @__PURE__ */ new Int32Array(987);
var litGroup = /* @__PURE__ */ new Int32Array(987);
var litPool = /* @__PURE__ */ new Int32Array(987);
var poolText = "";
var poolOffsets = /* @__PURE__ */ new Int32Array(1022);
{
  const tailRef = /* @__PURE__ */ new Map();
  let nextRef = 0;
  let e = 0;
  for (let i = 0; i < AA.length; i++)
    for (const tail of SETS[AS[i]]) {
      let r2 = tailRef.get(tail);
      if (r2 === void 0) {
        r2 = nextRef++;
        tailRef.set(tail, r2);
        poolOffsets[r2 * 2] = poolText.length;
        poolOffsets[r2 * 2 + 1] = tail.length;
        poolText += tail;
      }
      litAnchor[e] = AA[i];
      litGroup[e] = AG[i];
      litPool[e] = r2;
      e++;
    }
}
var adjGid = DZ("0b2N:222@R>F@286\xA62@H2D266226FB22B2>BD\\6N22222Z222D222p");
var adjStart = PS(U("1::24444432:442:44:44>222222:44:4421322511111311111114"));
var adjTgt = DZ(
  "2\x8A4A;33N=C@H4A;33N=C@<27;83:;8393NQ:3NQ\u02B0222\u02C9\xBA\u0174\u017D2R2=18c\u01B4\xC5\u0147\x9C=c\u011E\xDBC1\u0188\u01DD\u0208:\u012725=11D3A@4=<1;1DEr25;11B3?<6;:371BCn9@7=<8192>2E121@9@EHE@9>2T25511<398454131<=V25511<398454131<=\x84\u01A7N\u017E2\u0110\xE5242L222290000f22500\u025B000\u01D8222",
);
var patGid = U("\u0133");
var patTgt = U("\x97");
var postfixLookupGroups = U("1");
var orderSensitiveModifiers =
  "* ** after backdrop before details-content file first-letter first-line marker placeholder selection";
var tables_generated_default = {
  GROUP_COUNT,
  customValidatorNames,
  edgeStart,
  labelStart,
  labelText,
  edgeTarget,
  nodeGroup,
  nodeVlist,
  vlistPat,
  vlistOps,
  vlistRef,
  vlistGroup,
  litAnchor,
  litGroup,
  litPool,
  poolOffsets,
  poolText,
  adjGid,
  adjStart,
  adjTgt,
  patGid,
  patTgt,
  postfixLookupGroups,
  orderSensitiveModifiers,
};

// node_modules/.pnpm/cn@0.5.2/node_modules/cn/dist/engine.js
var IS_JSC = "line" in /* @__PURE__ */ new Error();
var EXTERNAL = -1;
var DEAD = -1;
var fnv = (str, s, e) => {
  let h = 2166136261;
  for (let p = s; p < e; p++) h = Math.imul(h ^ str.charCodeAt(p), 16777619);
  return h;
};
var spanHash = (str, s, e) => {
  const len = e - s;
  let h = Math.imul(len, 2654435761) ^ str.charCodeAt(s);
  if (len > 3) {
    const q = len >> 2;
    const m = len >> 1;
    h = Math.imul(
      h ^
        (str.charCodeAt(s + 1) << 8) ^
        (str.charCodeAt(s + 2) << 16) ^
        str.charCodeAt(s + q),
      2246822507,
    );
    h = Math.imul(
      h ^
        (str.charCodeAt(s + m) << 8) ^
        (str.charCodeAt(s + m + q) << 16) ^
        str.charCodeAt(e - 3),
      3266489909,
    );
    h ^= (str.charCodeAt(e - 2) << 8) ^ (str.charCodeAt(e - 1) << 16);
    for (let p = s + 3, q2 = e - 4; p < s + 8 && p < q2; p++, q2--)
      h = Math.imul(
        h ^ str.charCodeAt(p) ^ (str.charCodeAt(q2) << 8),
        16777619,
      );
  }
  return (h ^ (h >>> 15)) | 0;
};
var createEngine = (T, validatorImpls, options = {}) => {
  const {
    GROUP_COUNT: GROUP_COUNT2,
    edgeStart: edgeStart2,
    labelStart: labelStart2,
    labelText: labelText2,
    edgeTarget: edgeTarget2,
    nodeGroup: nodeGroup2,
    nodeVlist: nodeVlist2,
    vlistPat: vlistPat2,
    vlistOps: vlistOps2,
    vlistRef: vlistRef2,
    vlistGroup: vlistGroup2,
    litAnchor: litAnchor2,
    litGroup: litGroup2,
    litPool: litPool2,
    poolOffsets: poolOffsets2,
    poolText: poolText2,
    adjGid: adjGid2,
    adjStart: adjStart2,
    adjTgt: adjTgt2,
    patGid: patGid2,
    patTgt: patTgt2,
    postfixLookupGroups: postfixLookupGroups2,
    customValidatorNames: customValidatorNames2,
    orderSensitiveModifiers: orderSensitiveModifiers2,
  } = T;
  const adjRow = new Int32Array(GROUP_COUNT2).fill(-1);
  for (let i = 0; i < adjGid2.length; i++) adjRow[adjGid2[i]] = i;
  let maxAdj = 0;
  for (let r2 = 0; r2 + 1 < adjStart2.length; r2++) {
    const n = adjStart2[r2 + 1] - adjStart2[r2];
    if (n > maxAdj) maxAdj = n;
  }
  let CLAIM_PER_TOKEN = 32;
  while (CLAIM_PER_TOKEN < 2 * (1 + maxAdj + patGid2.length))
    CLAIM_PER_TOKEN <<= 1;
  const vgStart = new Int32Array(vlistRef2.length + 1);
  for (let l = 0; l < vlistRef2.length; l++)
    vgStart[l + 1] =
      vgStart[l] + vlistPat2[vlistRef2[l] + 1] - vlistPat2[vlistRef2[l]];
  const postfixLookupSet = new Uint8Array(GROUP_COUNT2);
  for (let i = 0; i < postfixLookupGroups2.length; i++)
    postfixLookupSet[postfixLookupGroups2[i]] = 1;
  const nodeCount = edgeStart2.length - 1;
  const nodeHasLit = new Uint8Array(nodeCount);
  let litMaxLen = 0;
  let litNoArb = true;
  for (let i = 0; i < litAnchor2.length; i++) {
    nodeHasLit[litAnchor2[i]] = 1;
    const len = poolOffsets2[litPool2[i] * 2 + 1];
    if (len > litMaxLen) litMaxLen = len;
    const c0 = poolText2.charCodeAt(poolOffsets2[litPool2[i] * 2]);
    if (c0 === 91 || c0 === 40) litNoArb = false;
  }
  let LIT_SIZE = 1;
  while (LIT_SIZE < litAnchor2.length * 2) LIT_SIZE <<= 1;
  const litTable = new Int32Array(LIT_SIZE).fill(-1);
  for (let i = 0; i < litAnchor2.length; i++) {
    const off = poolOffsets2[litPool2[i] * 2];
    let idx =
      ((fnv(poolText2, off, off + poolOffsets2[litPool2[i] * 2 + 1]) ^
        Math.imul(litAnchor2[i], 2654435761)) |
        0) &
      (LIT_SIZE - 1);
    while (litTable[idx] !== -1) idx = (idx + 1) & (LIT_SIZE - 1);
    litTable[idx] = i;
  }
  const litProbe = (anchor, input, s, e) => {
    let idx =
      ((fnv(input, s, e) ^ Math.imul(anchor, 2654435761)) | 0) & (LIT_SIZE - 1);
    const len = e - s;
    for (;;) {
      const entry = litTable[idx];
      if (entry === -1) return -1;
      if (
        litAnchor2[entry] === anchor &&
        poolOffsets2[litPool2[entry] * 2 + 1] === len
      ) {
        const off = poolOffsets2[litPool2[entry] * 2];
        let ok = true;
        for (let k = 0; k < len; k++)
          if (poolText2.charCodeAt(off + k) !== input.charCodeAt(s + k)) {
            ok = false;
            break;
          }
        if (ok) return litGroup2[entry];
      }
      idx = (idx + 1) & (LIT_SIZE - 1);
    }
  };
  const cacheSize = options.cacheSize ?? 8192;
  const RAW_PREFIX = options.prefix ?? T.prefix ?? "";
  const FULL_PREFIX = RAW_PREFIX === "" ? "" : RAW_PREFIX + ":";
  const FPL = FULL_PREFIX.length;
  const vCustom = (customValidatorNames2 ?? []).map((name) => {
    const fn = validatorImpls && validatorImpls[name];
    if (!fn) throw new Error("cn: missing validator " + name);
    return fn;
  });
  const lengthUnitRegex =
    /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/;
  const colorFunctionRegex =
    /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/;
  const shadowRegex =
    /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/;
  const imageRegex =
    /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;
  let aKind = 0;
  let aLabelS = -1;
  let aLabelE = -1;
  let aValS = -1;
  let aValE = -1;
  const isWordCode = (c) =>
    (c >= 97 && c <= 122) ||
    (c >= 65 && c <= 90) ||
    (c >= 48 && c <= 57) ||
    c === 95;
  const isUniWS = (c) => /\s/.test(String.fromCharCode(c));
  const analyzeArb = (input, s, e) => {
    aKind = 0;
    aLabelS = -1;
    if (e - s < 3) return;
    const c0 = input.charCodeAt(s);
    const cl = input.charCodeAt(e - 1);
    if (c0 === 91 && cl === 93) aKind = 1;
    else if (c0 === 40 && cl === 41) aKind = 2;
    else return;
    aValS = s + 1;
    aValE = e - 1;
    let p = s + 1;
    if (isWordCode(input.charCodeAt(p))) {
      p++;
      while (p < e - 1) {
        const c = input.charCodeAt(p);
        if (!isWordCode(c) && c !== 45) break;
        p++;
      }
      if (p < e - 2 && input.charCodeAt(p) === 58) {
        aLabelS = s + 1;
        aLabelE = p;
        aValS = p + 1;
      }
    }
  };
  const spanEq = (input, s, e, str) => {
    if (e - s !== str.length) return false;
    for (let i = 0; i < str.length; i++)
      if (input.charCodeAt(s + i) !== str.charCodeAt(i)) return false;
    return true;
  };
  const fractionRegex = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/;
  const tshirtRegex = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/;
  const isNumStr = (v) => !!v && !Number.isNaN(Number(v));
  const spanIsNamedContainerQuery = (input, s, e) => {
    if (e - s < 11 || !spanEq(input, s, s + 10, "@container")) return false;
    if (input.charCodeAt(s + 10) === 47) return e - s >= 12;
    const c11 = input.charCodeAt(s + 11);
    return (
      (c11 === 115 && e - s >= 17 && spanEq(input, s + 10, s + 16, "-size/")) ||
      (c11 === 110 && e - s >= 19 && spanEq(input, s + 10, s + 18, "-normal/"))
    );
  };
  const VKIND = [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2];
  const VLABELS =
    "length|number|number weight|family-name|position percentage|length size bg-size|image url|shadow|length|family-name|position percentage|length size bg-size|image url|shadow|number weight"
      .split("|")
      .map((s) => s.split(" "));
  const VFALL = [2, 3, 1, 0, 0, 0, 4, 5, 0, 0, 0, 0, 0, 1, 1];
  const runValidator = (op, input, s, e) => {
    if (op >= 10) {
      if (op >= 25) return vCustom[op - 25](input.slice(s, e));
      const i = op - 10;
      if (aKind !== VKIND[i]) return false;
      if (aLabelS >= 0) {
        for (const L of VLABELS[i])
          if (spanEq(input, aLabelS, aLabelE, L)) return true;
        return false;
      }
      switch (VFALL[i]) {
        case 0:
          return false;
        case 1:
          return true;
        case 2: {
          const v = input.slice(aValS, aValE);
          return lengthUnitRegex.test(v) && !colorFunctionRegex.test(v);
        }
        case 3:
          return isNumStr(input.slice(aValS, aValE));
        case 4:
          return imageRegex.test(input.slice(aValS, aValE));
        default:
          return shadowRegex.test(input.slice(aValS, aValE));
      }
    }
    switch (op) {
      case 0:
        return true;
      case 1:
        return aKind === 0;
      case 2:
        return aKind === 1;
      case 3:
        return aKind === 2;
      case 4:
        return fractionRegex.test(input.slice(s, e));
      case 5:
        return isNumStr(input.slice(s, e));
      case 6: {
        const v = input.slice(s, e);
        return !!v && Number.isInteger(Number(v));
      }
      case 7:
        return (
          e > s &&
          input.charCodeAt(e - 1) === 37 &&
          isNumStr(input.slice(s, e - 1))
        );
      case 8:
        return tshirtRegex.test(input.slice(s, e));
      default:
        return spanIsNamedContainerQuery(input, s, e);
    }
  };
  const orderSensitive = new Set(
    typeof orderSensitiveModifiers2 === "string"
      ? orderSensitiveModifiers2.split(" ")
      : orderSensitiveModifiers2,
  );
  const internSpan = (map, input, s, e, imp, make) => {
    const h = (fnv(input, s, e) ^ (imp ? 2654435769 : 0)) | 0;
    let bucket = map.get(h);
    if (bucket !== void 0)
      outer: for (let b = 0; b < bucket.length; b++) {
        const en = bucket[b];
        if (en.imp !== imp || en.k.length !== e - s) continue;
        for (let i = 0; i < en.k.length; i++)
          if (en.k.charCodeAt(i) !== input.charCodeAt(s + i)) continue outer;
        return en.id;
      }
    else map.set(h, (bucket = []));
    const k = input.slice(s, e);
    const id = make(k);
    bucket.push({
      k,
      imp,
      id,
    });
    return id;
  };
  let ctxByHash = /* @__PURE__ */ new Map();
  let ctxByCanon = /* @__PURE__ */ new Map();
  let nextCtxId = 2;
  const MAX_CTX = 4096;
  const canonicalizeContext = (raw, important) => {
    const mods = [];
    let dB = 0,
      dP = 0,
      start = 0;
    for (let i = 0; i < raw.length; i++) {
      const c = raw.charCodeAt(i);
      if (dB === 0 && dP === 0 && c === 58) {
        mods.push(raw.slice(start, i));
        start = i + 1;
      } else if (c === 91) dB++;
      else if (c === 93) dB--;
      else if (c === 40) dP++;
      else if (c === 41) dP--;
    }
    mods.push(raw.slice(start));
    let canonical = mods[0];
    if (mods.length > 1) {
      const result = [];
      let segment = [];
      for (const mod of mods)
        if (mod.charCodeAt(0) === 91 || orderSensitive.has(mod)) {
          if (segment.length) {
            result.push(...segment.sort());
            segment = [];
          }
          result.push(mod);
        } else segment.push(mod);
      if (segment.length) result.push(...segment.sort());
      canonical = result.join(":");
    }
    const key2 = important ? canonical + " !" : canonical;
    let id = ctxByCanon.get(key2);
    if (id === void 0) ctxByCanon.set(key2, (id = nextCtxId++));
    return id;
  };
  let dynByHash = /* @__PURE__ */ new Map();
  let nextDynId = GROUP_COUNT2;
  const MAX_DYN = GROUP_COUNT2 + 4096;
  const newDynId = () => nextDynId++;
  const ID_LIMIT = 2097152;
  const TOKEN_TABLE = 8192;
  const memoHash = new Int32Array(TOKEN_TABLE);
  const memoStr = new Array(TOKEN_TABLE).fill(null);
  const memoGid = new Int32Array(TOKEN_TABLE);
  const memoCtx = new Int32Array(TOKEN_TABLE);
  const memoFlags = new Uint8Array(TOKEN_TABLE);
  let memoTick = 0;
  const memoPut = (way0, input, ts, te, h, gid, ctxId, flags2) => {
    let slot2 = way0;
    if (memoStr[way0] !== null) {
      if (memoStr[way0 | 1] === null) slot2 = way0 | 1;
      else if ((memoTick++ & 3) === 0) slot2 = way0 | ((memoTick >> 2) & 1);
      else return;
    }
    memoStr[slot2] = input.slice(ts, te);
    memoHash[slot2] = h;
    memoGid[slot2] = gid;
    memoCtx[slot2] = ctxId;
    memoFlags[slot2] = flags2;
  };
  const memoReset = () => memoStr.fill(null);
  let cap = 256;
  let tokI32 = [
    new Int32Array(cap),
    new Int32Array(cap),
    new Int32Array(cap),
    new Int32Array(cap),
  ];
  let [tokStart, tokEnd, tokGid, tokCtx] = tokI32;
  let tokFlags = new Uint8Array(cap);
  let keep = new Uint8Array(cap);
  const growTokens = () => {
    cap *= 2;
    tokI32 = tokI32.map((a) => {
      const n = new Int32Array(cap);
      n.set(a);
      return n;
    });
    [tokStart, tokEnd, tokGid, tokCtx] = tokI32;
    const nf = new Uint8Array(cap);
    nf.set(tokFlags);
    tokFlags = nf;
    keep = new Uint8Array(cap);
  };
  let ckptCap = 64;
  let ckptNode = new Int32Array(ckptCap);
  let ckptTail = new Int32Array(ckptCap);
  const claim0 = new Int32Array(GROUP_COUNT2);
  let CLAIM_TABLE = 2048;
  let claimShift = 21;
  let claimKeys = new Float64Array(CLAIM_TABLE);
  let claimEpochs = new Int32Array(CLAIM_TABLE);
  let epoch = 0;
  const claimTest = (ctx, gid) => {
    if (ctx === 0 && gid < GROUP_COUNT2) {
      if (claim0[gid] === epoch) return 1;
      claim0[gid] = epoch;
      return 0;
    }
    const key2 = ctx * 2097152 + gid + 1;
    let idx = Math.imul(key2, 2654435761) >>> claimShift;
    for (;;) {
      if (claimEpochs[idx] !== epoch) break;
      if (claimKeys[idx] === key2) return 1;
      idx = (idx + 1) & (CLAIM_TABLE - 1);
    }
    claimKeys[idx] = key2;
    claimEpochs[idx] = epoch;
    return 0;
  };
  const resolveAt = (input, bs, endPos, nodeAt, ckptAt) => {
    if (
      endPos - bs >= 2 &&
      input.charCodeAt(bs) === 91 &&
      input.charCodeAt(endPos - 1) === 93
    ) {
      let colon = -1;
      for (let p = bs + 1; p < endPos - 1; p++)
        if (input.charCodeAt(p) === 58) {
          colon = p;
          break;
        }
      if (colon === -1 || colon === bs + 1) return EXTERNAL;
      return internSpan(dynByHash, input, bs + 1, colon, 0, newDynId);
    }
    if (nodeAt >= 0 && nodeGroup2[nodeAt] >= 0) return nodeGroup2[nodeAt];
    for (let k = ckptAt - 1; k >= 0; k--) {
      const tailStart = ckptTail[k];
      if (tailStart > endPos) continue;
      const nodeId = ckptNode[k];
      const tlen = endPos - tailStart;
      if (nodeHasLit[nodeId] === 1 && tlen > 0 && tlen <= litMaxLen) {
        const c0 = input.charCodeAt(tailStart);
        if (litNoArb === false || (c0 !== 91 && c0 !== 40)) {
          const g = litProbe(nodeId, input, tailStart, endPos);
          if (g >= 0) return g;
        }
      }
      const vl = nodeVlist2[nodeId];
      if (vl < 0) continue;
      const pat = vlistRef2[vl];
      const vs = vlistPat2[pat];
      const ve = vlistPat2[pat + 1];
      if (vs === ve) continue;
      analyzeArb(input, tailStart, endPos);
      const g0 = vgStart[vl] - vs;
      for (let v = vs; v < ve; v++)
        if (runValidator(vlistOps2[v], input, tailStart, endPos))
          return vlistGroup2[g0 + v];
    }
    return EXTERNAL;
  };
  const mergeClassList = (input) => {
    const n = input.length;
    let tokenCount = 0;
    let totalTokenChars = 0;
    let sawNonSpaceWS = false;
    if (nextCtxId > MAX_CTX || ctxByHash.size > MAX_CTX) {
      ctxByHash = /* @__PURE__ */ new Map();
      ctxByCanon = /* @__PURE__ */ new Map();
      nextCtxId = 2;
      memoReset();
    }
    if (nextDynId > MAX_DYN) {
      dynByHash = /* @__PURE__ */ new Map();
      nextDynId = GROUP_COUNT2;
      memoReset();
    }
    let i = 0;
    while (i < n) {
      let c = input.charCodeAt(i);
      if (c === 32 || (c >= 9 && c <= 13) || (c >= 160 && isUniWS(c))) {
        if (c !== 32) sawNonSpaceWS = true;
        i++;
        continue;
      }
      const ts = i;
      let th = 0;
      while (i < n) {
        c = input.charCodeAt(i);
        if (c <= 32) {
          if (c === 32) break;
          if (c >= 9 && c <= 13) {
            sawNonSpaceWS = true;
            break;
          }
        } else if (c >= 160 && isUniWS(c)) {
          sawNonSpaceWS = true;
          break;
        }
        th = Math.imul(th ^ c, 16777619);
        i++;
      }
      const te = i;
      const len = te - ts;
      if (tokenCount === cap) growTokens();
      const t2 = tokenCount++;
      tokStart[t2] = ts;
      tokEnd[t2] = te;
      totalTokenChars += len;
      th ^= Math.imul(len, 2654435761);
      const h = (th ^ (th >>> 15)) | 0;
      const way0 = h & 8190;
      {
        let hitAt = -1;
        if (
          memoHash[way0] === h &&
          memoStr[way0] !== null &&
          memoStr[way0].length === len
        )
          hitAt = way0;
        else if (
          memoHash[way0 | 1] === h &&
          memoStr[way0 | 1] !== null &&
          memoStr[way0 | 1].length === len
        )
          hitAt = way0 | 1;
        if (hitAt >= 0) {
          const s = memoStr[hitAt];
          let ok = true;
          for (let k = 0; k < len; k++)
            if (s.charCodeAt(k) !== input.charCodeAt(ts + k)) {
              ok = false;
              break;
            }
          if (ok) {
            tokGid[t2] = memoGid[hitAt];
            tokCtx[t2] = memoCtx[hitAt];
            tokFlags[t2] = memoFlags[hitAt];
            continue;
          }
        }
      }
      let pts = ts;
      if (FPL !== 0) {
        if (te - ts <= FPL || !input.startsWith(FULL_PREFIX, ts)) {
          tokGid[t2] = EXTERNAL;
          memoPut(way0, input, ts, te, h, EXTERNAL, 0, 0);
          continue;
        }
        pts = ts + FPL;
      }
      let depthB = 0,
        depthP = 0;
      let lastColon = -1,
        lastSlash = -1;
      for (let p = pts; p < te; p++) {
        const pc = input.charCodeAt(p);
        if (depthB === 0 && depthP === 0) {
          if (pc === 58) {
            lastColon = p;
            continue;
          }
          if (pc === 47) {
            lastSlash = p;
            continue;
          }
        }
        if (pc === 91) depthB++;
        else if (pc === 93) depthB--;
        else if (pc === 40) depthP++;
        else if (pc === 41) depthP--;
      }
      const modStart = lastColon >= pts ? lastColon + 1 : pts;
      let bs = modStart;
      let be = te;
      let important = false;
      let prefixShift = 0;
      if (be > bs && input.charCodeAt(be - 1) === 33) {
        important = true;
        be--;
      } else if (be > bs && input.charCodeAt(bs) === 33) {
        important = true;
        bs++;
        prefixShift = 1;
      }
      let postfixEnd = -1;
      if (lastSlash > modStart) {
        postfixEnd = lastSlash + prefixShift;
        if (postfixEnd >= be) postfixEnd = -1;
      }
      let feedStart = bs;
      if (be - bs > 1 && input.charCodeAt(bs) === 45) feedStart = bs + 1;
      let node = 0;
      let lp = 0;
      let le = 0;
      let pending2 = -1;
      let ckptTop = 0;
      if (nodeVlist2[0] >= 0 || nodeHasLit[0] === 1) {
        ckptNode[0] = 0;
        ckptTail[0] = feedStart;
        ckptTop = 1;
      }
      let slashNode = DEAD;
      let slashCkpt = 0;
      for (let p = feedStart; p < be; p++) {
        if (p === postfixEnd) {
          slashNode = lp < le ? DEAD : node;
          slashCkpt = ckptTop;
        }
        if (node !== DEAD) {
          const cc = input.charCodeAt(p);
          let arrived = -1;
          if (lp < le) {
            if (labelText2.charCodeAt(lp) === cc) {
              lp++;
              if (lp === le) arrived = node = pending2;
            } else node = DEAD;
          } else {
            const es = edgeStart2[node];
            const ee = edgeStart2[node + 1];
            let next2 = DEAD;
            for (let e = es; e < ee; e++) {
              const ls = labelStart2[e];
              if (labelText2.charCodeAt(ls) === cc) {
                if (labelStart2[e + 1] - ls === 1)
                  arrived = next2 = edgeTarget2[e];
                else {
                  lp = ls + 1;
                  le = labelStart2[e + 1];
                  pending2 = edgeTarget2[e];
                  next2 = node;
                }
                break;
              }
            }
            node = next2;
          }
          if (
            arrived >= 0 &&
            (nodeVlist2[arrived] >= 0 || nodeHasLit[arrived] === 1) &&
            p + 1 < be &&
            input.charCodeAt(p + 1) === 45
          ) {
            if (ckptTop === ckptCap) {
              ckptCap *= 2;
              const nv = new Int32Array(ckptCap);
              nv.set(ckptNode);
              ckptNode = nv;
              const nt = new Int32Array(ckptCap);
              nt.set(ckptTail);
              ckptTail = nt;
            }
            ckptNode[ckptTop] = arrived;
            ckptTail[ckptTop] = p + 2;
            ckptTop++;
          }
        }
      }
      if (postfixEnd === be) {
        slashNode = lp < le ? DEAD : node;
        slashCkpt = ckptTop;
      }
      const endNode = lp < le ? DEAD : node;
      let gid;
      let hasPostfix = false;
      if (postfixEnd >= 0) {
        hasPostfix = true;
        gid = resolveAt(input, bs, postfixEnd, slashNode, slashCkpt);
        if (gid !== EXTERNAL && gid < GROUP_COUNT2 && postfixLookupSet[gid]) {
          const gidFull = resolveAt(input, bs, be, endNode, ckptTop);
          if (gidFull !== EXTERNAL && gidFull !== gid) {
            gid = gidFull;
            hasPostfix = false;
          }
        } else if (gid === EXTERNAL) {
          gid = resolveAt(input, bs, be, endNode, ckptTop);
          hasPostfix = false;
        }
      } else gid = resolveAt(input, bs, be, endNode, ckptTop);
      let ctxId = 0;
      let flags2 = 0;
      if (gid === EXTERNAL) tokGid[t2] = EXTERNAL;
      else {
        flags2 = hasPostfix ? 1 : 0;
        ctxId =
          pts >= lastColon
            ? important
              ? 1
              : 0
            : internSpan(
                ctxByHash,
                input,
                pts,
                lastColon,
                important ? 1 : 0,
                (k) => canonicalizeContext(k, important),
              );
        tokGid[t2] = gid;
        tokFlags[t2] = flags2;
        tokCtx[t2] = ctxId;
      }
      memoPut(way0, input, ts, te, h, gid, ctxId, flags2);
    }
    if (tokenCount === 0) return "";
    if (tokenCount === 1)
      return tokStart[0] === 0 && tokEnd[0] === n
        ? input
        : input.slice(tokStart[0], tokEnd[0]);
    if (tokenCount * CLAIM_PER_TOKEN > CLAIM_TABLE) {
      while (tokenCount * CLAIM_PER_TOKEN > CLAIM_TABLE) {
        CLAIM_TABLE <<= 1;
        claimShift--;
      }
      claimKeys = new Float64Array(CLAIM_TABLE);
      claimEpochs = new Int32Array(CLAIM_TABLE);
    }
    if (nextCtxId >= ID_LIMIT || nextDynId >= ID_LIMIT)
      throw new Error("cn: too many distinct classes in one merge");
    epoch = (epoch + 1) | 0;
    if (epoch === 0) {
      claim0.fill(0);
      claimEpochs.fill(0);
      epoch = 1;
    }
    let didDrop = false;
    for (let t2 = tokenCount - 1; t2 >= 0; t2--) {
      const gid = tokGid[t2];
      if (gid === EXTERNAL) {
        keep[t2] = 1;
        continue;
      }
      const ctxId = tokCtx[t2];
      if (claimTest(ctxId, gid) === 1) {
        keep[t2] = 0;
        didDrop = true;
        continue;
      }
      keep[t2] = 1;
      if (gid < GROUP_COUNT2) {
        const r2 = adjRow[gid];
        if (r2 >= 0)
          for (let k = adjStart2[r2]; k < adjStart2[r2 + 1]; k++)
            claimTest(ctxId, adjTgt2[k]);
        if (tokFlags[t2] & 1) {
          for (let k = 0; k < patGid2.length; k++)
            if (patGid2[k] === gid) claimTest(ctxId, patTgt2[k]);
        }
      }
    }
    if (!didDrop && !sawNonSpaceWS && n === totalTokenChars + tokenCount - 1)
      return input;
    let out = "";
    let t = 0;
    while (t < tokenCount) {
      if (!keep[t]) {
        t++;
        continue;
      }
      const runStart = tokStart[t];
      let runEnd = tokEnd[t];
      let u = t + 1;
      while (
        u < tokenCount &&
        keep[u] &&
        tokStart[u] === runEnd + 1 &&
        input.charCodeAt(runEnd) === 32
      ) {
        runEnd = tokEnd[u];
        u++;
      }
      if (out.length > 0) out += " ";
      out += input.slice(runStart, runEnd);
      t = u;
    }
    return out;
  };
  const DOOR_SIZE = 16384;
  const door = new Int32Array(DOOR_SIZE * 2);
  let doorBase = 0;
  let doorEpoch = 1;
  let cache = /* @__PURE__ */ Object.create(null);
  let prevCache = /* @__PURE__ */ Object.create(null);
  let cacheMap = /* @__PURE__ */ new Map();
  let prevCacheMap = /* @__PURE__ */ new Map();
  let cacheCount = 0;
  let doorMarks = 0;
  const rotateDoor = () => {
    doorBase ^= DOOR_SIZE;
    doorEpoch = (doorEpoch + 1) | 0;
    doorMarks = 0;
  };
  const mergeCached = (input) => {
    let merged = cache[input];
    if (merged !== void 0) return merged;
    const hash2 = spanHash(input, 0, input.length);
    const slot2 = (hash2 & 16383) + doorBase;
    const wasSeen =
      door[slot2] === (hash2 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash2 ^ (doorEpoch - 1));
    if (wasSeen) {
      merged = prevCache[input];
      if (merged !== void 0) {
        cache[input] = merged;
        return merged;
      }
    }
    merged = mergeClassList(input);
    if (wasSeen) {
      cache[input] = merged;
      if (++cacheCount > cacheSize) {
        cacheCount = 0;
        prevCache = cache;
        cache = /* @__PURE__ */ Object.create(null);
        rotateDoor();
      }
    } else {
      door[slot2] = hash2 ^ doorEpoch;
      if (++doorMarks > DOOR_SIZE) rotateDoor();
    }
    return merged;
  };
  const mergeCachedMap = (input) => {
    let merged = cacheMap.get(input);
    if (merged !== void 0) return merged;
    const hash2 = spanHash(input, 0, input.length);
    const slot2 = (hash2 & 16383) + doorBase;
    const wasSeen =
      door[slot2] === (hash2 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash2 ^ (doorEpoch - 1));
    if (wasSeen) {
      merged = prevCacheMap.get(input);
      if (merged !== void 0) {
        cacheMap.set(input, merged);
        return merged;
      }
    }
    merged = mergeClassList(input);
    if (wasSeen) {
      cacheMap.set(input, merged);
      if (++cacheCount > cacheSize) {
        cacheCount = 0;
        prevCacheMap = cacheMap;
        cacheMap = /* @__PURE__ */ new Map();
        rotateDoor();
      }
    } else {
      door[slot2] = hash2 ^ doorEpoch;
      if (++doorMarks > DOOR_SIZE) rotateDoor();
    }
    return merged;
  };
  const seenBefore = (input) => {
    const hash2 = spanHash(input, 0, input.length);
    const slot2 = (hash2 & 16383) + doorBase;
    if (
      door[slot2] === (hash2 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash2 ^ (doorEpoch - 1))
    )
      return true;
    door[slot2] = hash2 ^ doorEpoch;
    if (++doorMarks > DOOR_SIZE) rotateDoor();
    return false;
  };
  const mergeString =
    cacheSize === 0
      ? mergeClassList
      : IS_JSC
        ? (input) => {
            const merged = cacheMap.get(input);
            return merged !== void 0 ? merged : mergeCachedMap(input);
          }
        : mergeCached;
  const merge = function () {
    return arguments.length === 1 && typeof arguments[0] === "string"
      ? mergeString(arguments[0])
      : mergeString(twJoin.apply(null, arguments));
  };
  return {
    merge,
    mergeString,
    seenBefore: cacheSize === 0 ? () => false : seenBefore,
    mergeUncached: mergeClassList,
  };
};
var resolveValue = (v, clsxMode) => {
  if (!v) return "";
  if (typeof v === "string") return v;
  let out = "";
  if (typeof v.length === "number" && (clsxMode ? Array.isArray(v) : true)) {
    const arr = v;
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (!item) continue;
      const r2 = typeof item === "string" ? item : resolveValue(item, clsxMode);
      if (r2) {
        if (out) out += " ";
        out += r2;
      }
    }
    return out;
  }
  if (clsxMode) {
    if (typeof v === "number") return "" + v;
    if (typeof v === "object") {
      for (const k in v)
        if (v[k]) {
          if (out) out += " ";
          out += k;
        }
    }
  }
  return out;
};
var joinArgs = (args, clsxMode) => {
  let s = "";
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a) continue;
    const r2 = typeof a === "string" ? a : resolveValue(a, clsxMode);
    if (r2) {
      if (s) s += " ";
      s += r2;
    }
  }
  return s;
};
var twJoin = function () {
  return joinArgs(arguments, false);
};
var BUCKET_CAP = 256;
var BUCKET_MISS_CAP = 16;
var BUCKET_SKIP = 1024;
var CHURN_SIZE = 4096;
var wrapClsx = (mergeString, fresh) => {
  const seenBefore = fresh === void 0 ? () => true : fresh.seenBefore;
  const mergeUncached = fresh === void 0 ? mergeString : fresh.mergeUncached;
  let argCache = /* @__PURE__ */ new Map();
  let prevArgCache = /* @__PURE__ */ new Map();
  let argCount = 0;
  let lastHit = null;
  let churnKey = null;
  let churnOwn = [];
  let churnVal = [];
  let churnTick = 0;
  const churnLookup = (key2, own, join) => {
    if (churnKey === null) {
      churnKey = new Array(CHURN_SIZE).fill("");
      churnOwn = new Array(CHURN_SIZE).fill("");
      churnVal = new Array(CHURN_SIZE).fill("");
    }
    const way0 = spanHash(key2, 0, key2.length) & 4094;
    if (churnKey[way0] === key2 && churnOwn[way0] === own)
      return churnVal[way0];
    if (churnKey[way0 | 1] === key2 && churnOwn[way0 | 1] === own)
      return churnVal[way0 | 1];
    const merged = mergeString(join ? own + " " + key2 : key2);
    const slot2 =
      churnKey[way0] === ""
        ? way0
        : way0 | (churnKey[way0 | 1] === "" ? 1 : churnTick++ & 1);
    churnKey[slot2] = key2;
    churnOwn[slot2] = own;
    churnVal[slot2] = merged;
    return merged;
  };
  const match3 = (e, v0, v1, v2) => {
    let k = 0;
    if (v0) {
      if (v0 !== e.a0) return false;
      k = 1;
    }
    if (v1) {
      if (v1 !== (k === 0 ? e.a0 : e.a1)) return false;
      k++;
    }
    if (v2) {
      if (v2 !== (k === 0 ? e.a0 : k === 1 ? e.a1 : e.a2)) return false;
      k++;
    }
    return k === e.t;
  };
  const matchN = (e, vals) => {
    const ea = e.a;
    let k = 0;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      if (!v) continue;
      if (v !== ea[k]) return false;
      k++;
    }
    return k === e.t;
  };
  const resolveArgs = (vals, probed) => {
    const nArgs = vals.length;
    const pred = lastHit === null ? null : lastHit.n;
    if (!probed) {
      if (pred !== null && matchN(pred, vals)) {
        lastHit = pred;
        return pred.r;
      }
      if (lastHit !== null && lastHit !== pred && matchN(lastHit, vals))
        return lastHit.r;
    }
    let first = "";
    let firstIdx = -1;
    let truthy = 0;
    let hasResolvedValue = false;
    for (let i = 0; i < nArgs; i++) {
      let v = vals[i];
      if (!v) continue;
      if (typeof v !== "string") {
        v = vals[i] = resolveValue(v, true);
        if (!v) continue;
        hasResolvedValue = true;
      }
      if (firstIdx < 0) {
        first = v;
        firstIdx = i;
      }
      truthy++;
    }
    if (truthy === 0) return "";
    if (truthy === 1) return mergeString(first);
    if (hasResolvedValue) {
      if (pred !== null && matchN(pred, vals)) {
        lastHit = pred;
        return pred.r;
      }
      if (lastHit !== null && lastHit !== pred && matchN(lastHit, vals))
        return lastHit.r;
    }
    let bucket = argCache.get(first);
    if (bucket === void 0) {
      bucket = prevArgCache.get(first);
      if (bucket !== void 0) argCache.set(first, bucket);
    }
    let hit = null;
    if (bucket !== void 0) {
      if (bucket.skip > 0) {
        bucket.skip--;
        lastHit = null;
        let joined = first;
        for (let i = firstIdx + 1; i < nArgs; i++) {
          const v = vals[i];
          if (v) joined += " " + v;
        }
        return churnLookup(joined, "", false);
      }
      const entries = bucket.e;
      outer: for (let b = 0; b < entries.length; b++) {
        const e = entries[b];
        if (e.t !== truthy) continue;
        const ea = e.a;
        let k = 1;
        for (let i = firstIdx + 1; i < nArgs; i++) {
          const v = vals[i];
          if (v && v !== ea[k++]) continue outer;
        }
        hit = e;
        break;
      }
      if (hit !== null) bucket.miss = 0;
    }
    if (hit === null) {
      let joined = first;
      const a = [first];
      for (let i = firstIdx + 1; i < nArgs; i++) {
        const v = vals[i];
        if (!v) continue;
        joined += " " + v;
        a.push(v);
      }
      if (!seenBefore(joined)) return mergeUncached(joined);
      hit = {
        r: mergeString(joined),
        t: a.length,
        a0: a[0],
        a1: a[1],
        a2: a[2] ?? "",
        a,
        n: null,
      };
      if (bucket === void 0)
        argCache.set(
          first,
          (bucket = {
            e: [],
            miss: 0,
            skip: 0,
            at: 0,
          }),
        );
      else if (++bucket.miss > BUCKET_MISS_CAP) {
        bucket.miss = BUCKET_MISS_CAP;
        bucket.skip = BUCKET_SKIP;
        bucket.e.length = 0;
        bucket.at = 0;
      }
      const entries = bucket.e;
      if (entries.length < BUCKET_CAP) entries.push(hit);
      else {
        entries[bucket.at] = hit;
        bucket.at = (bucket.at + 1) & 255;
      }
      if (++argCount > 1e3) {
        argCount = 0;
        prevArgCache = argCache;
        argCache = /* @__PURE__ */ new Map();
      }
    }
    if (lastHit !== null && lastHit !== hit) lastHit.n = hit;
    lastHit = hit;
    return hit.r;
  };
  const mergeSingleValue = (value) =>
    Array.isArray(value)
      ? resolveArgs(value.slice(), false)
      : mergeString(resolveValue(value, true));
  return function (v0, v1, v2) {
    const nArgs = arguments.length;
    if ((nArgs | 1) === 3) {
      const lh2 = lastHit;
      if (lh2 !== null) {
        const pred = lh2.n;
        if (pred !== null && match3(pred, v0, v1, v2)) {
          lastHit = pred;
          return pred.r;
        }
        if (lh2 !== pred && match3(lh2, v0, v1, v2)) return lh2.r;
      }
      if (nArgs === 2 && typeof v1 === "string" && v1 !== "") {
        const bucket = argCache.get(v0);
        if (bucket !== void 0 && bucket.skip > 0) {
          bucket.skip--;
          lastHit = null;
          return churnLookup(v1, v0, true);
        }
      }
      return resolveArgs([v0, v1, v2], true);
    }
    if (nArgs === 1)
      return typeof v0 === "string" ? mergeString(v0) : mergeSingleValue(v0);
    const lh = lastHit;
    if (lh !== null) {
      const pred = lh.n;
      if (pred !== null) {
        const pa = pred.a;
        let k = 0;
        let ok = true;
        for (let i = 0; i < nArgs; i++) {
          const v = arguments[i];
          if (!v) continue;
          if (v !== pa[k]) {
            ok = false;
            break;
          }
          k++;
        }
        if (ok && k === pred.t) {
          lastHit = pred;
          return pred.r;
        }
      }
      if (lh !== pred) {
        const la = lh.a;
        let k = 0;
        let ok = true;
        for (let i = 0; i < nArgs; i++) {
          const v = arguments[i];
          if (!v) continue;
          if (v !== la[k]) {
            ok = false;
            break;
          }
          k++;
        }
        if (ok && k === lh.t) return lh.r;
      }
    }
    const vals = [];
    for (let i = 0; i < nArgs; i++) vals.push(arguments[i]);
    return resolveArgs(vals, true);
  };
};

// node_modules/.pnpm/cn@0.5.2/node_modules/cn/dist/index.js
var instance = /* @__PURE__ */ createEngine(tables_generated_default);
var cn = /* @__PURE__ */ wrapClsx(instance.mergeString, instance);
var twMerge = instance.merge;

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/banner/context.js
var BANNER_ACTION_CONTEXT = /* @__PURE__ */ Symbol("kumo-banner-action");
function setBannerActionContext(context) {
  setContext(BANNER_ACTION_CONTEXT, context);
}
function getBannerActionContext() {
  return (
    getContext(BANNER_ACTION_CONTEXT) ?? {
      variant: "default",
      size: "sm",
    }
  );
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/banner/Banner.svelte
var KUMO_BANNER_BASE_STYLES = "flex w-full";
var KUMO_BANNER_VARIANTS = {
  variant: {
    default: {
      classes: "bg-kumo-info-tint text-kumo-info",
      iconClasses: "fill-kumo-info",
      description: "Informational banner for general messages",
    },
    alert: {
      classes: "bg-kumo-warning-tint text-kumo-warning",
      iconClasses: "fill-kumo-warning",
      description: "Warning banner for cautionary messages",
    },
    error: {
      classes: "bg-kumo-danger-tint text-kumo-danger",
      iconClasses: "fill-kumo-danger",
      description: "Error banner for critical issues",
    },
    secondary: {
      classes: "bg-kumo-contrast/5 text-kumo-default/70",
      iconClasses: "fill-kumo-interact",
      description: "Neutral banner for secondary messages",
    },
  },
  size: {
    base: {
      classes: "items-start gap-3 rounded-lg px-4 py-3 text-base",
      description: "Default banner size",
    },
    sm: {
      classes: "items-center gap-2 rounded-md px-3 py-2 text-sm",
      description: "Compact banner for dialogs and tight spaces",
    },
  },
};
var KUMO_BANNER_DEFAULT_VARIANTS = { variant: "default", size: "base" };
function bannerVariants({
  variant = KUMO_BANNER_DEFAULT_VARIANTS.variant,
  size = KUMO_BANNER_DEFAULT_VARIANTS.size,
} = {}) {
  const variantConfig =
    KUMO_BANNER_VARIANTS.variant[variant] ??
    KUMO_BANNER_VARIANTS.variant[KUMO_BANNER_DEFAULT_VARIANTS.variant];
  return cn(
    KUMO_BANNER_BASE_STYLES,
    variantConfig.classes,
    KUMO_BANNER_VARIANTS.size[size]?.classes ??
      KUMO_BANNER_VARIANTS.size.base.classes,
  );
}
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "children",
  "action",
  "class",
  "icon",
  "variant",
  "size",
  "title",
  "description",
  "text",
]);
var root = from_html(`<span><!></span>`);
var root_1 = from_html(
  `<span class="ml-1.5 [&amp;_[data-kumo-component=Link]]:inline"><!></span>`,
);
var root_2 = from_html(`<span class="font-medium leading-snug"> <!></span>`);
var root_3 = from_html(`<span><!> <!></span>`);
var root_4 = from_html(
  `<div class="flex min-w-0 flex-wrap items-baseline gap-x-1.5"><!> <!></div>`,
);
var root_5 = from_html(`<p class="font-medium leading-snug"> </p>`);
var root_6 = from_html(`<p> </p>`);
var root_7 = from_html(`<div><!></div>`);
var root_8 = from_html(`<div class="flex flex-col gap-0.5"><!> <!></div>`);
var root_9 = from_html(
  `<div class="flex shrink-0 items-center gap-2"><!></div>`,
);
var root_10 = from_html(`<!> <div><!> <!></div>`, 1);
var root_11 = from_html(`<!> <!>`, 1);
function Banner($$anchor, $$props) {
  push($$props, true);
  let variant = prop($$props, "variant", 3, "default"),
    size = prop($$props, "size", 3, "base"),
    rest = rest_props($$props, rest_excludes);
  const variantConfig = user_derived(
    () =>
      KUMO_BANNER_VARIANTS.variant[variant()] ??
      KUMO_BANNER_VARIANTS.variant[KUMO_BANNER_DEFAULT_VARIANTS.variant],
  );
  const classes = user_derived(() =>
    cn(bannerVariants({ variant: variant(), size: size() }), $$props.class),
  );
  const sizeParts = user_derived(() =>
    size() === "sm"
      ? { row: "gap-2", icon: "h-[1.25em]", description: "text-sm" }
      : { row: "gap-3", icon: "h-[1.375em]", description: "text-sm" },
  );
  let actionElement = state(void 0);
  let actionIsInlineLink = state(false);
  let observedAction = state(void 0);
  user_effect(() => {
    if ($$props.action !== get(observedAction)) {
      set(observedAction, $$props.action, true);
      set(actionIsInlineLink, false);
    }
  });
  user_effect(() => {
    if (size() !== "sm") {
      set(actionIsInlineLink, false);
      return;
    }
    if (!get(actionElement)) return;
    set(
      actionIsInlineLink,
      Boolean(get(actionElement).querySelector('[data-kumo-component="Link"]')),
      true,
    );
  });
  setBannerActionContext({
    get variant() {
      return variant();
    },
    get size() {
      return size() === "sm" ? "xs" : "sm";
    },
  });
  var div = root_7();
  attribute_effect(div, () => ({ class: get(classes), ...rest }));
  var node = child(div);
  {
    var consequent_11 = ($$anchor2) => {
      var fragment = root_10();
      var node_1 = first_child(fragment);
      {
        var consequent = ($$anchor3) => {
          var span = root();
          var node_2 = child(span);
          component(
            node_2,
            () => $$props.icon,
            ($$anchor4, IconComponent_1) => {
              IconComponent_1($$anchor4, { weight: "fill" });
            },
          );
          reset(span);
          template_effect(
            ($0) => set_class(span, 1, $0),
            [
              () =>
                clsx2(
                  cn(
                    "flex shrink-0 items-center",
                    get(sizeParts).icon,
                    get(variantConfig).iconClasses,
                  ),
                ),
            ],
          );
          append($$anchor3, span);
        };
        if_block(node_1, ($$render) => {
          if ($$props.icon) $$render(consequent);
        });
      }
      var div_1 = sibling(node_1, 2);
      var node_3 = child(div_1);
      {
        var consequent_6 = ($$anchor3) => {
          var div_2 = root_4();
          var node_4 = child(div_2);
          {
            var consequent_2 = ($$anchor4) => {
              var span_1 = root_2();
              var text_1 = child(span_1);
              var node_5 = sibling(text_1);
              {
                var consequent_1 = ($$anchor5) => {
                  var span_2 = root_1();
                  var node_6 = child(span_2);
                  snippet(node_6, () => $$props.action);
                  reset(span_2);
                  append($$anchor5, span_2);
                };
                if_block(node_5, ($$render) => {
                  if (
                    $$props.action &&
                    get(actionIsInlineLink) &&
                    !$$props.description
                  )
                    $$render(consequent_1);
                });
              }
              reset(span_1);
              template_effect(() =>
                set_text(text_1, `${$$props.title ?? ""} `),
              );
              append($$anchor4, span_1);
            };
            if_block(node_4, ($$render) => {
              if ($$props.title) $$render(consequent_2);
            });
          }
          var node_7 = sibling(node_4, 2);
          {
            var consequent_5 = ($$anchor4) => {
              var span_3 = root_3();
              var node_8 = child(span_3);
              {
                var consequent_3 = ($$anchor5) => {
                  var fragment_1 = comment();
                  var node_9 = first_child(fragment_1);
                  snippet(node_9, () => $$props.description);
                  append($$anchor5, fragment_1);
                };
                var alternate = ($$anchor5) => {
                  var text_2 = text();
                  template_effect(() => set_text(text_2, $$props.description));
                  append($$anchor5, text_2);
                };
                if_block(node_8, ($$render) => {
                  if (typeof $$props.description === "function")
                    $$render(consequent_3);
                  else $$render(alternate, -1);
                });
              }
              var node_10 = sibling(node_8, 2);
              {
                var consequent_4 = ($$anchor5) => {
                  var span_4 = root_1();
                  var node_11 = child(span_4);
                  snippet(node_11, () => $$props.action);
                  reset(span_4);
                  append($$anchor5, span_4);
                };
                if_block(node_10, ($$render) => {
                  if ($$props.action && get(actionIsInlineLink))
                    $$render(consequent_4);
                });
              }
              reset(span_3);
              template_effect(
                ($0) => set_class(span_3, 1, $0),
                [() => clsx2(cn(get(sizeParts).description, "leading-snug"))],
              );
              append($$anchor4, span_3);
            };
            if_block(node_7, ($$render) => {
              if ($$props.description) $$render(consequent_5);
            });
          }
          reset(div_2);
          append($$anchor3, div_2);
        };
        var alternate_2 = ($$anchor3) => {
          var div_3 = root_8();
          var node_12 = child(div_3);
          {
            var consequent_7 = ($$anchor4) => {
              var p = root_5();
              var text_3 = only_child(p, true);
              template_effect(() => set_text(text_3, $$props.title));
              append($$anchor4, p);
            };
            if_block(node_12, ($$render) => {
              if ($$props.title) $$render(consequent_7);
            });
          }
          var node_13 = sibling(node_12, 2);
          {
            var consequent_9 = ($$anchor4) => {
              var div_4 = root_7();
              var node_14 = child(div_4);
              {
                var consequent_8 = ($$anchor5) => {
                  var fragment_3 = comment();
                  var node_15 = first_child(fragment_3);
                  snippet(node_15, () => $$props.description);
                  append($$anchor5, fragment_3);
                };
                var alternate_1 = ($$anchor5) => {
                  var p_1 = root_6();
                  var text_4 = only_child(p_1, true);
                  template_effect(() => set_text(text_4, $$props.description));
                  append($$anchor5, p_1);
                };
                if_block(node_14, ($$render) => {
                  if (typeof $$props.description === "function")
                    $$render(consequent_8);
                  else $$render(alternate_1, -1);
                });
              }
              reset(div_4);
              template_effect(
                ($0) => set_class(div_4, 1, $0),
                [() => clsx2(cn(get(sizeParts).description, "leading-snug"))],
              );
              append($$anchor4, div_4);
            };
            if_block(node_13, ($$render) => {
              if ($$props.description) $$render(consequent_9);
            });
          }
          reset(div_3);
          append($$anchor3, div_3);
        };
        if_block(node_3, ($$render) => {
          if (size() === "sm") $$render(consequent_6);
          else $$render(alternate_2, -1);
        });
      }
      var node_16 = sibling(node_3, 2);
      {
        var consequent_10 = ($$anchor3) => {
          var div_5 = root_9();
          var node_17 = child(div_5);
          snippet(node_17, () => $$props.action);
          reset(div_5);
          bind_this(
            div_5,
            ($$value) => set(actionElement, $$value),
            () => get(actionElement),
          );
          append($$anchor3, div_5);
        };
        if_block(node_16, ($$render) => {
          if ($$props.action && !get(actionIsInlineLink))
            $$render(consequent_10);
        });
      }
      reset(div_1);
      template_effect(
        ($0) => set_class(div_1, 1, $0),
        [
          () =>
            clsx2(
              cn(
                "flex min-w-0 flex-1 items-center justify-between",
                get(sizeParts).row,
                !$$props.title && "pt-px",
              ),
            ),
        ],
      );
      append($$anchor2, fragment);
    };
    var alternate_4 = ($$anchor2) => {
      var fragment_4 = root_11();
      var node_18 = first_child(fragment_4);
      {
        var consequent_12 = ($$anchor3) => {
          var span_5 = root();
          var node_19 = child(span_5);
          component(
            node_19,
            () => $$props.icon,
            ($$anchor4, IconComponent_2) => {
              IconComponent_2($$anchor4, { weight: "fill" });
            },
          );
          reset(span_5);
          template_effect(
            ($0) => set_class(span_5, 1, $0),
            [() => clsx2(cn("shrink-0", get(variantConfig).iconClasses))],
          );
          append($$anchor3, span_5);
        };
        if_block(node_18, ($$render) => {
          if ($$props.icon) $$render(consequent_12);
        });
      }
      var node_20 = sibling(node_18, 2);
      {
        var consequent_13 = ($$anchor3) => {
          var fragment_5 = comment();
          var node_21 = first_child(fragment_5);
          snippet(node_21, () => $$props.children);
          append($$anchor3, fragment_5);
        };
        var alternate_3 = ($$anchor3) => {
          var p_2 = root_6();
          var text_5 = only_child(p_2, true);
          template_effect(() => set_text(text_5, $$props.text));
          append($$anchor3, p_2);
        };
        if_block(node_20, ($$render) => {
          if ($$props.children) $$render(consequent_13);
          else $$render(alternate_3, -1);
        });
      }
      append($$anchor2, fragment_4);
    };
    if_block(node, ($$render) => {
      if ($$props.title || $$props.description) $$render(consequent_11);
      else $$render(alternate_4, -1);
    });
  }
  reset(div);
  append($$anchor, div);
  pop();
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/loader/Loader.svelte
var KUMO_LOADER_VARIANTS = {
  size: {
    xs: {
      value: 12,
      description: "Extra small loader for compact controls",
    },
    sm: { value: 16, description: "Small loader for inline use" },
    base: { value: 24, description: "Default loader size" },
    lg: {
      value: 32,
      description: "Large loader for prominent loading states",
    },
  },
};
var KUMO_LOADER_DEFAULT_VARIANTS = { size: "base" };
function loaderVariants(size = KUMO_LOADER_DEFAULT_VARIANTS.size) {
  if (typeof size === "number") return size;
  return (
    KUMO_LOADER_VARIANTS.size[size]?.value ??
    KUMO_LOADER_VARIANTS.size[KUMO_LOADER_DEFAULT_VARIANTS.size].value
  );
}
var rest_excludes2 = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "class",
  "size",
  "aria-label",
]);
var root2 = from_svg(
  `<svg><circle cx="12" cy="12" r="9.5" fill="none" stroke-width="2" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="2s" repeatCount="indefinite"></animateTransform><animate attributeName="stroke-dasharray" values="0 150;42 150;42 150" keyTimes="0;0.5;1" dur="1.5s" repeatCount="indefinite"></animate><animate attributeName="stroke-dashoffset" values="0;-16;-59" keyTimes="0;0.5;1" dur="1.5s" repeatCount="indefinite"></animate></circle><circle cx="12" cy="12" r="9.5" fill="none" opacity="0.1" stroke-width="2" stroke-linecap="round"></circle></svg>`,
);
function Loader($$anchor, $$props) {
  let size = prop($$props, "size", 19, () => KUMO_LOADER_DEFAULT_VARIANTS.size),
    ariaLabel = prop($$props, "aria-label", 3, "Loading"),
    rest = rest_props($$props, rest_excludes2);
  let sizeValue = user_derived(() => loaderVariants(size()));
  var svg = root2();
  attribute_effect(svg, () => ({
    width: get(sizeValue),
    height: get(sizeValue),
    viewBox: "0 0 24 24",
    xmlns: "http://www.w3.org/2000/svg",
    stroke: "currentColor",
    class: $$props.class,
    role: "status",
    "aria-label": ariaLabel(),
    ...rest,
  }));
  append($$anchor, svg);
}

// custom_components/kompromiss/frontend/src/lib/components/kumo/Tooltip.svelte
function Tooltip($$anchor, $$props) {
  var fragment = comment();
  var node = first_child(fragment);
  snippet(
    node,
    () => $$props.trigger ?? noop,
    () => ({}),
  );
  append($$anchor, fragment);
}

// custom_components/kompromiss/frontend/src/lib/components/kumo/TooltipProvider.svelte
function TooltipProvider($$anchor, $$props) {
  var fragment = comment();
  var node = first_child(fragment);
  snippet(node, () => $$props.children ?? noop);
  append($$anchor, fragment);
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/button/Button.svelte
var rest_excludes3 = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "children",
  "class",
  "icon",
  "href",
  "external",
  "type",
  "disabled",
  "shape",
  "size",
  "variant",
  "loading",
  "title",
  "componentName",
  "aria-label",
  "aria-labelledby",
]);
var root3 = from_html(`<span class="contents"><!></span>`);
var root_12 = from_html(
  `<span aria-hidden="true" class="absolute inset-0 rounded-[inherit] bg-linear-to-b from-(--kumo-button-emphasis-gradient-start) to-(--kumo-button-emphasis-gradient-end) shadow-[inset_0_1px_0_0_var(--kumo-button-emphasis-bg)] group-hover:from-(--kumo-button-emphasis-bg)"></span> <span class="relative flex items-center gap-1.5"><!> <!></span>`,
  1,
);
var root_22 = from_html(`<!> <!>`, 1);
var root_32 = from_html(`<span><!></span>`);
function Button($$anchor, $$props) {
  push($$props, true);
  const buttonElement = ($$anchor2, $$arg0) => {
    let triggerProps = derived_safe_equal(() =>
      fallback($$arg0?.(), () => ({}), true),
    );
    var fragment = comment();
    var node = first_child(fragment);
    element(
      node,
      () => (get(rendersAsButton) ? "button" : "a"),
      false,
      ($$element, $$anchor3) => {
        attribute_effect($$element, () => ({
          class: get(classes),
          href: get(rendersAsButton) ? void 0 : $$props.href,
          type: get(rendersAsButton) ? type() : void 0,
          disabled: get(rendersAsButton) ? disabled() || loading() : void 0,
          "aria-busy": loading() || void 0,
          "data-kumo-component": componentName(),
          "data-kumo-part": get(rendersAsButton) ? "button" : "link-button",
          "aria-label": get(resolvedAriaLabel),
          "aria-labelledby": $$props["aria-labelledby"],
          ...rest,
          ...get(renderedExternalProps),
          ...get(triggerProps),
          [STYLE]: {
            "--kumo-button-emphasis-ring": get(emphasisRing),
            "--kumo-button-emphasis-bg": get(emphasisBg),
            "--kumo-button-emphasis-gradient-start": get(emphasisGradientStart),
            "--kumo-button-emphasis-gradient-end": get(emphasisGradientEnd),
          },
        }));
        var fragment_1 = comment();
        var node_1 = first_child(fragment_1);
        {
          var consequent_3 = ($$anchor4) => {
            var fragment_2 = root_12();
            var span = sibling(first_child(fragment_2), 2);
            var node_2 = child(span);
            {
              var consequent = ($$anchor5) => {
                Loader($$anchor5, {
                  get size() {
                    return get(loaderSize);
                  },
                });
              };
              var consequent_1 = ($$anchor5) => {
                var fragment_4 = comment();
                var node_3 = first_child(fragment_4);
                component(
                  node_3,
                  () => $$props.icon,
                  ($$anchor6, IconComponent_1) => {
                    IconComponent_1($$anchor6, {});
                  },
                );
                append($$anchor5, fragment_4);
              };
              if_block(node_2, ($$render) => {
                if (loading()) $$render(consequent);
                else if ($$props.icon) $$render(consequent_1, 1);
              });
            }
            var node_4 = sibling(node_2, 2);
            {
              var consequent_2 = ($$anchor5) => {
                var span_1 = root3();
                var node_5 = child(span_1);
                snippet(node_5, () => $$props.children);
                reset(span_1);
                append($$anchor5, span_1);
              };
              if_block(node_4, ($$render) => {
                if ($$props.children) $$render(consequent_2);
              });
            }
            reset(span);
            append($$anchor4, fragment_2);
          };
          var alternate = ($$anchor4) => {
            var fragment_5 = root_22();
            var node_6 = first_child(fragment_5);
            {
              var consequent_4 = ($$anchor5) => {
                Loader($$anchor5, {
                  get size() {
                    return get(loaderSize);
                  },
                });
              };
              var consequent_5 = ($$anchor5) => {
                var fragment_7 = comment();
                var node_7 = first_child(fragment_7);
                component(
                  node_7,
                  () => $$props.icon,
                  ($$anchor6, IconComponent_2) => {
                    IconComponent_2($$anchor6, {});
                  },
                );
                append($$anchor5, fragment_7);
              };
              if_block(node_6, ($$render) => {
                if (loading()) $$render(consequent_4);
                else if ($$props.icon) $$render(consequent_5, 1);
              });
            }
            var node_8 = sibling(node_6, 2);
            {
              var consequent_6 = ($$anchor5) => {
                var span_2 = root3();
                var node_9 = child(span_2);
                snippet(node_9, () => $$props.children);
                reset(span_2);
                append($$anchor5, span_2);
              };
              if_block(node_8, ($$render) => {
                if ($$props.children) $$render(consequent_6);
              });
            }
            append($$anchor4, fragment_5);
          };
          if_block(node_1, ($$render) => {
            if (get(emphasisToken)) $$render(consequent_3);
            else $$render(alternate, -1);
          });
        }
        append($$anchor3, fragment_1);
      },
    );
    append($$anchor2, fragment);
  };
  const KUMO_BUTTON_VARIANTS = {
    shape: {
      base: { classes: "", description: "Default rectangular button shape" },
      square: {
        classes: "items-center justify-center p-0",
        description: "Square button for icon-only actions",
      },
      circle: {
        classes: "items-center justify-center p-0 rounded-full",
        description: "Circular button for icon-only actions",
      },
    },
    size: {
      xs: {
        classes: "h-5 gap-1 rounded-sm px-1.5 text-xs",
        description: "Extra small button for compact UIs",
      },
      sm: {
        classes: "h-6.5 gap-1 rounded-md px-2 text-xs",
        description: "Small button for secondary actions",
      },
      base: {
        classes: "h-9 gap-1.5 rounded-lg px-3 text-base leading-5",
        description: "Default button size",
      },
      lg: {
        classes: "h-10 gap-2 rounded-lg px-4 text-base leading-5",
        description: "Large button for primary CTAs",
      },
    },
    compactSize: {
      xs: { classes: "size-3.5" },
      sm: { classes: "size-6.5" },
      base: { classes: "size-9" },
      lg: { classes: "size-10" },
    },
    variant: {
      primary: {
        classes:
          "relative overflow-hidden bg-(--kumo-button-emphasis-bg) !text-white ring ring-(--kumo-button-emphasis-ring) focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring) active:ring-(--kumo-button-emphasis-ring) disabled:opacity-50",
        description: "High-emphasis button for primary actions",
      },
      secondary: {
        classes:
          "bg-kumo-base !text-kumo-default ring not-disabled:hover:bg-kumo-tint disabled:bg-kumo-base/50 disabled:!text-kumo-default/70 ring-kumo-line data-[state=open]:bg-kumo-base",
        description: "Default button style for most actions",
      },
      ghost: {
        classes: "text-kumo-default hover:bg-kumo-tint shadow-none",
        description: "Minimal button with no background",
      },
      destructive: {
        classes:
          "relative overflow-hidden bg-(--kumo-button-emphasis-bg) !text-white ring ring-(--kumo-button-emphasis-ring) focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring) active:ring-(--kumo-button-emphasis-ring) disabled:opacity-50",
        description: "Danger button for destructive actions like delete",
      },
      "secondary-destructive": {
        classes:
          "bg-kumo-base !text-kumo-danger ring not-disabled:hover:!text-kumo-danger not-disabled:hover:ring-kumo-danger/30 disabled:bg-kumo-base/50 disabled:!text-kumo-danger/70 ring-kumo-line data-[state=open]:bg-kumo-base",
        description:
          "Secondary button with destructive text for less prominent dangerous actions",
      },
      outline: {
        classes:
          "bg-transparent text-kumo-default ring ring-kumo-line transition-colors not-disabled:hover:text-kumo-strong not-disabled:hover:ring-kumo-focus/25",
        description: "Bordered button with transparent background",
      },
    },
  };
  const KUMO_BUTTON_DEFAULT_VARIANTS = {
    shape: "base",
    size: "base",
    variant: "secondary",
  };
  function buttonVariants({
    variant: variant2 = KUMO_BUTTON_DEFAULT_VARIANTS.variant,
    size: size2 = KUMO_BUTTON_DEFAULT_VARIANTS.size,
    shape: shape2 = KUMO_BUTTON_DEFAULT_VARIANTS.shape,
  } = {}) {
    const isCompactShape = shape2 === "square" || shape2 === "circle";
    return cn(
      "group flex w-max shrink-0 items-center font-medium select-none",
      "border-0 shadow-xs",
      "focus:outline-hidden focus:ring-kumo-focus/50 focus-visible:ring-2 focus-visible:ring-kumo-brand",
      "cursor-pointer",
      "disabled:cursor-not-allowed disabled:text-kumo-subtle",
      KUMO_BUTTON_VARIANTS.size[size2].classes,
      KUMO_BUTTON_VARIANTS.shape[shape2].classes,
      isCompactShape && KUMO_BUTTON_VARIANTS.compactSize[size2].classes,
      KUMO_BUTTON_VARIANTS.variant[variant2].classes,
    );
  }
  let external = prop($$props, "external", 3, false),
    type = prop($$props, "type", 3, "button"),
    disabled = prop($$props, "disabled", 3, false),
    shape = prop($$props, "shape", 3, "base"),
    size = prop($$props, "size", 3, "base"),
    variant = prop($$props, "variant", 3, "secondary"),
    loading = prop($$props, "loading", 3, false),
    componentName = prop($$props, "componentName", 3, "Button"),
    rest = rest_props($$props, rest_excludes3);
  let classes = user_derived(() =>
    cn(
      buttonVariants({ variant: variant(), size: size(), shape: shape() }),
      shape() === "base" &&
        $$props.children &&
        ($$props.icon || loading()) &&
        { xs: "pl-1", sm: "pl-1.5", base: "pl-2.5", lg: "pl-3.5" }[size()],
      disabled() && "cursor-not-allowed opacity-50",
      $$props.href && "flex items-center no-underline!",
      $$props.class,
    ),
  );
  const loaderSize = user_derived(() => (size() === "lg" ? 16 : 14));
  const externalProps = user_derived(() =>
    external() ? { target: "_blank", rel: "noopener noreferrer" } : {},
  );
  const emphasisToken = user_derived(() =>
    variant() === "primary"
      ? "var(--color-kumo-brand)"
      : variant() === "destructive"
        ? "var(--color-kumo-danger)"
        : void 0,
  );
  const emphasisRing = user_derived(() =>
    get(emphasisToken)
      ? `color-mix(in oklch, ${get(emphasisToken)}, black 10%)`
      : void 0,
  );
  const emphasisBg = user_derived(() =>
    get(emphasisToken)
      ? `color-mix(in oklch, ${get(emphasisToken)}, white 30%)`
      : void 0,
  );
  const emphasisGradientStart = user_derived(() =>
    get(emphasisToken)
      ? `color-mix(in oklch, ${get(emphasisToken)}, white 15%)`
      : void 0,
  );
  const emphasisGradientEnd = user_derived(() => get(emphasisToken));
  const titleLabel = user_derived(() =>
    typeof $$props.title === "string"
      ? $$props.title.trim()
        ? $$props.title
        : void 0
      : $$props.title !== void 0
        ? String($$props.title)
        : void 0,
  );
  const resolvedAriaLabel = user_derived(
    () =>
      $$props["aria-label"] ??
      (!$$props.children && !$$props["aria-labelledby"]
        ? get(titleLabel)
        : void 0),
  );
  const rendersAsButton = user_derived(
    () => !$$props.href || disabled() || loading(),
  );
  const renderedExternalProps = user_derived(() =>
    get(rendersAsButton) ? {} : get(externalProps),
  );
  var $$exports = {
    KUMO_BUTTON_VARIANTS,
    KUMO_BUTTON_DEFAULT_VARIANTS,
    buttonVariants,
  };
  var fragment_8 = comment();
  var node_10 = first_child(fragment_8);
  {
    var consequent_8 = ($$anchor2) => {
      TooltipProvider($$anchor2, {
        children: ($$anchor3, $$slotProps) => {
          var fragment_10 = comment();
          var node_11 = first_child(fragment_10);
          {
            var consequent_7 = ($$anchor4) => {
              const disabledTrigger = ($$anchor5, triggerProps = noop) => {
                var span_3 = root_32();
                attribute_effect(span_3, () => ({
                  ...triggerProps(),
                  class: "inline-flex",
                }));
                var node_12 = child(span_3);
                buttonElement(node_12, () => ({}));
                reset(span_3);
                append($$anchor5, span_3);
              };
              Tooltip($$anchor4, {
                get trigger() {
                  return disabledTrigger;
                },
                children: ($$anchor5, $$slotProps2) => {
                  next();
                  var text2 = text();
                  template_effect(() => set_text(text2, $$props.title));
                  append($$anchor5, text2);
                },
                $$slots: { default: true },
              });
            };
            var alternate_1 = ($$anchor4) => {
              Tooltip($$anchor4, {
                get trigger() {
                  return buttonElement;
                },
                children: ($$anchor5, $$slotProps2) => {
                  next();
                  var text_1 = text();
                  template_effect(() => set_text(text_1, $$props.title));
                  append($$anchor5, text_1);
                },
                $$slots: { default: true },
              });
            };
            if_block(node_11, ($$render) => {
              if (
                get(rendersAsButton) &&
                ($$props.href || disabled() || loading())
              )
                $$render(consequent_7);
              else $$render(alternate_1, -1);
            });
          }
          append($$anchor3, fragment_10);
        },
        $$slots: { default: true },
      });
    };
    var alternate_2 = ($$anchor2) => {
      buttonElement($$anchor2, () => ({}));
    };
    if_block(node_10, ($$render) => {
      if ($$props.title) $$render(consequent_8);
      else $$render(alternate_2, -1);
    });
  }
  append($$anchor, fragment_8);
  return pop($$exports);
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/button/LinkButton.svelte
var rest_excludes4 = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "children",
  "class",
  "icon",
  "href",
  "external",
  "linksExternal",
  "shape",
  "size",
  "variant",
  "disabled",
  "title",
  "aria-label",
  "aria-labelledby",
]);
function LinkButton($$anchor, $$props) {
  push($$props, true);
  let external = prop($$props, "external", 3, false),
    shape = prop($$props, "shape", 3, "base"),
    size = prop($$props, "size", 3, "base"),
    variant = prop($$props, "variant", 3, "ghost"),
    disabled = prop($$props, "disabled", 3, false),
    rest = rest_props($$props, rest_excludes4);
  const disabledRest = user_derived(() =>
    Object.fromEntries(
      Object.entries(rest).filter(
        ([key2]) =>
          !key2.startsWith("on") &&
          ![
            "href",
            "target",
            "rel",
            "download",
            "hreflang",
            "media",
            "ping",
            "referrerpolicy",
          ].includes(key2.toLowerCase()),
      ),
    ),
  );
  {
    let $0 = user_derived(() => (disabled() ? void 0 : $$props.href));
    let $1 = user_derived(() => cn("select-text", $$props.class));
    Button(
      $$anchor,
      spread_props(
        {
          get href() {
            return get($0);
          },
          get external() {
            return external();
          },
          get icon() {
            return $$props.icon;
          },
          get shape() {
            return shape();
          },
          get size() {
            return size();
          },
          get variant() {
            return variant();
          },
          get disabled() {
            return disabled();
          },
          get title() {
            return $$props.title;
          },
          get "aria-label"() {
            return $$props["aria-label"];
          },
          get "aria-labelledby"() {
            return $$props["aria-labelledby"];
          },
          componentName: "LinkButton",
          get class() {
            return get($1);
          },
        },
        () => (disabled() ? get(disabledRest) : rest),
        {
          children: ($$anchor2, $$slotProps) => {
            var fragment_1 = comment();
            var node = first_child(fragment_1);
            snippet(node, () => $$props.children ?? noop);
            append($$anchor2, fragment_1);
          },
          $$slots: { default: true },
        },
      ),
    );
  }
  pop();
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/banner/BannerAction.svelte
var rest_excludes5 = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "children",
  "class",
  "icon",
  "href",
  "variant",
  "style",
]);
function BannerAction($$anchor, $$props) {
  push($$props, true);
  const label = ($$anchor2) => {
    var fragment = comment();
    var node = first_child(fragment);
    snippet(node, () => $$props.children ?? noop);
    append($$anchor2, fragment);
  };
  let variant = prop($$props, "variant", 3, "primary"),
    rest = rest_props($$props, rest_excludes5);
  const banner = getBannerActionContext();
  const buttonVariant = user_derived(() =>
    variant() === "secondary" ? "outline" : variant(),
  );
  const accents = {
    default: {
      token: "var(--color-kumo-info)",
      secondary:
        "text-inherit ring-kumo-info/50 fill-kumo-info hover:!text-inherit hover:!ring-kumo-info/50 hover:bg-kumo-info/10",
      ghost: "text-inherit fill-kumo-info hover:bg-kumo-info/10",
    },
    alert: {
      token: "var(--color-kumo-warning)",
      secondary:
        "text-inherit ring-kumo-warning/50 fill-kumo-warning hover:!text-inherit hover:!ring-kumo-warning/50 hover:bg-kumo-warning/10",
      ghost: "text-inherit fill-kumo-warning hover:bg-kumo-warning/10",
    },
    error: {
      token: "var(--color-kumo-danger)",
      secondary:
        "text-inherit ring-kumo-danger/50 fill-kumo-danger hover:!text-inherit hover:!ring-kumo-danger/50 hover:bg-kumo-danger/10",
      ghost: "text-inherit fill-kumo-danger hover:bg-kumo-danger/10",
    },
    secondary: {
      token: "var(--color-neutral-700, oklch(37.1% 0 0))",
      secondary:
        "text-inherit ring-kumo-focus/20 fill-kumo-subtle hover:!text-inherit hover:!ring-kumo-focus/20 hover:bg-kumo-contrast/10",
      ghost: "text-inherit fill-kumo-subtle hover:bg-kumo-contrast/10",
    },
  };
  const accent = accents[banner.variant];
  const actionClass = user_derived(() =>
    cn(
      variant() !== "primary" && [
        "text-inherit",
        variant() === "secondary" ? accent.secondary : accent.ghost,
        variant() === "secondary" && "hover:!text-inherit",
      ],
      $$props.class,
    ),
  );
  const actionStyle = user_derived(() =>
    variant() === "primary"
      ? [
          `--kumo-button-emphasis-ring: color-mix(in oklch, ${accent.token}, black 10%)`,
          `--kumo-button-emphasis-bg: color-mix(in oklch, ${accent.token}, white 30%)`,
          `--kumo-button-emphasis-gradient-start: color-mix(in oklch, ${accent.token}, white 15%)`,
          `--kumo-button-emphasis-gradient-end: ${accent.token}`,
          $$props.style,
        ]
          .filter(Boolean)
          .join("; ")
      : $$props.style,
  );
  var fragment_1 = comment();
  var node_1 = first_child(fragment_1);
  {
    var consequent = ($$anchor2) => {
      {
        let $0 = user_derived(() => (banner.size === "xs" ? "xs" : "sm"));
        LinkButton(
          $$anchor2,
          spread_props(
            {
              get href() {
                return $$props.href;
              },
              get variant() {
                return get(buttonVariant);
              },
              get size() {
                return get($0);
              },
              get icon() {
                return $$props.icon;
              },
              get class() {
                return get(actionClass);
              },
              get style() {
                return get(actionStyle);
              },
              "data-kumo-component": "Banner.Action",
            },
            () => rest,
            {
              children: ($$anchor3, $$slotProps) => {
                label($$anchor3);
              },
              $$slots: { default: true },
            },
          ),
        );
      }
    };
    var alternate = ($$anchor2) => {
      {
        let $0 = user_derived(() => (banner.size === "xs" ? "xs" : "sm"));
        Button(
          $$anchor2,
          spread_props(
            {
              get variant() {
                return get(buttonVariant);
              },
              get size() {
                return get($0);
              },
              get icon() {
                return $$props.icon;
              },
              get class() {
                return get(actionClass);
              },
              get style() {
                return get(actionStyle);
              },
              "data-kumo-component": "Banner.Action",
            },
            () => rest,
            {
              children: ($$anchor3, $$slotProps) => {
                var fragment_5 = comment();
                var node_2 = first_child(fragment_5);
                snippet(node_2, () => $$props.children ?? noop);
                append($$anchor3, fragment_5);
              },
              $$slots: { default: true },
            },
          ),
        );
      }
    };
    if_block(node_1, ($$render) => {
      if ($$props.href !== void 0) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  append($$anchor, fragment_1);
  pop();
}

// node_modules/.pnpm/kumo-svelte@0.19.1_svelte@5.57.2_@typescript-eslint+types@8.68.0_/node_modules/kumo-svelte/dist/components/banner/index.js
var Banner2 = Object.assign(Banner, {
  Action: BannerAction,
});

// custom_components/kompromiss/frontend/src/lib/chart.ts
function linear(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}
function niceStep(span, count) {
  const raw = span / Math.max(count, 1);
  if (raw <= 0 || !Number.isFinite(raw)) {
    return 1;
  }
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;
  if (fraction <= 1) {
    return magnitude;
  }
  if (fraction <= 2) {
    return 2 * magnitude;
  }
  return (fraction <= 5 ? 5 : 10) * magnitude;
}
function niceDomain(values, minSpan, count = 3) {
  if (values.length === 0) {
    return { domain: [0, minSpan], ticks: [0, minSpan] };
  }
  let low = Math.min(...values);
  let high = Math.max(...values);
  if (high - low < minSpan) {
    const middle = (high + low) / 2;
    low = middle - minSpan / 2;
    high = middle + minSpan / 2;
  }
  const step = niceStep(high - low, count);
  const start = Math.floor(low / step) * step;
  const end = Math.ceil(high / step) * step;
  const ticks = [];
  for (let tick2 = start; tick2 <= end + step / 2; tick2 += step) {
    ticks.push(Number(tick2.toFixed(10)));
  }
  return { domain: [start, end], ticks };
}
function tickDigits(ticks) {
  const step =
    ticks.length > 1 ? Math.abs((ticks[1] ?? 0) - (ticks[0] ?? 0)) : 1;
  return step === 0 || !Number.isFinite(step)
    ? 0
    : Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}
function segments(plan, pick) {
  return plan.map((step) => ({
    start: Date.parse(step.start),
    end: Date.parse(step.end),
    value: pick(step),
  }));
}
function priceSegments(prices, windowStart, windowEnd) {
  const result = [];
  for (const [index2, point] of prices.entries()) {
    const start = Date.parse(point.start);
    const next2 = prices[index2 + 1];
    let end = start + 15 * 60 * 1e3;
    if (point.end) {
      end = Date.parse(point.end);
    } else if (next2) {
      end = Date.parse(next2.start);
    }
    if (end <= windowStart || start >= windowEnd) {
      continue;
    }
    result.push({
      start: Math.max(start, windowStart),
      end: Math.min(end, windowEnd),
      value: point.price,
    });
  }
  return result;
}
function adjustment(offset) {
  return offset === null ? null : 0 - offset;
}
function definedValues(items) {
  const values = [];
  for (const item of items) {
    if (item.value !== null && Number.isFinite(item.value)) {
      values.push(item.value);
    }
  }
  return values;
}
function stepPath(items, x, y) {
  let path = "";
  let previousEnd;
  for (const item of items) {
    if (item.value === null) {
      previousEnd = void 0;
      continue;
    }
    const left = x(item.start).toFixed(1);
    const right = x(item.end).toFixed(1);
    const top = y(item.value).toFixed(1);
    path +=
      previousEnd === item.start
        ? `V${top}H${right}`
        : `M${left},${top}H${right}`;
    previousEnd = item.end;
  }
  return path;
}
function stepArea(items, x, y, baseline) {
  const base = y(baseline).toFixed(1);
  let path = "";
  let previousEnd;
  for (const item of items) {
    if (item.value === null) {
      if (previousEnd !== void 0) {
        path += `V${base}Z`;
      }
      previousEnd = void 0;
      continue;
    }
    const left = x(item.start).toFixed(1);
    const right = x(item.end).toFixed(1);
    const top = y(item.value).toFixed(1);
    if (previousEnd === item.start) {
      path += `V${top}H${right}`;
    } else {
      if (previousEnd !== void 0) {
        path += `V${base}Z`;
      }
      path += `M${left},${base}V${top}H${right}`;
    }
    previousEnd = item.end;
  }
  return previousEnd === void 0 ? path : `${path}V${base}Z`;
}
function linePath(items, x, y) {
  let path = "";
  let drawing = false;
  for (const item of items) {
    if (item.value === null) {
      drawing = false;
      continue;
    }
    const px = x((item.start + item.end) / 2).toFixed(1);
    const py = y(item.value).toFixed(1);
    path += `${drawing ? "L" : "M"}${px},${py}`;
    drawing = true;
  }
  return path;
}
function segmentAt(items, time) {
  return items.find((item) => item.start <= time && time < item.end);
}
function hourTicks(start, end, every) {
  const hour = 60 * 60 * 1e3;
  const ticks = [];
  const first = Math.ceil(start / hour) * hour;
  for (let tick2 = first; tick2 <= end; tick2 += hour) {
    if (new Date(tick2).getHours() % every === 0) {
      ticks.push(tick2);
    }
  }
  return ticks;
}

// custom_components/kompromiss/frontend/src/lib/format.ts
var MINUS = "\u2212";
function formatNumber(value, locale, digits = 1) {
  if (value === null || value === void 0 || !Number.isFinite(value)) {
    return "\u2013";
  }
  const text2 = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));
  const negative = value < 0 && Number(text2.replaceAll(/\D/g, "")) !== 0;
  return negative ? `${MINUS}${text2}` : text2;
}
function formatSigned(value, locale, digits = 1) {
  const text2 = formatNumber(value, locale, digits);
  if (value === null || value === void 0 || text2.startsWith(MINUS)) {
    return text2;
  }
  return Number(text2.replaceAll(/\D/g, "")) === 0 ? text2 : `+${text2}`;
}
function formatTemperature(value, locale) {
  return `${formatNumber(value, locale, 1)}\xA0\xB0C`;
}
function formatPower(value, locale) {
  return value === null || value === void 0
    ? "\u2013"
    : `${formatNumber(value / 1e3, locale, 1)}\xA0kW`;
}
function formatClock(time, locale, hour12) {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
  };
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

// custom_components/kompromiss/frontend/src/lib/components/ForecastChart.svelte
var root4 = from_svg(`<line y1="0" stroke="var(--kmp-grid)"></line>`);
var root_13 = from_svg(
  `<line stroke="var(--kmp-grid)"></line><text dy="0.32em" text-anchor="end"> </text>`,
  1,
);
var root_23 = from_svg(`<!><!>`, 1);
var root_33 = from_svg(
  `<line y1="0" stroke="var(--text-color-kumo-subtle)" stroke-width="1"></line>`,
);
var root_42 = from_svg(
  `<g><path opacity="0.2"></path><path fill="none" stroke-width="2" stroke-linejoin="round"></path></g>`,
);
var root_52 = from_svg(`<rect fill="var(--kmp-heat)"></rect>`);
var root_62 = from_html(`<p class="kmp-note"> </p>`);
var root_72 = from_svg(
  `<svg aria-hidden="true"><!><path fill="none" stroke="var(--kmp-price)" stroke-width="2" stroke-linejoin="round"></path><!></svg>`,
);
var root_82 = from_html(
  `<figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3></figcaption> <svg aria-hidden="true"><!><path fill="none" stroke="var(--kmp-outdoor)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><!></svg></figure>`,
);
var root_92 = from_svg(
  `<text y="14" font-size="11" fill="var(--text-color-kumo-subtle)"> </text>`,
);
var root_102 = from_html(
  `<dt> </dt> <dd><span class="kmp-key"></span> </dd>`,
  1,
);
var root_112 = from_html(
  `<div class="kmp-tooltip"><strong> </strong> <dl><dt> </dt> <dd><span class="kmp-key area"></span> </dd> <dt> </dt> <dd><span class="kmp-key none"></span> </dd> <dt> </dt> <dd><span class="kmp-key"></span> </dd> <dt> </dt> <dd><span class="kmp-key block"></span> </dd> <!> <!></dl></div>`,
);
var root_122 = from_html(
  `<div class="kmp-chart" tabindex="0" role="slider"><header class="kmp-chart-head"><h2> </h2> <small> </small></header> <div class="kmp-plot" role="presentation"><figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <ul class="kmp-legend"><li><span class="kmp-key area"></span> </li> <li><span class="kmp-key area"></span> </li></ul></figcaption> <svg aria-hidden="true"><defs><clipPath><rect x="0" y="0"></rect></clipPath><clipPath><rect x="0"></rect></clipPath></defs><!><!><line stroke="var(--kmp-axis)"></line><!></svg></figure> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <ul class="kmp-legend"><li><span class="kmp-key"></span> </li> <li><span class="kmp-key dashed"></span> </li> <li><span class="kmp-key dotted"></span> </li></ul></figcaption> <svg aria-hidden="true"><!><rect fill="var(--kmp-indoor)" opacity="0.08"></rect><line stroke="var(--kmp-ink-muted)" stroke-dasharray="6 4"></line><line stroke="var(--kmp-ink-muted)" stroke-dasharray="1.5 3" stroke-width="1.5" stroke-linecap="round"></line><path fill="none" stroke="var(--kmp-indoor)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><!></svg></figure> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3></figcaption> <svg aria-hidden="true"><!><!><line stroke="var(--kmp-axis)"></line></svg></figure> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3></figcaption> <!></figure> <!> <svg height="20" aria-hidden="true"></svg> <!></div></div>`,
);
function ForecastChart($$anchor, $$props) {
  const uid2 = props_id();
  push($$props, true);
  const grid = ($$anchor2, yTicks = noop, y = noop, height = noop, $$arg3) => {
    let signed = derived_safe_equal(() => fallback($$arg3?.(), false));
    var fragment = root_23();
    var node = first_child(fragment);
    each(
      node,
      16,
      () => get(ticks),
      (tick2) => tick2,
      ($$anchor3, tick2) => {
        var line = root4();
        template_effect(
          ($0, $1) => {
            set_attribute2(line, "x1", $0);
            set_attribute2(line, "x2", $1);
            set_attribute2(line, "y2", height());
          },
          [() => get(x)(tick2), () => get(x)(tick2)],
        );
        append($$anchor3, line);
      },
    );
    var node_1 = sibling(node);
    each(
      node_1,
      16,
      yTicks,
      (tick2) => tick2,
      ($$anchor3, tick2) => {
        var fragment_1 = root_13();
        var line_1 = first_child(fragment_1);
        set_attribute2(line_1, "x1", GUTTER);
        var text2 = sibling(line_1);
        set_attribute2(text2, "x", GUTTER - 8);
        var text_1 = only_child(text2, true);
        template_effect(
          ($0, $1, $2, $3) => {
            set_attribute2(line_1, "x2", GUTTER + get(plotWidth));
            set_attribute2(line_1, "y1", $0);
            set_attribute2(line_1, "y2", $1);
            set_attribute2(text2, "y", $2);
            set_text(text_1, $3);
          },
          [
            () => y()(tick2),
            () => y()(tick2),
            () => y()(tick2),
            () =>
              get(signed)
                ? formatSigned(tick2, $$props.locale, tickDigits(yTicks()))
                : formatNumber(tick2, $$props.locale, tickDigits(yTicks())),
          ],
        );
        append($$anchor3, fragment_1);
      },
    );
    append($$anchor2, fragment);
  };
  const cursor = ($$anchor2, height = noop) => {
    var fragment_2 = comment();
    var node_2 = first_child(fragment_2);
    {
      var consequent = ($$anchor3) => {
        var line_2 = root_33();
        template_effect(() => {
          set_attribute2(line_2, "x1", get(crosshair));
          set_attribute2(line_2, "x2", get(crosshair));
          set_attribute2(line_2, "y2", height());
        });
        append($$anchor3, line_2);
      };
      if_block(node_2, ($$render) => {
        if (get(crosshair) !== null) $$render(consequent);
      });
    }
    append($$anchor2, fragment_2);
  };
  const GUTTER = 48;
  const RIGHT = 8;
  const TALL = 128;
  const SHORT = 80;
  let width = state(720);
  let hovered = state(null);
  let pointerX = state(0);
  const plotWidth = user_derived(() =>
    Math.max(get(width) - GUTTER - RIGHT, 120),
  );
  const start = user_derived(() => Date.parse($$props.plan[0]?.start ?? ""));
  const end = user_derived(() => Date.parse($$props.plan.at(-1)?.end ?? ""));
  const hours = user_derived(() => Math.round((get(end) - get(start)) / 36e5));
  const x = user_derived(() =>
    linear([get(start), get(end)], [GUTTER, GUTTER + get(plotWidth)]),
  );
  const ticks = user_derived(() =>
    hourTicks(get(start), get(end), get(plotWidth) < 420 ? 4 : 2),
  );
  const change = user_derived(() =>
    segments($$props.plan, (step) => adjustment(step.offset)),
  );
  const indoor = user_derived(() =>
    segments($$props.plan, (step) => step.indoor),
  );
  const outdoor = user_derived(() =>
    segments($$props.plan, (step) => step.outdoor ?? null),
  );
  const power = user_derived(() =>
    segments($$props.plan, (step) => step.power),
  );
  const price = user_derived(() =>
    priceSegments($$props.prices, get(start), get(end)),
  );
  const hasForecast = user_derived(
    () => definedValues(get(outdoor)).length > 0,
  );
  function scale(values, minSpan, height) {
    const { domain, ticks: yTicks } = niceDomain(values, minSpan);
    return { y: linear(domain, [height - 1, 6]), ticks: yTicks, domain };
  }
  const changeScale = user_derived(() => {
    const largest = Math.max(
      ...definedValues(get(change)).map((value) => Math.abs(value)),
      1,
    );
    return scale([-largest, largest], 2, TALL);
  });
  const indoorScale = user_derived(() =>
    scale(
      [...definedValues(get(indoor)), $$props.target, $$props.minimum],
      2,
      TALL,
    ),
  );
  const outdoorScale = user_derived(() =>
    scale(definedValues(get(outdoor)), 4, SHORT),
  );
  const powerScale = user_derived(() => {
    const kilowatts = definedValues(get(power)).map((value) => value / 1e3);
    return scale([0, ...kilowatts], 1, SHORT);
  });
  const priceScale = user_derived(() =>
    scale(definedValues(get(price)), 0.1, SHORT),
  );
  const zero = user_derived(() => get(changeScale).y(0));
  const selected = user_derived(() =>
    get(hovered) === null ? void 0 : $$props.plan[get(hovered)],
  );
  const selectedChange = user_derived(() =>
    adjustment(get(selected)?.offset ?? null),
  );
  const selectedPrice = user_derived(() => {
    if (!get(selected)) {
      return;
    }
    return (
      segmentAt(get(price), Date.parse(get(selected).start))?.value ?? void 0
    );
  });
  const priceDigits = user_derived(() =>
    Math.max(...definedValues(get(price)).map((value) => Math.abs(value)), 0) >=
    10
      ? 1
      : 2,
  );
  function direction(value) {
    if (value === null || Math.abs(value) < 0.05) {
      return;
    }
    return value > 0 ? "more" : "less";
  }
  function bar(item, y, height) {
    const left = get(x)(item.start);
    const full = get(x)(item.end) - left;
    const gap = full > 4 ? 2 : 0;
    const top = y((item.value ?? 0) / 1e3);
    return {
      x: left + gap / 2,
      y: Math.min(top, height - 1),
      width: Math.max(full - gap, 1),
      height: Math.max(height - 1 - top, 0),
    };
  }
  function track(event2) {
    const local =
      event2.clientX - event2.currentTarget.getBoundingClientRect().left;
    if (local < GUTTER || local > GUTTER + get(plotWidth)) {
      set(hovered, null);
      return;
    }
    const time =
      get(start) +
      ((local - GUTTER) / get(plotWidth)) * (get(end) - get(start));
    const index2 = $$props.plan.findIndex(
      (step) => Date.parse(step.start) <= time && time < Date.parse(step.end),
    );
    set(hovered, index2 === -1 ? null : index2, true);
    set(pointerX, local);
  }
  function keys(event2) {
    const last = $$props.plan.length - 1;
    const current = get(hovered) ?? -1;
    let next2;
    switch (event2.key) {
      case "ArrowRight": {
        next2 = Math.min(current + 1, last);
        break;
      }
      case "ArrowLeft": {
        next2 = Math.max(current - 1, 0);
        break;
      }
      case "Home": {
        next2 = 0;
        break;
      }
      case "End": {
        next2 = last;
        break;
      }
      case "Escape": {
        set(hovered, null);
        return;
      }
      default: {
        return;
      }
    }
    event2.preventDefault();
    set(hovered, next2, true);
    set(
      pointerX,
      get(x)(Date.parse($$props.plan[get(hovered)]?.start ?? "")) + 20,
    );
  }
  const crosshair = user_derived(() =>
    get(selected)
      ? get(x)(
          (Date.parse(get(selected).start) + Date.parse(get(selected).end)) / 2,
        )
      : null,
  );
  const tooltipLeft = user_derived(() =>
    get(pointerX) + 16 + 224 > get(width)
      ? Math.max(get(pointerX) - 16 - 224, 0)
      : get(pointerX) + 16,
  );
  const selectedWay = user_derived(() => direction(get(selectedChange)));
  const changeKey = {
    more: "series_more",
    less: "series_less",
    none: "series_none",
  };
  const selectedLabel = user_derived(() =>
    $$props.t(changeKey[get(selectedWay) ?? "none"]),
  );
  const readout = user_derived(() => {
    if (!get(selected)) {
      return $$props.t("chart_hint");
    }
    return [
      clock(Date.parse(get(selected).start)),
      `${get(selectedLabel)} ${formatSigned(get(selectedChange), $$props.locale)} \xB0C`,
      `${$$props.t("series_sent")} ${formatTemperature(get(selected).simulated_outdoor, $$props.locale)}`,
      `${$$props.t("panel_indoor")} ${formatTemperature(get(selected).indoor, $$props.locale)}`,
      `${$$props.t("series_power")} ${formatPower(get(selected).power, $$props.locale)}`,
    ].join(", ");
  });
  function clock(time) {
    return formatClock(time, $$props.locale, $$props.hour12);
  }
  var div = root_122();
  set_attribute2(div, "aria-valuemin", 0);
  set_style(div, "", {}, { "--kmp-gutter": "48px" });
  var header = child(div);
  var h2 = child(header);
  var text_2 = only_child(h2, true);
  var small = sibling(h2, 2);
  var text_3 = only_child(small, true);
  reset(header);
  var div_1 = sibling(header, 2);
  var figure = child(div_1);
  var figcaption = child(figure);
  var h3 = child(figcaption);
  var text_4 = only_child(h3);
  var ul = sibling(h3, 2);
  var li = child(ul);
  var span = child(li);
  set_style(span, "", {}, { color: "var(--kmp-more)" });
  var text_5 = sibling(span, 1, true);
  reset(li);
  var li_1 = sibling(li, 2);
  var span_1 = child(li_1);
  set_style(span_1, "", {}, { color: "var(--kmp-less)" });
  var text_6 = sibling(span_1, 1, true);
  reset(li_1);
  reset(ul);
  reset(figcaption);
  var svg = sibling(figcaption, 2);
  set_attribute2(svg, "height", TALL);
  var defs = child(svg);
  var clipPath = child(defs);
  var rect_1 = only_child(clipPath);
  var clipPath_1 = sibling(clipPath);
  var rect_2 = only_child(clipPath_1);
  reset(defs);
  var node_3 = sibling(defs);
  grid(
    node_3,
    () => get(changeScale).ticks,
    () => get(changeScale).y,
    () => TALL,
    () => true,
  );
  var node_4 = sibling(node_3);
  each(
    node_4,
    16,
    () => [
      { side: "above", color: "var(--kmp-more)" },
      { side: "below", color: "var(--kmp-less)" },
    ],
    (half) => half.side,
    ($$anchor2, half) => {
      var g = root_42();
      var path = child(g);
      var path_1 = sibling(path);
      reset(g);
      template_effect(
        ($0, $1) => {
          set_attribute2(g, "clip-path", `url(#${uid2}-${half.side ?? ""})`);
          set_attribute2(path, "d", $0);
          set_attribute2(path, "fill", half.color);
          set_attribute2(path_1, "d", $1);
          set_attribute2(path_1, "stroke", half.color);
        },
        [
          () => stepArea(get(change), get(x), get(changeScale).y, 0),
          () => stepPath(get(change), get(x), get(changeScale).y),
        ],
      );
      append($$anchor2, g);
    },
  );
  var line_3 = sibling(node_4);
  set_attribute2(line_3, "x1", GUTTER);
  var node_5 = sibling(line_3);
  cursor(node_5, () => TALL);
  reset(svg);
  reset(figure);
  var figure_1 = sibling(figure, 2);
  var figcaption_1 = child(figure_1);
  var h3_1 = child(figcaption_1);
  var text_7 = only_child(h3_1);
  var ul_1 = sibling(h3_1, 2);
  var li_2 = child(ul_1);
  var span_2 = child(li_2);
  set_style(span_2, "", {}, { color: "var(--kmp-indoor)" });
  var text_8 = sibling(span_2, 1, true);
  reset(li_2);
  var li_3 = sibling(li_2, 2);
  var text_9 = sibling(child(li_3), 1, true);
  reset(li_3);
  var li_4 = sibling(li_3, 2);
  var text_10 = sibling(child(li_4), 1, true);
  reset(li_4);
  reset(ul_1);
  reset(figcaption_1);
  var svg_1 = sibling(figcaption_1, 2);
  set_attribute2(svg_1, "height", TALL);
  var node_6 = child(svg_1);
  grid(
    node_6,
    () => get(indoorScale).ticks,
    () => get(indoorScale).y,
    () => TALL,
  );
  var rect_3 = sibling(node_6);
  set_attribute2(rect_3, "x", GUTTER);
  var line_4 = sibling(rect_3);
  set_attribute2(line_4, "x1", GUTTER);
  var line_5 = sibling(line_4);
  set_attribute2(line_5, "x1", GUTTER);
  var path_2 = sibling(line_5);
  var node_7 = sibling(path_2);
  cursor(node_7, () => TALL);
  reset(svg_1);
  reset(figure_1);
  var figure_2 = sibling(figure_1, 2);
  var figcaption_2 = child(figure_2);
  var h3_2 = child(figcaption_2);
  var text_11 = only_child(h3_2);
  reset(figcaption_2);
  var svg_2 = sibling(figcaption_2, 2);
  set_attribute2(svg_2, "height", SHORT);
  var node_8 = child(svg_2);
  grid(
    node_8,
    () => get(powerScale).ticks,
    () => get(powerScale).y,
    () => SHORT,
  );
  var node_9 = sibling(node_8);
  each(
    node_9,
    19,
    () => get(power),
    (item) => item.start,
    ($$anchor2, item, index2) => {
      var fragment_3 = comment();
      var node_10 = first_child(fragment_3);
      {
        var consequent_1 = ($$anchor3) => {
          const rect = user_derived(() =>
            bar(get(item), get(powerScale).y, SHORT),
          );
          var rect_4 = root_52();
          template_effect(
            ($0) => {
              set_attribute2(rect_4, "x", get(rect).x);
              set_attribute2(rect_4, "y", get(rect).y);
              set_attribute2(rect_4, "width", get(rect).width);
              set_attribute2(rect_4, "height", get(rect).height);
              set_attribute2(rect_4, "rx", $0);
              set_attribute2(
                rect_4,
                "opacity",
                get(hovered) === null || get(hovered) === get(index2)
                  ? 1
                  : 0.55,
              );
            },
            [() => Math.min(2, get(rect).width / 2)],
          );
          append($$anchor3, rect_4);
        };
        if_block(node_10, ($$render) => {
          if (get(item).value !== null && get(item).value > 0)
            $$render(consequent_1);
        });
      }
      append($$anchor2, fragment_3);
    },
  );
  var line_6 = sibling(node_9);
  set_attribute2(line_6, "x1", GUTTER);
  set_attribute2(line_6, "y1", SHORT - 0.5);
  set_attribute2(line_6, "y2", SHORT - 0.5);
  reset(svg_2);
  reset(figure_2);
  var figure_3 = sibling(figure_2, 2);
  var figcaption_3 = child(figure_3);
  var h3_3 = child(figcaption_3);
  var text_12 = only_child(h3_3, true);
  reset(figcaption_3);
  var node_11 = sibling(figcaption_3, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var p = root_62();
      var text_13 = only_child(p, true);
      template_effect(
        ($0) => set_text(text_13, $0),
        [() => $$props.t("price_off")],
      );
      append($$anchor2, p);
    };
    var consequent_3 = ($$anchor2) => {
      var p_1 = root_62();
      var text_14 = only_child(p_1, true);
      template_effect(
        ($0) => set_text(text_14, $0),
        [() => $$props.t("price_missing")],
      );
      append($$anchor2, p_1);
    };
    var alternate = ($$anchor2) => {
      var svg_3 = root_72();
      set_attribute2(svg_3, "height", SHORT);
      var node_12 = child(svg_3);
      grid(
        node_12,
        () => get(priceScale).ticks,
        () => get(priceScale).y,
        () => SHORT,
      );
      var path_3 = sibling(node_12);
      var node_13 = sibling(path_3);
      cursor(node_13, () => SHORT);
      reset(svg_3);
      template_effect(
        ($0) => {
          set_attribute2(svg_3, "width", get(width));
          set_attribute2(path_3, "d", $0);
        },
        [() => stepPath(get(price), get(x), get(priceScale).y)],
      );
      append($$anchor2, svg_3);
    };
    if_block(node_11, ($$render) => {
      if (!$$props.priceEnabled) $$render(consequent_2);
      else if (get(price).length === 0) $$render(consequent_3, 1);
      else $$render(alternate, -1);
    });
  }
  reset(figure_3);
  var node_14 = sibling(figure_3, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var figure_4 = root_82();
      var figcaption_4 = child(figure_4);
      var h3_4 = child(figcaption_4);
      var text_15 = only_child(h3_4);
      reset(figcaption_4);
      var svg_4 = sibling(figcaption_4, 2);
      set_attribute2(svg_4, "height", SHORT);
      var node_15 = child(svg_4);
      grid(
        node_15,
        () => get(outdoorScale).ticks,
        () => get(outdoorScale).y,
        () => SHORT,
      );
      var path_4 = sibling(node_15);
      var node_16 = sibling(path_4);
      cursor(node_16, () => SHORT);
      reset(svg_4);
      reset(figure_4);
      template_effect(
        ($0, $1) => {
          set_text(text_15, `${$0 ?? ""}, \xB0C`);
          set_attribute2(svg_4, "width", get(width));
          set_attribute2(path_4, "d", $1);
        },
        [
          () => $$props.t("panel_outdoor"),
          () => linePath(get(outdoor), get(x), get(outdoorScale).y),
        ],
      );
      append($$anchor2, figure_4);
    };
    if_block(node_14, ($$render) => {
      if (get(hasForecast)) $$render(consequent_4);
    });
  }
  var svg_5 = sibling(node_14, 2);
  each(
    svg_5,
    20,
    () => get(ticks),
    (tick2) => tick2,
    ($$anchor2, tick2) => {
      var text_16 = root_92();
      var text_17 = only_child(text_16, true);
      template_effect(
        ($0, $1, $2) => {
          set_attribute2(text_16, "x", $0);
          set_attribute2(text_16, "text-anchor", $1);
          set_text(text_17, $2);
        },
        [
          () => get(x)(tick2),
          () =>
            get(x)(tick2) > GUTTER + get(plotWidth) - 24 ? "end" : "middle",
          () => clock(tick2),
        ],
      );
      append($$anchor2, text_16);
    },
  );
  reset(svg_5);
  var node_17 = sibling(svg_5, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var div_2 = root_112();
      let styles;
      var strong = child(div_2);
      var text_18 = only_child(strong);
      var dl = sibling(strong, 2);
      var dt = child(dl);
      var text_19 = only_child(dt);
      var dd = sibling(dt, 2);
      var span_3 = child(dd);
      let styles_1;
      var text_20 = sibling(span_3, 1, true);
      reset(dd);
      var dt_1 = sibling(dd, 2);
      var text_21 = only_child(dt_1, true);
      var dd_1 = sibling(dt_1, 2);
      var text_22 = sibling(child(dd_1), 1, true);
      reset(dd_1);
      var dt_2 = sibling(dd_1, 2);
      var text_23 = only_child(dt_2, true);
      var dd_2 = sibling(dt_2, 2);
      var span_4 = child(dd_2);
      set_style(span_4, "", {}, { color: "var(--kmp-indoor)" });
      var text_24 = sibling(span_4, 1, true);
      reset(dd_2);
      var dt_3 = sibling(dd_2, 2);
      var text_25 = only_child(dt_3, true);
      var dd_3 = sibling(dt_3, 2);
      var span_5 = child(dd_3);
      set_style(span_5, "", {}, { color: "var(--kmp-heat)" });
      var text_26 = sibling(span_5, 1, true);
      reset(dd_3);
      var node_18 = sibling(dd_3, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var fragment_4 = root_102();
          var dt_4 = first_child(fragment_4);
          var text_27 = only_child(dt_4, true);
          var dd_4 = sibling(dt_4, 2);
          var span_6 = child(dd_4);
          set_style(span_6, "", {}, { color: "var(--kmp-price)" });
          var text_28 = sibling(span_6, 1, true);
          reset(dd_4);
          template_effect(
            ($0, $1) => {
              set_text(text_27, $0);
              set_text(text_28, $1);
            },
            [
              () =>
                formatNumber(
                  get(selectedPrice),
                  $$props.locale,
                  get(priceDigits),
                ),
              () => $$props.t("series_price"),
            ],
          );
          append($$anchor3, fragment_4);
        };
        if_block(node_18, ($$render) => {
          if (get(selectedPrice) !== void 0 && get(selectedPrice) !== null)
            $$render(consequent_5);
        });
      }
      var node_19 = sibling(node_18, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var fragment_5 = root_102();
          var dt_5 = first_child(fragment_5);
          var text_29 = only_child(dt_5, true);
          var dd_5 = sibling(dt_5, 2);
          var span_7 = child(dd_5);
          set_style(span_7, "", {}, { color: "var(--kmp-outdoor)" });
          var text_30 = sibling(span_7, 1, true);
          reset(dd_5);
          template_effect(
            ($0, $1) => {
              set_text(text_29, $0);
              set_text(text_30, $1);
            },
            [
              () => formatTemperature(get(selected).outdoor, $$props.locale),
              () => $$props.t("panel_outdoor"),
            ],
          );
          append($$anchor3, fragment_5);
        };
        if_block(node_19, ($$render) => {
          if (
            get(hasForecast) &&
            get(selected).outdoor !== void 0 &&
            get(selected).outdoor !== null
          )
            $$render(consequent_6);
        });
      }
      reset(dl);
      reset(div_2);
      template_effect(
        ($0, $1, $2, $3, $4, $5, $6, $7, $8) => {
          styles = set_style(div_2, "", styles, {
            left: `${get(tooltipLeft) ?? ""}px`,
          });
          set_text(text_18, `${$0 ?? ""}\u2013${$1 ?? ""}`);
          set_text(text_19, `${$2 ?? ""}\xA0\xB0C`);
          styles_1 = set_style(span_3, "", styles_1, {
            color: get(selectedWay)
              ? `var(--kmp-${get(selectedWay)})`
              : "var(--kmp-axis)",
          });
          set_text(text_20, get(selectedLabel));
          set_text(text_21, $3);
          set_text(text_22, $4);
          set_text(text_23, $5);
          set_text(text_24, $6);
          set_text(text_25, $7);
          set_text(text_26, $8);
        },
        [
          () => clock(Date.parse(get(selected).start)),
          () => clock(Date.parse(get(selected).end)),
          () => formatSigned(get(selectedChange), $$props.locale),
          () =>
            formatTemperature(get(selected).simulated_outdoor, $$props.locale),
          () => $$props.t("series_sent"),
          () => formatTemperature(get(selected).indoor, $$props.locale),
          () => $$props.t("panel_indoor"),
          () => formatPower(get(selected).power, $$props.locale),
          () => $$props.t("series_power"),
        ],
      );
      append($$anchor2, div_2);
    };
    if_block(node_17, ($$render) => {
      if (get(selected)) $$render(consequent_7);
    });
  }
  reset(div_1);
  reset(div);
  template_effect(
    (
      $0,
      $1,
      $2,
      $3,
      $4,
      $5,
      $6,
      $7,
      $8,
      $9,
      $10,
      $11,
      $12,
      $13,
      $14,
      $15,
      $16,
      $17,
      $18,
      $19,
      $20,
    ) => {
      set_attribute2(div, "aria-label", $0);
      set_attribute2(div, "aria-valuemax", $1);
      set_attribute2(div, "aria-valuenow", get(hovered) ?? 0);
      set_attribute2(div, "aria-valuetext", get(readout));
      set_text(text_2, $2);
      set_text(text_3, $3);
      set_text(text_4, `${$4 ?? ""}, \xB0C`);
      set_text(text_5, $5);
      set_text(text_6, $6);
      set_attribute2(svg, "width", get(width));
      set_attribute2(clipPath, "id", `${uid2}-above`);
      set_attribute2(rect_1, "width", get(width));
      set_attribute2(rect_1, "height", get(zero));
      set_attribute2(clipPath_1, "id", `${uid2}-below`);
      set_attribute2(rect_2, "y", get(zero));
      set_attribute2(rect_2, "width", get(width));
      set_attribute2(rect_2, "height", $7);
      set_attribute2(line_3, "x2", GUTTER + get(plotWidth));
      set_attribute2(line_3, "y1", get(zero));
      set_attribute2(line_3, "y2", get(zero));
      set_text(text_7, `${$8 ?? ""}, \xB0C`);
      set_text(text_8, $9);
      set_text(text_9, $10);
      set_text(text_10, $11);
      set_attribute2(svg_1, "width", get(width));
      set_attribute2(rect_3, "width", get(plotWidth));
      set_attribute2(rect_3, "y", $12);
      set_attribute2(rect_3, "height", $13);
      set_attribute2(line_4, "x2", GUTTER + get(plotWidth));
      set_attribute2(line_4, "y1", $14);
      set_attribute2(line_4, "y2", $15);
      set_attribute2(line_5, "x2", GUTTER + get(plotWidth));
      set_attribute2(line_5, "y1", $16);
      set_attribute2(line_5, "y2", $17);
      set_attribute2(path_2, "d", $18);
      set_text(text_11, `${$19 ?? ""}, kW`);
      set_attribute2(svg_2, "width", get(width));
      set_attribute2(line_6, "x2", GUTTER + get(plotWidth));
      set_text(text_12, $20);
      set_attribute2(svg_5, "width", get(width));
    },
    [
      () => $$props.t("chart_label", { hours: get(hours) }),
      () => Math.max($$props.plan.length - 1, 0),
      () => $$props.t("chart_label", { hours: get(hours) }),
      () => $$props.t("chart_hint"),
      () => $$props.t("panel_change"),
      () => $$props.t("series_more"),
      () => $$props.t("series_less"),
      () => Math.max(TALL - get(zero), 0),
      () => $$props.t("panel_indoor"),
      () => $$props.t("series_planned"),
      () => $$props.t("series_target"),
      () => $$props.t("series_minimum"),
      () => get(indoorScale).y($$props.target),
      () =>
        Math.max(
          get(indoorScale).y($$props.minimum) -
            get(indoorScale).y($$props.target),
          0,
        ),
      () => get(indoorScale).y($$props.target),
      () => get(indoorScale).y($$props.target),
      () => get(indoorScale).y($$props.minimum),
      () => get(indoorScale).y($$props.minimum),
      () => linePath(get(indoor), get(x), get(indoorScale).y),
      () => $$props.t("panel_power"),
      () =>
        $$props.currency
          ? $$props.t("panel_price_unit", { currency: $$props.currency })
          : $$props.t("panel_price"),
    ],
  );
  delegated("keydown", div, keys);
  event("blur", div, () => set(hovered, null));
  delegated("pointermove", div_1, track);
  event("pointerleave", div_1, () => set(hovered, null));
  bind_element_size(div_1, "clientWidth", ($$value) => set(width, $$value));
  append($$anchor, div);
  pop();
}
delegate(["keydown", "pointermove"]);

// custom_components/kompromiss/frontend/src/lib/components/ForecastTable.svelte
var root5 = from_html(`<th scope="col"> </th>`);
var root_14 = from_html(`<td> </td>`);
var root_24 = from_html(
  `<tr><th scope="row"> </th><td> </td><td> </td><td> </td><td> </td><!></tr>`,
);
var root_34 = from_html(
  `<details class="kmp-table"><summary> </summary> <div class="kmp-table-scroll"><table><thead><tr><th scope="col"> </th><th scope="col"> </th><th scope="col"> </th><th scope="col"> </th><th scope="col"> </th><!></tr></thead><tbody></tbody></table></div></details>`,
);
function ForecastTable($$anchor, $$props) {
  push($$props, true);
  const price = user_derived(() =>
    priceSegments(
      $$props.prices,
      Date.parse($$props.plan[0]?.start ?? ""),
      Date.parse($$props.plan.at(-1)?.end ?? ""),
    ),
  );
  const showPrice = user_derived(
    () => $$props.priceEnabled && get(price).length > 0,
  );
  var details = root_34();
  var summary = child(details);
  var text2 = only_child(summary, true);
  var div = sibling(summary, 2);
  var table = child(div);
  var thead = child(table);
  var tr = child(thead);
  var th = child(tr);
  var text_1 = only_child(th, true);
  var th_1 = sibling(th);
  var text_2 = only_child(th_1, true);
  var th_2 = sibling(th_1);
  var text_3 = only_child(th_2, true);
  var th_3 = sibling(th_2);
  var text_4 = only_child(th_3, true);
  var th_4 = sibling(th_3);
  var text_5 = only_child(th_4, true);
  var node = sibling(th_4);
  {
    var consequent = ($$anchor2) => {
      var th_5 = root5();
      var text_6 = only_child(th_5, true);
      template_effect(
        ($0) => set_text(text_6, $0),
        [() => $$props.t("series_price")],
      );
      append($$anchor2, th_5);
    };
    if_block(node, ($$render) => {
      if (get(showPrice)) $$render(consequent);
    });
  }
  reset(tr);
  reset(thead);
  var tbody = sibling(thead);
  each(
    tbody,
    21,
    () => $$props.plan,
    (step) => step.start,
    ($$anchor2, step) => {
      var tr_1 = root_24();
      var th_6 = child(tr_1);
      var text_7 = only_child(th_6, true);
      var td = sibling(th_6);
      var text_8 = only_child(td);
      var td_1 = sibling(td);
      var text_9 = only_child(td_1, true);
      var td_2 = sibling(td_1);
      var text_10 = only_child(td_2, true);
      var td_3 = sibling(td_2);
      var text_11 = only_child(td_3, true);
      var node_1 = sibling(td_3);
      {
        var consequent_1 = ($$anchor3) => {
          var td_4 = root_14();
          var text_12 = only_child(td_4, true);
          template_effect(
            ($0) => set_text(text_12, $0),
            [
              () =>
                formatNumber(
                  segmentAt(get(price), Date.parse(get(step).start))?.value,
                  $$props.locale,
                  2,
                ),
            ],
          );
          append($$anchor3, td_4);
        };
        if_block(node_1, ($$render) => {
          if (get(showPrice)) $$render(consequent_1);
        });
      }
      reset(tr_1);
      template_effect(
        ($0, $1, $2, $3, $4) => {
          set_text(text_7, $0);
          set_text(text_8, `${$1 ?? ""}\xA0\xB0C`);
          set_text(text_9, $2);
          set_text(text_10, $3);
          set_text(text_11, $4);
        },
        [
          () => formatClock(get(step).start, $$props.locale, $$props.hour12),
          () => formatSigned(adjustment(get(step).offset), $$props.locale),
          () => formatTemperature(get(step).simulated_outdoor, $$props.locale),
          () => formatTemperature(get(step).indoor, $$props.locale),
          () => formatPower(get(step).power, $$props.locale),
        ],
      );
      append($$anchor2, tr_1);
    },
  );
  reset(tbody);
  reset(table);
  reset(div);
  reset(details);
  template_effect(
    ($0, $1, $2, $3, $4, $5) => {
      set_text(text2, $0);
      set_text(text_1, $1);
      set_text(text_2, $2);
      set_text(text_3, $3);
      set_text(text_4, $4);
      set_text(text_5, $5);
    },
    [
      () => $$props.t("table_show"),
      () => $$props.t("table_time"),
      () => $$props.t("panel_change"),
      () => $$props.t("series_sent"),
      () => $$props.t("panel_indoor"),
      () => $$props.t("series_power"),
    ],
  );
  append($$anchor, details);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/readiness.ts
function checklist(steps) {
  const current = steps.findIndex((step) => step.status !== "done");
  return steps.map((step, index2) => {
    if (step.status === "done") {
      return { step, phase: "done" };
    }
    if (index2 !== current) {
      return { step, phase: "pending" };
    }
    return { step, phase: step.status === "failed" ? "failed" : "current" };
  });
}
function sensorMessage(step) {
  if (step.status === "failed") {
    return { key: "sensor_missing" };
  }
  switch (step.state) {
    case null: {
      return { key: "sensor_loading" };
    }
    case "unavailable": {
      return { key: "sensor_unavailable" };
    }
    case "unknown": {
      return { key: "sensor_unknown" };
    }
    default: {
      return { key: "sensor_not_numeric", values: { state: step.state } };
    }
  }
}
function explain(step, area) {
  switch (step.step) {
    case "outdoor_sensor":
    case "indoor_sensor": {
      return [sensorMessage(step)];
    }
    case "prices": {
      if (step.status !== "failed") {
        return [{ key: "prices_waiting" }];
      }
      return [
        step.error
          ? { key: "prices_failed", values: { error: step.error } }
          : { key: "prices_empty", values: { area } },
        { key: "retry_on_change" },
      ];
    }
    case "plan": {
      return step.status === "failed"
        ? [
            { key: "plan_failed", values: { error: step.error ?? "" } },
            { key: "plan_failed_hint" },
          ]
        : [{ key: "plan_waiting" }];
    }
  }
}
function priceHours(prices) {
  const first = prices[0];
  const last = prices.at(-1);
  if (!first || !last) {
    return 0;
  }
  const end = Date.parse(last.end ?? last.start);
  return Math.max(0, Math.round((end - Date.parse(first.start)) / 36e5));
}

// custom_components/kompromiss/frontend/src/lib/components/StartupChecklist.svelte
var root6 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"></path></svg>`,
);
var root_15 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M8 3.5v5.5M8 12v.5"></path></svg>`,
);
var root_25 = from_html(`<span class="kmp-value mark"> </span>`);
var root_35 = from_html(`<p class="kmp-step-sensor"> </p>`);
var root_43 = from_html(`<p> </p>`);
var root_53 = from_html(
  `<li><span class="kmp-marker" aria-hidden="true"><!></span> <div class="kmp-step"><p class="kmp-step-label"><span> </span> <span class="sr-only"> </span> <!></p> <!> <!></div></li>`,
);
var root_63 = from_html(
  `<section class="kmp-checklist" aria-labelledby="kmp-checklist-title"><h2 id="kmp-checklist-title"> </h2> <p class="kmp-checklist-intro"> </p> <ol aria-live="polite"></ol></section>`,
);
function StartupChecklist($$anchor, $$props) {
  push($$props, true);
  const items = user_derived(() => checklist($$props.snapshot.readiness));
  const area = user_derived(() =>
    String($$props.snapshot.settings.electricity_price_area ?? ""),
  );
  function label({ step }) {
    switch (step.step) {
      case "outdoor_sensor": {
        return $$props.t("step_outdoor_sensor");
      }
      case "indoor_sensor": {
        return $$props.t("step_indoor_sensor");
      }
      case "prices": {
        return $$props.t("step_prices", { area: get(area) });
      }
      case "plan": {
        return $$props.t("step_plan");
      }
    }
  }
  function reading2({ step }) {
    if (step.step === "outdoor_sensor") {
      return {
        text: formatTemperature($$props.snapshot.now.outdoor, $$props.locale),
        series: "measured",
      };
    }
    if (step.step === "indoor_sensor") {
      return {
        text: formatTemperature($$props.snapshot.now.indoor, $$props.locale),
        series: "indoor",
      };
    }
    return null;
  }
  function details(item) {
    if (item.phase === "done") {
      return item.step.step === "prices"
        ? [
            $$props.t("prices_done", {
              hours: priceHours($$props.snapshot.prices),
            }),
          ]
        : [];
    }
    return item.phase === "pending"
      ? []
      : explain(item.step, get(area)).map(({ key: key2, values }) =>
          $$props.t(key2, values),
        );
  }
  function sensorName({ step }) {
    if (!step.entity_id) {
      return null;
    }
    return step.name && step.name !== step.entity_id
      ? `${step.name}, ${step.entity_id}`
      : step.entity_id;
  }
  var section = root_63();
  var h2 = child(section);
  var text2 = only_child(h2, true);
  var p = sibling(h2, 2);
  var text_1 = only_child(p, true);
  var ol = sibling(p, 2);
  each(
    ol,
    21,
    () => get(items),
    (item) => item.step.step,
    ($$anchor2, item) => {
      const value = user_derived(() =>
        get(item).phase === "done" ? reading2(get(item)) : null,
      );
      const lines = user_derived(() => details(get(item)));
      const sensor = user_derived(() => sensorName(get(item)));
      var li = root_53();
      var span = child(li);
      var node = child(span);
      {
        var consequent = ($$anchor3) => {
          var svg = root6();
          append($$anchor3, svg);
        };
        var consequent_1 = ($$anchor3) => {
          var svg_1 = root_15();
          append($$anchor3, svg_1);
        };
        if_block(node, ($$render) => {
          if (get(item).phase === "done") $$render(consequent);
          else if (get(item).phase === "failed") $$render(consequent_1, 1);
        });
      }
      reset(span);
      var div = sibling(span, 2);
      var p_1 = child(div);
      var span_1 = child(p_1);
      var text_2 = only_child(span_1, true);
      var span_2 = sibling(span_1, 2);
      var text_3 = only_child(span_2, true);
      var node_1 = sibling(span_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var span_3 = root_25();
          var text_4 = only_child(span_3, true);
          template_effect(() => {
            set_attribute2(span_3, "data-series", get(value).series);
            set_text(text_4, get(value).text);
          });
          append($$anchor3, span_3);
        };
        if_block(node_1, ($$render) => {
          if (get(value)) $$render(consequent_2);
        });
      }
      reset(p_1);
      var node_2 = sibling(p_1, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var p_2 = root_35();
          var text_5 = only_child(p_2, true);
          template_effect(() => set_text(text_5, get(sensor)));
          append($$anchor3, p_2);
        };
        if_block(node_2, ($$render) => {
          if (get(sensor) && get(item).phase !== "pending")
            $$render(consequent_3);
        });
      }
      var node_3 = sibling(node_2, 2);
      each(
        node_3,
        17,
        () => get(lines),
        index,
        ($$anchor3, line, index2) => {
          var p_3 = root_43();
          set_class(
            p_3,
            1,
            clsx2(index2 === 0 ? "kmp-step-detail" : "kmp-step-hint"),
          );
          var text_6 = only_child(p_3, true);
          template_effect(() => set_text(text_6, get(line)));
          append($$anchor3, p_3);
        },
      );
      reset(div);
      reset(li);
      template_effect(
        ($0, $1) => {
          set_attribute2(li, "data-phase", get(item).phase);
          set_attribute2(
            li,
            "aria-current",
            get(item).phase === "current" || get(item).phase === "failed"
              ? "step"
              : void 0,
          );
          set_text(text_2, $0);
          set_text(text_3, $1);
        },
        [() => label(get(item)), () => $$props.t(`phase_${get(item).phase}`)],
      );
      append($$anchor2, li);
    },
  );
  reset(ol);
  reset(section);
  template_effect(
    ($0, $1) => {
      set_text(text2, $0);
      set_text(text_1, $1);
    },
    [() => $$props.t("checklist_title"), () => $$props.t("checklist_intro")],
  );
  append($$anchor, section);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/components/ForecastView.svelte
var root7 = from_html(`<span> </span>`);
var root_16 = from_html(
  `<section class="kmp-hero" aria-live="polite"><p><!></p> <p><!></p></section> <dl class="kmp-facts"><div><dt> </dt> <dd> </dd></div> <div><dt> </dt> <dd> </dd></div> <p class="kmp-solved"><!></p></dl> <!> <!>`,
  1,
);
var root_26 = from_html(`<!> <div class="kmp-footnote"><!></div>`, 1);
function ForecastView($$anchor, $$props) {
  push($$props, true);
  const sentence = ($$anchor2, items = noop) => {
    var fragment = comment();
    var node = first_child(fragment);
    each(node, 17, items, index, ($$anchor3, part) => {
      var fragment_1 = comment();
      var node_1 = first_child(fragment_1);
      {
        var consequent = ($$anchor4) => {
          var span = root7();
          let classes;
          var text2 = only_child(span, true);
          template_effect(() => {
            classes = set_class(span, 1, "kmp-value", null, classes, {
              mark: get(values)[get(part)].mark !== "",
            });
            set_attribute2(span, "data-series", get(values)[get(part)].mark);
            set_text(text2, get(values)[get(part)].text);
          });
          append($$anchor4, span);
        };
        var alternate = ($$anchor4) => {
          var text_1 = text();
          template_effect(() => set_text(text_1, get(part)));
          append($$anchor4, text_1);
        };
        if_block(node_1, ($$render) => {
          if (get(values)[get(part)]) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      append($$anchor3, fragment_1);
    });
    append($$anchor2, fragment);
  };
  const THRESHOLD = 0.2;
  const now = user_derived(() => $$props.snapshot.now);
  const target = user_derived(() =>
    Number($$props.snapshot.settings.target_temperature),
  );
  const minimum = user_derived(() =>
    Number($$props.snapshot.settings.minimum_indoor_temperature),
  );
  const hasPlan = user_derived(
    () =>
      $$props.snapshot.plan.length > 0 && get(now).simulated_outdoor !== null,
  );
  const heroKey = user_derived(() => {
    const offset = get(now).offset ?? 0;
    if (offset < -THRESHOLD) {
      return "hero_colder";
    }
    return offset > THRESHOLD ? "hero_warmer" : "hero_same";
  });
  function parts(template) {
    return template.split(/(\{\w+\})/).filter((part) => part !== "");
  }
  const sentMark = user_derived(() => {
    if (get(heroKey) === "hero_colder") {
      return "more";
    }
    return get(heroKey) === "hero_warmer" ? "less" : "";
  });
  const heroParts = user_derived(() => parts($$props.t(get(heroKey))));
  const indoorParts = user_derived(() => parts($$props.t("hero_indoor")));
  const values = user_derived(() => ({
    "{sent}": {
      text: formatTemperature(get(now).simulated_outdoor, $$props.locale),
      mark: get(sentMark),
    },
    "{actual}": {
      text: formatTemperature(get(now).outdoor, $$props.locale),
      mark: "measured",
    },
    "{indoor}": {
      text: formatTemperature(get(now).indoor, $$props.locale),
      mark: "indoor",
    },
    "{target}": {
      text: formatTemperature(get(target), $$props.locale),
      mark: "",
    },
  }));
  var fragment_3 = root_26();
  var node_2 = first_child(fragment_3);
  {
    var consequent_2 = ($$anchor2) => {
      var fragment_4 = root_16();
      var section = first_child(fragment_4);
      var p = child(section);
      var node_3 = child(p);
      sentence(node_3, () => get(heroParts));
      reset(p);
      var p_1 = sibling(p, 2);
      var node_4 = child(p_1);
      sentence(node_4, () => get(indoorParts));
      reset(p_1);
      reset(section);
      var dl = sibling(section, 2);
      var div = child(dl);
      var dt = child(div);
      var text_2 = only_child(dt, true);
      var dd = sibling(dt, 2);
      var text_3 = only_child(dd);
      reset(div);
      var div_1 = sibling(div, 2);
      var dt_1 = child(div_1);
      var text_4 = only_child(dt_1, true);
      var dd_1 = sibling(dt_1, 2);
      var text_5 = only_child(dd_1, true);
      reset(div_1);
      var p_2 = sibling(div_1, 2);
      var node_5 = child(p_2);
      {
        var consequent_1 = ($$anchor3) => {
          var text_6 = text();
          template_effect(
            ($0) => set_text(text_6, $0),
            [
              () =>
                $$props.t("fact_solved", {
                  time: formatClock(
                    $$props.snapshot.solved_at * 1e3,
                    $$props.locale,
                    $$props.hour12,
                  ),
                  ms: formatNumber(
                    $$props.snapshot.computation_ms,
                    $$props.locale,
                    0,
                  ),
                }),
            ],
          );
          append($$anchor3, text_6);
        };
        var alternate_1 = ($$anchor3) => {
          var text_7 = text();
          template_effect(
            ($0) => set_text(text_7, $0),
            [() => $$props.t("fact_not_solved")],
          );
          append($$anchor3, text_7);
        };
        if_block(node_5, ($$render) => {
          if ($$props.snapshot.solved_at) $$render(consequent_1);
          else $$render(alternate_1, -1);
        });
      }
      reset(p_2);
      reset(dl);
      var node_6 = sibling(dl, 2);
      ForecastChart(node_6, {
        get plan() {
          return $$props.snapshot.plan;
        },
        get prices() {
          return $$props.snapshot.prices;
        },
        get priceEnabled() {
          return $$props.snapshot.price.enabled;
        },
        get currency() {
          return $$props.snapshot.price.currency;
        },
        get target() {
          return get(target);
        },
        get minimum() {
          return get(minimum);
        },
        get t() {
          return $$props.t;
        },
        get locale() {
          return $$props.locale;
        },
        get hour12() {
          return $$props.hour12;
        },
      });
      var node_7 = sibling(node_6, 2);
      ForecastTable(node_7, {
        get plan() {
          return $$props.snapshot.plan;
        },
        get prices() {
          return $$props.snapshot.prices;
        },
        get priceEnabled() {
          return $$props.snapshot.price.enabled;
        },
        get t() {
          return $$props.t;
        },
        get locale() {
          return $$props.locale;
        },
        get hour12() {
          return $$props.hour12;
        },
      });
      template_effect(
        ($0, $1, $2, $3) => {
          set_text(text_2, $0);
          set_text(text_3, `${$1 ?? ""}\xA0\xB0C`);
          set_text(text_4, $2);
          set_text(text_5, $3);
        },
        [
          () => $$props.t("fact_change"),
          () => formatSigned(adjustment(get(now).offset), $$props.locale),
          () => $$props.t("fact_power"),
          () => formatPower(get(now).power, $$props.locale),
        ],
      );
      append($$anchor2, fragment_4);
    };
    var alternate_2 = ($$anchor2) => {
      StartupChecklist($$anchor2, {
        get snapshot() {
          return $$props.snapshot;
        },
        get t() {
          return $$props.t;
        },
        get locale() {
          return $$props.locale;
        },
      });
    };
    if_block(node_2, ($$render) => {
      if (get(hasPlan)) $$render(consequent_2);
      else $$render(alternate_2, -1);
    });
  }
  var div_2 = sibling(node_2, 2);
  var node_8 = child(div_2);
  {
    let $0 = user_derived(() => $$props.t("simulation_note"));
    Banner2(node_8, {
      variant: "secondary",
      size: "sm",
      get text() {
        return get($0);
      },
    });
  }
  reset(div_2);
  append($$anchor, fragment_3);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/i18n/en.json
var en_default = {
  title: "Kompromiss",
  view_forecast: "Forecast",
  view_settings: "Settings",
  entry: "Heat pump",
  loading: "Loading",
  connection_lost: "Lost the connection to Home Assistant. Reconnecting.",
  load_failed: "Could not load Kompromiss: {error}",
  no_entries:
    "Kompromiss is not set up yet. Add it under Settings, Devices & services.",
  hero_colder:
    "Telling the heat pump it is {sent} outside. It is really {actual}, so it heats more.",
  hero_warmer:
    "Telling the heat pump it is {sent} outside. It is really {actual}, so it holds back.",
  hero_same:
    "Passing the real outdoor temperature, {actual}, to the heat pump.",
  hero_indoor: "Indoors it is {indoor}. The target is {target}.",
  setup_title: "Choose your temperature sensors",
  setup_intro:
    "Kompromiss plans from two readings, one outside and one indoors. Each sensor shows its current value to help you find the right one.",
  setup_outdoor_question: "Which sensor measures the temperature outside?",
  setup_outdoor_help:
    "Pick one in the shade, away from walls that warm up in the sun. Your heat pump's own outdoor sensor is a good choice if Home Assistant can read it.",
  setup_indoor_question: "Which sensor measures the temperature indoors?",
  setup_indoor_help:
    "Pick one in a room you spend time in, away from radiators and direct sun. Kompromiss keeps this room close to your target temperature.",
  setup_search: "Search by name, room or ID",
  setup_no_match: "No sensor matches the search.",
  setup_no_sensors:
    "Home Assistant has no sensors that report a temperature. Add one, then come back here.",
  setup_load_failed: "Could not load the sensors: {error}",
  setup_start: "Start planning",
  setup_change: "Change",
  setup_error_same_sensor: "Choose two different sensors.",
  setup_error_not_a_sensor:
    "That sensor no longer reports a temperature. Choose another one.",
  checklist_title: "Waiting for the first plan",
  checklist_intro:
    "Kompromiss makes a plan as soon as everything below is ready.",
  step_outdoor_sensor: "Outdoor temperature",
  step_indoor_sensor: "Indoor temperature",
  step_prices: "Electricity prices for {area}",
  step_plan: "First plan",
  phase_done: "Done",
  phase_current: "In progress",
  phase_failed: "Failed",
  phase_pending: "Not started",
  sensor_loading: "Waiting for the sensor to load.",
  sensor_unavailable: "The sensor is unavailable.",
  sensor_unknown: "The sensor has no reading yet.",
  sensor_not_numeric:
    'The sensor reports "{state}", which is not a temperature.',
  sensor_missing: "Home Assistant has no entity with this ID.",
  prices_waiting: "Fetching prices from Nord Pool.",
  prices_failed: "Could not fetch prices: {error}",
  prices_empty: "Nord Pool sent no prices for {area}.",
  prices_done: "{hours} hours ahead",
  retry_on_change:
    "Kompromiss tries again the next time a temperature changes.",
  plan_waiting: "Calculating the plan.",
  plan_failed: "The planner stopped with an error: {error}",
  plan_failed_hint:
    "Check the settings, or the Home Assistant log for details.",
  simulation_note:
    "Use Kompromiss for simulation only for now. Do not let it control a real heat pump.",
  fact_power: "Heat output",
  fact_change: "Heating adjustment",
  fact_solved: "Planned at {time} in {ms} ms",
  fact_not_solved: "Not planned yet",
  chart_label: "Plan for the next {hours} hours",
  chart_hint: "Hover or use the arrow keys to read values.",
  panel_indoor: "Indoor temperature",
  panel_change: "Heating adjustment",
  panel_outdoor: "Outdoor temperature",
  panel_power: "Heat output",
  panel_price: "Electricity price",
  panel_price_unit: "Electricity price, {currency}",
  series_planned: "Planned",
  series_target: "Target",
  series_minimum: "Lowest allowed",
  series_sent: "Sent to heat pump",
  series_more: "Heats more",
  series_less: "Holds back",
  series_none: "No change",
  series_power: "Heat output",
  series_price: "Price",
  now: "Now",
  price_off:
    "Price planning is off. Turn it on in Settings to heat when electricity is cheap.",
  price_missing:
    "No prices yet. Kompromiss fetches Nord Pool prices once an hour.",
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
  error_minimum_above_target:
    "The lowest allowed temperature must be at or below the target.",
  error_lowest_above_highest:
    "The coldest temperature to send must be below the warmest.",
  error_required_for_price: "Required when price planning is on.",
  group_comfort: "Comfort",
  group_comfort_help: "How warm the house should be.",
  group_price: "Electricity price",
  group_price_help:
    "Uses Nord Pool prices from the official Nord Pool integration.",
  group_heat_pump: "Heat pump",
  group_heat_pump_help: "Copy these from your heat pump's own settings.",
  group_building: "House model",
  group_building_help:
    "How the house stores and loses heat. The defaults are a starting point for a typical house.",
  group_optimizer: "Planner",
  group_optimizer_help:
    "How far ahead to plan, and how to trade comfort against cost.",
  target_temperature: "Target",
  target_temperature_help: "The indoor temperature to aim for.",
  minimum_indoor_temperature: "Lowest allowed",
  minimum_indoor_temperature_help:
    "The plan can let the house cool to this temperature when heat is expensive, but no further.",
  electricity_price_enabled: "Plan around electricity prices",
  electricity_price_enabled_help:
    "Heat more when electricity is cheap and less when it is expensive.",
  electricity_price_area: "Price area",
  electricity_price_area_help:
    "Nord Pool area code, for example SE3, FI or DK1.",
  electricity_price_currency: "Currency",
  electricity_price_currency_help:
    "EUR, DKK, NOK, PLN or SEK. Prices in another currency are larger or smaller numbers, so retune the energy cost weight after changing it.",
  heater_thermal_power: "Maximum heat output",
  heater_thermal_power_help: "The most heat the heat pump can deliver.",
  lowest_simulated_temperature: "Coldest temperature to send",
  lowest_simulated_temperature_help:
    "The temperature sent to the heat pump never goes below this.",
  highest_simulated_temperature: "Warmest temperature to send",
  highest_simulated_temperature_help:
    "Keep this below the heat pump's summer mode limit so the circulation pump keeps running.",
  thermal_resistance: "House to outdoors",
  thermal_resistance_help:
    "Thermal resistance of the walls and roof. Higher means the house loses heat more slowly.",
  thermal_capacitance: "Thermal mass of the house",
  thermal_capacitance_help: "Energy needed to warm the house by one degree.",
  prediction_horizon: "Steps to plan ahead",
  prediction_horizon_help:
    "64 steps of 15 minutes plan 16 hours ahead. More steps take longer to solve.",
  time_step: "Step length",
  time_step_help: "Length of each step in the plan.",
  outdoor_ramp_limit: "Largest change per step",
  outdoor_ramp_limit_help:
    "How far the temperature sent to the heat pump may move from one step to the next.",
  temperature_deviation_penalty: "Weight: target",
  temperature_deviation_penalty_help:
    "Higher keeps the indoor temperature closer to the target.",
  comfort_band_violation_penalty: "Weight: lowest allowed",
  comfort_band_violation_penalty_help:
    "Keep this far above the target weight so the house never gets too cold.",
  energy_cost_penalty: "Weight: energy cost",
  energy_cost_penalty_help:
    "Higher saves more money and lets the temperature drift further from the target.",
  simulated_outdoor_move_penalty: "Weight: steady output",
  simulated_outdoor_move_penalty_help:
    "Higher gives fewer and smaller changes to the temperature sent to the heat pump.",
};

// custom_components/kompromiss/frontend/src/lib/i18n/sv.json
var sv_default = {
  title: "Kompromiss",
  view_forecast: "Prognos",
  view_settings: "Inst\xE4llningar",
  entry: "V\xE4rmepump",
  loading: "Laddar",
  connection_lost: "Tappade anslutningen till Home Assistant. Ansluter igen.",
  load_failed: "Kunde inte ladda Kompromiss: {error}",
  no_entries:
    "Kompromiss \xE4r inte konfigurerat \xE4n. L\xE4gg till det under Inst\xE4llningar, Enheter och tj\xE4nster.",
  hero_colder:
    "V\xE4rmepumpen f\xE5r h\xF6ra att det \xE4r {sent} ute. Egentligen \xE4r det {actual}, s\xE5 den v\xE4rmer mer.",
  hero_warmer:
    "V\xE4rmepumpen f\xE5r h\xF6ra att det \xE4r {sent} ute. Egentligen \xE4r det {actual}, s\xE5 den h\xE5ller igen.",
  hero_same: "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen, {actual}.",
  hero_indoor: "Inne \xE4r det {indoor}. M\xE5let \xE4r {target}.",
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_intro:
    "Kompromiss planerar utifr\xE5n tv\xE5 v\xE4rden, ett ute och ett inne. Varje givare visar sitt aktuella v\xE4rde s\xE5 att du hittar r\xE4tt.",
  setup_outdoor_question: "Vilken givare m\xE4ter temperaturen ute?",
  setup_outdoor_help:
    "V\xE4lj en som sitter i skugga, en bit fr\xE5n v\xE4ggar som v\xE4rms av solen. V\xE4rmepumpens egen utegivare \xE4r ett bra val om Home Assistant kan l\xE4sa den.",
  setup_indoor_question: "Vilken givare m\xE4ter temperaturen inne?",
  setup_indoor_help:
    "V\xE4lj en i ett rum d\xE4r du brukar vara, en bit fr\xE5n element och direkt solljus. Kompromiss h\xE5ller det h\xE4r rummet n\xE4ra din m\xE5ltemperatur.",
  setup_search: "S\xF6k p\xE5 namn, rum eller ID",
  setup_no_match: "Ingen givare matchar s\xF6kningen.",
  setup_no_sensors:
    "Home Assistant har inga givare som rapporterar en temperatur. L\xE4gg till en och kom sedan tillbaka hit.",
  setup_load_failed: "Kunde inte l\xE4sa in givarna: {error}",
  setup_start: "B\xF6rja planera",
  setup_change: "\xC4ndra",
  setup_error_same_sensor: "V\xE4lj tv\xE5 olika givare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur. V\xE4lj en annan.",
  checklist_title: "V\xE4ntar p\xE5 den f\xF6rsta planen",
  checklist_intro:
    "Kompromiss g\xF6r en plan s\xE5 snart allt nedan \xE4r klart.",
  step_outdoor_sensor: "Utetemperatur",
  step_indoor_sensor: "Innetemperatur",
  step_prices: "Elpriser f\xF6r {area}",
  step_plan: "F\xF6rsta planen",
  phase_done: "Klart",
  phase_current: "P\xE5g\xE5r",
  phase_failed: "Misslyckades",
  phase_pending: "Inte p\xE5b\xF6rjat",
  sensor_loading: "V\xE4ntar p\xE5 att givaren ska laddas.",
  sensor_unavailable: "Givaren \xE4r inte tillg\xE4nglig.",
  sensor_unknown: "Givaren har inget v\xE4rde \xE4n.",
  sensor_not_numeric:
    'Givaren rapporterar "{state}", vilket inte \xE4r en temperatur.',
  sensor_missing: "Home Assistant har ingen entitet med detta ID.",
  prices_waiting: "H\xE4mtar priser fr\xE5n Nord Pool.",
  prices_failed: "Kunde inte h\xE4mta priser: {error}",
  prices_empty: "Nord Pool skickade inga priser f\xF6r {area}.",
  prices_done: "{hours} timmar fram\xE5t",
  retry_on_change:
    "Kompromiss f\xF6rs\xF6ker igen n\xE4sta g\xE5ng en temperatur \xE4ndras.",
  plan_waiting: "R\xE4knar fram planen.",
  plan_failed: "Planeraren stoppade med ett fel: {error}",
  plan_failed_hint:
    "Kontrollera inst\xE4llningarna, eller l\xE4s Home Assistants logg f\xF6r detaljer.",
  simulation_note:
    "Anv\xE4nd Kompromiss bara f\xF6r simulering \xE4n s\xE5 l\xE4nge. L\xE5t den inte styra en riktig v\xE4rmepump.",
  fact_power: "V\xE4rmeeffekt",
  fact_change: "V\xE4rmejustering",
  fact_solved: "Planerat {time} p\xE5 {ms} ms",
  fact_not_solved: "Inte planerat \xE4n",
  chart_label: "Plan f\xF6r de kommande {hours} timmarna",
  chart_hint:
    "H\xE5ll muspekaren \xF6ver eller anv\xE4nd piltangenterna f\xF6r att l\xE4sa v\xE4rden.",
  panel_indoor: "Innetemperatur",
  panel_change: "V\xE4rmejustering",
  panel_outdoor: "Utetemperatur",
  panel_power: "V\xE4rmeeffekt",
  panel_price: "Elpris",
  panel_price_unit: "Elpris, {currency}",
  series_planned: "Planerad",
  series_target: "M\xE5l",
  series_minimum: "L\xE4gsta till\xE5tna",
  series_sent: "Skickas till v\xE4rmepumpen",
  series_more: "V\xE4rmer mer",
  series_less: "H\xE5ller igen",
  series_none: "Ingen \xE4ndring",
  series_power: "V\xE4rmeeffekt",
  series_price: "Pris",
  now: "Nu",
  price_off:
    "Planering efter elpris \xE4r avst\xE4ngd. Sl\xE5 p\xE5 den under Inst\xE4llningar f\xF6r att v\xE4rma n\xE4r elen \xE4r billig.",
  price_missing:
    "Inga priser \xE4n. Kompromiss h\xE4mtar priser fr\xE5n Nord Pool en g\xE5ng i timmen.",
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
  error_minimum_above_target:
    "L\xE4gsta till\xE5tna temperatur f\xE5r inte vara h\xF6gre \xE4n m\xE5let.",
  error_lowest_above_highest:
    "Kallaste temperaturen att skicka m\xE5ste vara l\xE4gre \xE4n den varmaste.",
  error_required_for_price:
    "Kr\xE4vs n\xE4r planering efter elpris \xE4r p\xE5.",
  group_comfort: "Komfort",
  group_comfort_help: "Hur varmt huset ska vara.",
  group_price: "Elpris",
  group_price_help:
    "Anv\xE4nder priser fr\xE5n den officiella Nord Pool-integrationen.",
  group_heat_pump: "V\xE4rmepump",
  group_heat_pump_help:
    "H\xE4mta v\xE4rdena fr\xE5n v\xE4rmepumpens egna inst\xE4llningar.",
  group_building: "Husmodell",
  group_building_help:
    "Hur huset lagrar och f\xF6rlorar v\xE4rme. Standardv\xE4rdena passar ett typiskt hus som utg\xE5ngspunkt.",
  group_optimizer: "Planerare",
  group_optimizer_help:
    "Hur l\xE5ngt fram planen str\xE4cker sig och hur komfort v\xE4gs mot kostnad.",
  target_temperature: "M\xE5l",
  target_temperature_help: "Innetemperaturen som planen siktar p\xE5.",
  minimum_indoor_temperature: "L\xE4gsta till\xE5tna",
  minimum_indoor_temperature_help:
    "Planen kan l\xE5ta huset svalna till den h\xE4r temperaturen n\xE4r v\xE4rmen \xE4r dyr, men inte mer.",
  electricity_price_enabled: "Planera efter elpris",
  electricity_price_enabled_help:
    "V\xE4rm mer n\xE4r elen \xE4r billig och mindre n\xE4r den \xE4r dyr.",
  electricity_price_area: "Elomr\xE5de",
  electricity_price_area_help:
    "Nord Pools omr\xE5deskod, till exempel SE3, FI eller DK1.",
  electricity_price_currency: "Valuta",
  electricity_price_currency_help:
    "EUR, DKK, NOK, PLN eller SEK. Priser i en annan valuta blir st\xF6rre eller mindre tal, s\xE5 justera vikten f\xF6r energikostnad efter bytet.",
  heater_thermal_power: "St\xF6rsta v\xE4rmeeffekt",
  heater_thermal_power_help:
    "Den st\xF6rsta v\xE4rmeeffekt v\xE4rmepumpen kan leverera.",
  lowest_simulated_temperature: "Kallaste temperatur att skicka",
  lowest_simulated_temperature_help:
    "Temperaturen som skickas till v\xE4rmepumpen blir aldrig l\xE4gre \xE4n s\xE5 h\xE4r.",
  highest_simulated_temperature: "Varmaste temperatur att skicka",
  highest_simulated_temperature_help:
    "H\xE5ll den under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge s\xE5 att cirkulationspumpen forts\xE4tter g\xE5.",
  thermal_resistance: "Hus till ute",
  thermal_resistance_help:
    "V\xE4rmemotst\xE5ndet i v\xE4ggar och tak. H\xF6gre betyder att huset tappar v\xE4rme l\xE5ngsammare.",
  thermal_capacitance: "Husets v\xE4rmetr\xF6ghet",
  thermal_capacitance_help:
    "Energin som kr\xE4vs f\xF6r att v\xE4rma huset en grad.",
  prediction_horizon: "Steg att planera fram\xE5t",
  prediction_horizon_help:
    "64 steg p\xE5 15 minuter planerar 16 timmar fram\xE5t. Fler steg tar l\xE4ngre tid att l\xF6sa.",
  time_step: "Stegl\xE4ngd",
  time_step_help: "L\xE4ngden p\xE5 varje steg i planen.",
  outdoor_ramp_limit: "St\xF6rsta \xE4ndring per steg",
  outdoor_ramp_limit_help:
    "Hur mycket temperaturen som skickas till v\xE4rmepumpen f\xE5r \xE4ndras fr\xE5n ett steg till n\xE4sta.",
  temperature_deviation_penalty: "Vikt: m\xE5l",
  temperature_deviation_penalty_help:
    "H\xF6gre h\xE5ller innetemperaturen n\xE4rmare m\xE5let.",
  comfort_band_violation_penalty: "Vikt: l\xE4gsta till\xE5tna",
  comfort_band_violation_penalty_help:
    "H\xE5ll den l\xE5ngt \xF6ver vikten f\xF6r m\xE5let s\xE5 att huset aldrig blir f\xF6r kallt.",
  energy_cost_penalty: "Vikt: energikostnad",
  energy_cost_penalty_help:
    "H\xF6gre sparar mer pengar och l\xE5ter temperaturen glida l\xE4ngre fr\xE5n m\xE5let.",
  simulated_outdoor_move_penalty: "Vikt: j\xE4mn styrning",
  simulated_outdoor_move_penalty_help:
    "H\xF6gre ger f\xE4rre och mindre \xE4ndringar av temperaturen som skickas till v\xE4rmepumpen.",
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
      (match, name) =>
        values && name in values ? String(values[name]) : match,
    );
}
function isMessageKey(key2) {
  return key2 in en_default;
}

// custom_components/kompromiss/frontend/src/lib/components/SettingField.svelte
var root8 = from_html(
  `<div><label class="kmp-toggle"><input class="switch" type="checkbox"/> <span> <small class="hint"> </small></span></label></div>`,
);
var root_17 = from_html(`<span> </span>`);
var root_27 = from_html(`<small class="error"> </small>`);
var root_36 = from_html(
  `<div><label> </label> <div class="kmp-input"><input type="text" autocomplete="off" spellcheck="false"/> <!></div> <!> <small class="hint"> <!></small></div>`,
);
function SettingField($$anchor, $$props) {
  push($$props, true);
  const id = user_derived(() => `kmp-${$$props.definition.key}`);
  const label = user_derived(() =>
    isMessageKey($$props.definition.key)
      ? $$props.t($$props.definition.key)
      : $$props.definition.key,
  );
  const help = user_derived(() => {
    const key2 = `${$$props.definition.key}_help`;
    return isMessageKey(key2) ? $$props.t(key2) : "";
  });
  const fallback2 = user_derived(() => {
    if (
      $$props.definition.kind === "boolean" ||
      $$props.definition.kind === "text"
    ) {
      return "";
    }
    const digits =
      String($$props.definition.default).split(".", 2)[1]?.length ?? 0;
    return $$props.t("default_value", {
      value: `${formatNumber(Number($$props.definition.default), $$props.locale, Math.min(digits, 4))}${$$props.definition.unit ? `\xA0${$$props.definition.unit}` : ""}`,
    });
  });
  var fragment = comment();
  var node = first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var div = root8();
      let classes;
      var label_1 = child(div);
      var input = child(label_1);
      remove_input_defaults(input);
      var span = sibling(input, 2);
      var text2 = child(span);
      var small = sibling(text2);
      var text_1 = only_child(small, true);
      reset(span);
      reset(label_1);
      reset(div);
      template_effect(() => {
        classes = set_class(div, 1, "kmp-field wide", null, classes, {
          changed: $$props.changed,
        });
        set_checked(input, $$props.value === true);
        set_attribute2(input, "aria-describedby", `${get(id) ?? ""}-help`);
        set_text(text2, `${get(label) ?? ""} `);
        set_attribute2(small, "id", `${get(id) ?? ""}-help`);
        set_text(text_1, get(help));
      });
      delegated("change", input, (event2) =>
        $$props.onchange(event2.currentTarget.checked),
      );
      append($$anchor2, div);
    };
    var alternate = ($$anchor2) => {
      var div_1 = root_36();
      let classes_1;
      var label_2 = child(div_1);
      var text_2 = only_child(label_2, true);
      var div_2 = sibling(label_2, 2);
      var input_1 = child(div_2);
      remove_input_defaults(input_1);
      var node_1 = sibling(input_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var span_1 = root_17();
          var text_3 = only_child(span_1, true);
          template_effect(() => set_text(text_3, $$props.definition.unit));
          append($$anchor3, span_1);
        };
        if_block(node_1, ($$render) => {
          if ($$props.definition.unit) $$render(consequent_1);
        });
      }
      reset(div_2);
      var node_2 = sibling(div_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var small_1 = root_27();
          var text_4 = only_child(small_1, true);
          template_effect(() => {
            set_attribute2(small_1, "id", `${get(id) ?? ""}-error`);
            set_text(text_4, $$props.error);
          });
          append($$anchor3, small_1);
        };
        if_block(node_2, ($$render) => {
          if ($$props.error !== null) $$render(consequent_2);
        });
      }
      var small_2 = sibling(node_2, 2);
      var text_5 = child(small_2);
      var node_3 = sibling(text_5);
      {
        var consequent_3 = ($$anchor3) => {
          var text_6 = text();
          template_effect(() => set_text(text_6, `${get(fallback2) ?? ""}.`));
          append($$anchor3, text_6);
        };
        if_block(node_3, ($$render) => {
          if (get(fallback2)) $$render(consequent_3);
        });
      }
      reset(small_2);
      reset(div_1);
      template_effect(
        ($0) => {
          classes_1 = set_class(div_1, 1, "kmp-field", null, classes_1, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          });
          set_attribute2(label_2, "for", get(id));
          set_text(text_2, get(label));
          set_attribute2(input_1, "id", get(id));
          set_attribute2(
            input_1,
            "inputmode",
            $$props.definition.kind === "text" ? "text" : "decimal",
          );
          set_value(input_1, $0);
          set_attribute2(
            input_1,
            "aria-invalid",
            $$props.error === null ? void 0 : "true",
          );
          set_attribute2(
            input_1,
            "aria-describedby",
            `${get(id) ?? ""}-help${$$props.error === null ? "" : ` ${get(id)}-error`}`,
          );
          set_attribute2(small_2, "id", `${get(id) ?? ""}-help`);
          set_text(text_5, `${get(help) ?? ""} `);
        },
        [() => String($$props.value)],
      );
      delegated("input", input_1, (event2) =>
        $$props.onchange(event2.currentTarget.value),
      );
      append($$anchor2, div_1);
    };
    if_block(node, ($$render) => {
      if ($$props.definition.kind === "boolean") $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  append($$anchor, fragment);
  pop();
}
delegate(["change", "input"]);

// custom_components/kompromiss/frontend/src/lib/settings.ts
var GROUPS = ["comfort", "price", "heat_pump", "building", "optimizer"];
function toDraft(settings, definitions) {
  const draft = {};
  for (const definition of definitions) {
    const value = settings[definition.key] ?? definition.default;
    draft[definition.key] =
      definition.kind === "boolean" ? value === true : String(value);
  }
  return draft;
}
function parseField(definition, raw) {
  if (definition.kind === "boolean") {
    return { ok: true, value: raw === true };
  }
  const text2 = String(raw).trim();
  if (definition.kind === "text") {
    return { ok: true, value: text2 };
  }
  if (text2 === "") {
    return { ok: false, error: "required" };
  }
  const value = Number(text2.replace(",", ".").replace("\u2212", "-"));
  if (!Number.isFinite(value)) {
    return { ok: false, error: "not_a_number" };
  }
  if (definition.kind === "integer" && !Number.isSafeInteger(value)) {
    return { ok: false, error: "whole_number" };
  }
  if (definition.minimum !== null && value < definition.minimum) {
    return { ok: false, error: "too_low" };
  }
  return definition.maximum !== null && value > definition.maximum
    ? { ok: false, error: "too_high" }
    : { ok: true, value };
}
function reviewDraft(draft, saved, definitions) {
  const changes = {};
  const errors = {};
  for (const definition of definitions) {
    const raw = draft[definition.key];
    if (raw === void 0) {
      continue;
    }
    const parsed = parseField(definition, raw);
    if (!parsed.ok) {
      errors[definition.key] = parsed.error;
      continue;
    }
    if (parsed.value !== (saved[definition.key] ?? definition.default)) {
      changes[definition.key] = parsed.value;
    }
  }
  const resolved = { ...saved, ...changes };
  for (const [key2, error] of Object.entries(crossFieldErrors(resolved))) {
    errors[key2] ??= error;
  }
  return { changes, errors };
}
function crossFieldErrors(values) {
  const errors = {};
  if (
    Number(values.minimum_indoor_temperature) >
    Number(values.target_temperature)
  ) {
    errors.minimum_indoor_temperature = "minimum_above_target";
  }
  if (
    Number(values.lowest_simulated_temperature) >=
    Number(values.highest_simulated_temperature)
  ) {
    errors.lowest_simulated_temperature = "lowest_above_highest";
  }
  if (values.electricity_price_enabled === true) {
    for (const key2 of [
      "electricity_price_area",
      "electricity_price_currency",
    ]) {
      if (String(values[key2] ?? "").trim() === "") {
        errors[key2] = "required_for_price";
      }
    }
  }
  return errors;
}
function inGroup(definitions, group) {
  return definitions.filter((definition) => definition.group === group);
}

// custom_components/kompromiss/frontend/src/lib/components/SettingsView.svelte
var root9 = from_html(`<li><button type="button"> </button></li>`);
var root_18 = from_html(
  `<section class="kmp-group"><header><h2> </h2> <p> </p></header> <div class="kmp-fields"></div></section>`,
);
var root_28 = from_html(`<p> </p> <!> <!>`, 1);
var root_37 = from_html(`<p> </p>`);
var root_44 = from_html(`<p class="error"> </p>`);
var root_54 = from_html(`<div class="kmp-savebar" role="status"><!> <!></div>`);
var root_64 = from_html(
  `<div class="kmp-settings"><ul class="kmp-toc"></ul> <form novalidate=""><!> <!></form></div>`,
);
function SettingsView($$anchor, $$props) {
  push($$props, true);
  let draft = state(proxy({}));
  let saving = state(false);
  let savedNotice = state(false);
  let saveError = state(null);
  let serverErrors = state(proxy({}));
  let baseline = state(proxy({}));
  let form = state(void 0);
  const definitions = user_derived(() => $$props.snapshot.definitions);
  const review = user_derived(() =>
    reviewDraft(get(draft), $$props.snapshot.settings, get(definitions)),
  );
  const changeCount = user_derived(
    () => Object.keys(get(review).changes).length,
  );
  const dirty = user_derived(
    () => get(changeCount) > 0 || Object.keys(get(review).errors).length > 0,
  );
  user_pre_effect(() => {
    const incoming = $$props.snapshot.settings;
    const fresh = toDraft(incoming, get(definitions));
    untrack(() => {
      const previous = toDraft(get(baseline), get(definitions));
      const next2 = { ...fresh };
      for (const [key2, value] of Object.entries(get(draft))) {
        if (key2 in previous && value !== previous[key2]) {
          next2[key2] = value;
        }
      }
      set(draft, next2, true);
      set(baseline, incoming, true);
    });
  });
  function update2(key2, value) {
    set(draft, { ...get(draft), [key2]: value }, true);
    set(savedNotice, false);
    set(saveError, null);
    if (!(key2 in get(serverErrors))) {
      return;
    }
    const { [key2]: _removed, ...rest } = get(serverErrors);
    set(serverErrors, rest, true);
  }
  function message(definition, error) {
    const values = {
      minimum: formatNumber(
        definition.minimum,
        $$props.locale,
        decimals(definition.minimum),
      ),
      maximum: formatNumber(
        definition.maximum,
        $$props.locale,
        decimals(definition.maximum),
      ),
    };
    return $$props.t(`error_${error}`, values);
  }
  function decimals(value) {
    return Math.min(String(value ?? "").split(".", 2)[1]?.length ?? 0, 4);
  }
  function fieldError(definition) {
    const local = get(review).errors[definition.key];
    return local
      ? message(definition, local)
      : (get(serverErrors)[definition.key] ?? null);
  }
  function changed(definition) {
    return (
      definition.key in get(review).changes ||
      definition.key in get(review).errors
    );
  }
  function discard() {
    set(draft, toDraft($$props.snapshot.settings, get(definitions)), true);
    set(serverErrors, {}, true);
    set(saveError, null);
  }
  async function save2() {
    if (Object.keys(get(review).errors).length > 0 || get(changeCount) === 0) {
      return;
    }
    set(saving, true);
    set(saveError, null);
    try {
      const result = await $$props.session.save(get(review).changes);
      if (result.saved) {
        set(draft, toDraft(result.settings, get(definitions)), true);
        set(baseline, result.settings, true);
        set(savedNotice, true);
        return;
      }
      const key2 = `error_${result.error}`;
      const text2 = isMessageKey(key2) ? $$props.t(key2) : result.error;
      if (result.field) {
        set(
          serverErrors,
          { ...get(serverErrors), [result.field]: text2 },
          true,
        );
        get(form)?.querySelector(`#kmp-${result.field}`)?.focus();
      } else {
        set(saveError, $$props.t("save_failed", { error: text2 }), true);
      }
    } catch (cause) {
      set(
        saveError,
        $$props.t("save_failed", {
          error: cause instanceof Error ? cause.message : String(cause),
        }),
        true,
      );
    } finally {
      set(saving, false);
    }
  }
  function jump(group) {
    const section = get(form)?.querySelector(`#kmp-group-${group}`);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    section?.querySelector("input")?.focus({ preventScroll: true });
  }
  function groupTitle(group) {
    const key2 = `group_${group}`;
    return isMessageKey(key2) ? $$props.t(key2) : group;
  }
  function groupHelp(group) {
    const key2 = `group_${group}_help`;
    return isMessageKey(key2) ? $$props.t(key2) : "";
  }
  var div = root_64();
  var ul = child(div);
  each(
    ul,
    20,
    () => GROUPS,
    (group) => group,
    ($$anchor2, group) => {
      var li = root9();
      var button = child(li);
      var text_1 = only_child(button, true);
      reset(li);
      template_effect(($0) => set_text(text_1, $0), [() => groupTitle(group)]);
      delegated("click", button, () => jump(group));
      append($$anchor2, li);
    },
  );
  reset(ul);
  var form_1 = sibling(ul, 2);
  var node = child(form_1);
  each(
    node,
    16,
    () => GROUPS,
    (group) => group,
    ($$anchor2, group) => {
      var section_1 = root_18();
      var header = child(section_1);
      var h2 = child(header);
      var text_2 = only_child(h2, true);
      var p = sibling(h2, 2);
      var text_3 = only_child(p, true);
      reset(header);
      var div_1 = sibling(header, 2);
      each(
        div_1,
        21,
        () => inGroup(get(definitions), group),
        (definition) => definition.key,
        ($$anchor3, definition) => {
          {
            let $0 = user_derived(() => get(draft)[get(definition).key] ?? "");
            let $1 = user_derived(() => changed(get(definition)));
            let $2 = user_derived(() => fieldError(get(definition)));
            SettingField($$anchor3, {
              get definition() {
                return get(definition);
              },
              get value() {
                return get($0);
              },
              get changed() {
                return get($1);
              },
              get error() {
                return get($2);
              },
              get t() {
                return $$props.t;
              },
              get locale() {
                return $$props.locale;
              },
              onchange: (value) => update2(get(definition).key, value),
            });
          }
        },
      );
      reset(div_1);
      reset(section_1);
      template_effect(
        ($0, $1) => {
          set_attribute2(section_1, "id", `kmp-group-${group ?? ""}`);
          set_attribute2(
            section_1,
            "aria-labelledby",
            `kmp-group-${group ?? ""}-title`,
          );
          set_attribute2(h2, "id", `kmp-group-${group ?? ""}-title`);
          set_text(text_2, $0);
          set_text(text_3, $1);
        },
        [() => groupTitle(group), () => groupHelp(group)],
      );
      append($$anchor2, section_1);
    },
  );
  var node_1 = sibling(node, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div_2 = root_54();
      var node_2 = child(div_2);
      {
        var consequent = ($$anchor3) => {
          var fragment_1 = root_28();
          var p_1 = first_child(fragment_1);
          var text_4 = only_child(p_1, true);
          var node_3 = sibling(p_1, 2);
          Button(node_3, {
            variant: "ghost",
            type: "button",
            get disabled() {
              return get(saving);
            },
            onclick: discard,
            children: ($$anchor4, $$slotProps) => {
              next();
              var text_5 = text();
              template_effect(
                ($0) => set_text(text_5, $0),
                [() => $$props.t("discard")],
              );
              append($$anchor4, text_5);
            },
            $$slots: { default: true },
          });
          var node_4 = sibling(node_3, 2);
          {
            let $0 = user_derived(
              () =>
                get(saving) ||
                Object.keys(get(review).errors).length > 0 ||
                get(changeCount) === 0,
            );
            Button(node_4, {
              variant: "primary",
              type: "submit",
              get loading() {
                return get(saving);
              },
              get disabled() {
                return get($0);
              },
              children: ($$anchor4, $$slotProps) => {
                next();
                var text_6 = text();
                template_effect(
                  ($02) => set_text(text_6, $02),
                  [() => $$props.t(get(saving) ? "saving" : "save")],
                );
                append($$anchor4, text_6);
              },
              $$slots: { default: true },
            });
          }
          template_effect(
            ($0) => set_text(text_4, $0),
            [
              () =>
                get(changeCount) === 1
                  ? $$props.t("unsaved_one")
                  : $$props.t("unsaved", { count: get(changeCount) }),
            ],
          );
          append($$anchor3, fragment_1);
        };
        var consequent_1 = ($$anchor3) => {
          var p_2 = root_37();
          var text_7 = only_child(p_2, true);
          template_effect(
            ($0) => set_text(text_7, $0),
            [() => $$props.t("saved")],
          );
          append($$anchor3, p_2);
        };
        if_block(node_2, ($$render) => {
          if (get(dirty)) $$render(consequent);
          else if (get(savedNotice)) $$render(consequent_1, 1);
        });
      }
      var node_5 = sibling(node_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var p_3 = root_44();
          var text_8 = only_child(p_3, true);
          template_effect(() => set_text(text_8, get(saveError)));
          append($$anchor3, p_3);
        };
        if_block(node_5, ($$render) => {
          if (get(saveError)) $$render(consequent_2);
        });
      }
      reset(div_2);
      append($$anchor2, div_2);
    };
    if_block(node_1, ($$render) => {
      if (get(dirty) || get(savedNotice) || get(saveError))
        $$render(consequent_3);
    });
  }
  reset(form_1);
  bind_this(
    form_1,
    ($$value) => set(form, $$value),
    () => get(form),
  );
  reset(div);
  event("submit", form_1, (event2) => {
    event2.preventDefault();
    void save2();
  });
  append($$anchor, div);
  pop();
}
delegate(["click"]);

// custom_components/kompromiss/frontend/src/lib/setup.ts
var OUTDOOR_WORDS = [
  "outdoor",
  "outside",
  "exterior",
  "external",
  "ute",
  "utomhus",
  "garden",
  "tr\xE4dg\xE5rd",
  "balcony",
  "balkong",
];
function words(sensor) {
  return [sensor.name, sensor.entity_id, sensor.area ?? ""]
    .join(" ")
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}
function soundsOutdoor(sensor) {
  return words(sensor).some((word) =>
    OUTDOOR_WORDS.some((outdoor) => word.startsWith(outdoor)),
  );
}
function candidates(sensors, role, search, exclude) {
  const terms = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matching = sensors.filter((sensor) => {
    if (sensor.entity_id === exclude) {
      return false;
    }
    const haystack = [sensor.name, sensor.entity_id, sensor.area ?? ""]
      .join(" ")
      .toLocaleLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  const likely = (sensor) => soundsOutdoor(sensor) === (role === "outdoor");
  return [
    ...matching.filter((sensor) => likely(sensor)),
    ...matching.filter((sensor) => !likely(sensor)),
  ];
}
function reading(sensor) {
  const value = Number(sensor.state);
  return sensor.state.trim() !== "" && Number.isFinite(value) ? value : null;
}

// custom_components/kompromiss/frontend/src/lib/components/SetupView.svelte
var root10 = from_html(`<p class="error"> </p>`);
var root_19 = from_html(`<div class="kmp-setup-loading"><!></div>`);
var root_29 = from_html(`<p> </p>`);
var root_38 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"></path></svg>`,
);
var root_45 = from_html(
  `<div class="kmp-choice"><span class="kmp-option-text"><span> </span> <small> </small></span> <span> </span> <!></div>`,
);
var root_55 = from_html(
  `<input class="kmp-setup-search" type="search" autocomplete="off"/>`,
);
var root_65 = from_html(
  `<label class="kmp-option"><input type="radio"/> <span class="kmp-option-text"><span> </span> <small> </small></span> <span> </span></label>`,
);
var root_73 = from_html(`<p class="kmp-picker-empty"> </p>`);
var root_83 = from_html(
  `<p class="kmp-step-hint"> </p> <!> <div class="kmp-picker"></div>`,
  1,
);
var root_93 = from_html(
  `<li><span class="kmp-marker" aria-hidden="true"><!></span> <fieldset class="kmp-step"><legend class="kmp-step-label"> </legend> <!></fieldset></li>`,
);
var root_103 = from_html(`<p class="error" role="alert"> </p>`);
var root_113 = from_html(
  `<form><ol></ol> <div class="kmp-setup-actions"><!> <!></div></form>`,
);
var root_123 = from_html(
  `<section class="kmp-checklist kmp-setup" aria-labelledby="kmp-setup-title"><h2 id="kmp-setup-title"> </h2> <p class="kmp-checklist-intro"> </p> <!></section>`,
);
function SetupView($$anchor, $$props) {
  push($$props, true);
  const SEARCH_FROM = 7;
  let sensors = state(null);
  let loadError = state(null);
  let chosen = state(proxy({ outdoor: null, indoor: null }));
  let search = proxy({ outdoor: "", indoor: "" });
  let editing = state(null);
  let saving = state(false);
  let saveError = state(null);
  const roles = [
    { role: "outdoor", series: "measured" },
    { role: "indoor", series: "indoor" },
  ];
  const other = { outdoor: "indoor", indoor: "outdoor" };
  const ready = user_derived(
    () => get(chosen).outdoor !== null && get(chosen).indoor !== null,
  );
  onMount(async () => {
    try {
      set(sensors, await $$props.session.temperatureSensors(), true);
    } catch (cause) {
      set(
        loadError,
        cause instanceof Error ? cause.message : String(cause),
        true,
      );
    }
  });
  function choose(role, entityId) {
    set(chosen, { ...get(chosen), [role]: entityId }, true);
    set(editing, null);
    set(saveError, null);
  }
  function open(role) {
    return get(editing) === null
      ? get(chosen)[role] === null && phase(role) === "current"
      : get(editing) === role;
  }
  function choice(role) {
    return get(sensors)?.find(
      (sensor) => sensor.entity_id === get(chosen)[role],
    );
  }
  function phase(role) {
    if (get(chosen)[role] !== null) {
      return "done";
    }
    return role === "outdoor" || get(chosen).outdoor !== null
      ? "current"
      : "pending";
  }
  function value(sensor) {
    const number = reading(sensor);
    return number === null
      ? sensor.state
      : `${formatNumber(number, $$props.locale)}\xA0${sensor.unit ?? "\xB0C"}`;
  }
  function place(sensor) {
    return sensor.area
      ? `${sensor.area}, ${sensor.entity_id}`
      : sensor.entity_id;
  }
  async function save2(event2) {
    event2.preventDefault();
    if (!get(chosen).outdoor || !get(chosen).indoor) {
      return;
    }
    set(saving, true);
    set(saveError, null);
    try {
      const result = await $$props.session.saveSensors(
        get(chosen).outdoor,
        get(chosen).indoor,
      );
      if (!result.saved) {
        const key2 = `setup_error_${result.error}`;
        set(
          saveError,
          isMessageKey(key2) ? $$props.t(key2) : result.error,
          true,
        );
      }
    } catch (cause) {
      set(
        saveError,
        $$props.t("save_failed", {
          error: cause instanceof Error ? cause.message : String(cause),
        }),
        true,
      );
    } finally {
      set(saving, false);
    }
  }
  var section = root_123();
  var h2 = child(section);
  var text2 = only_child(h2, true);
  var p = sibling(h2, 2);
  var text_1 = only_child(p, true);
  var node = sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      var p_1 = root10();
      var text_2 = only_child(p_1, true);
      template_effect(
        ($0) => set_text(text_2, $0),
        [() => $$props.t("setup_load_failed", { error: get(loadError) })],
      );
      append($$anchor2, p_1);
    };
    var consequent_1 = ($$anchor2) => {
      var div = root_19();
      var node_1 = child(div);
      Loader(node_1, {});
      reset(div);
      append($$anchor2, div);
    };
    var consequent_2 = ($$anchor2) => {
      var p_2 = root_29();
      var text_3 = only_child(p_2, true);
      template_effect(
        ($0) => set_text(text_3, $0),
        [() => $$props.t("setup_no_sensors")],
      );
      append($$anchor2, p_2);
    };
    var alternate_1 = ($$anchor2) => {
      var form = root_113();
      var ol = child(form);
      each(
        ol,
        21,
        () => roles,
        ({ role, series }) => role,
        ($$anchor3, $$item) => {
          let role = () => get($$item).role;
          let series = () => get($$item).series;
          const list = user_derived(() =>
            candidates(
              get(sensors),
              role(),
              search[role()],
              get(chosen)[other[role()]],
            ),
          );
          var li = root_93();
          var span = child(li);
          var node_2 = child(span);
          {
            var consequent_3 = ($$anchor4) => {
              var svg = root_38();
              append($$anchor4, svg);
            };
            if_block(node_2, ($$render) => {
              if (get(chosen)[role()] !== null) $$render(consequent_3);
            });
          }
          reset(span);
          var fieldset = sibling(span, 2);
          var legend = child(fieldset);
          var text_4 = only_child(legend, true);
          var node_3 = sibling(legend, 2);
          {
            var consequent_5 = ($$anchor4) => {
              const sensor = user_derived(() => choice(role()));
              var fragment = comment();
              var node_4 = first_child(fragment);
              {
                var consequent_4 = ($$anchor5) => {
                  var div_1 = root_45();
                  var span_1 = child(div_1);
                  var span_2 = child(span_1);
                  var text_5 = only_child(span_2, true);
                  var small = sibling(span_2, 2);
                  var text_6 = only_child(small, true);
                  reset(span_1);
                  var span_3 = sibling(span_1, 2);
                  let classes;
                  var text_7 = only_child(span_3, true);
                  var node_5 = sibling(span_3, 2);
                  Button(node_5, {
                    variant: "ghost",
                    type: "button",
                    onclick: () => set(editing, role(), true),
                    children: ($$anchor6, $$slotProps) => {
                      next();
                      var text_8 = text();
                      template_effect(
                        ($0) => set_text(text_8, $0),
                        [() => $$props.t("setup_change")],
                      );
                      append($$anchor6, text_8);
                    },
                    $$slots: { default: true },
                  });
                  reset(div_1);
                  template_effect(
                    ($0, $1, $2, $3) => {
                      set_text(text_5, get(sensor).name);
                      set_text(text_6, $0);
                      classes = set_class(
                        span_3,
                        1,
                        "kmp-value",
                        null,
                        classes,
                        { mark: $1, missing: $2 },
                      );
                      set_attribute2(span_3, "data-series", series());
                      set_text(text_7, $3);
                    },
                    [
                      () => place(get(sensor)),
                      () => reading(get(sensor)) !== null,
                      () => reading(get(sensor)) === null,
                      () => value(get(sensor)),
                    ],
                  );
                  append($$anchor5, div_1);
                };
                if_block(node_4, ($$render) => {
                  if (get(sensor)) $$render(consequent_4);
                });
              }
              append($$anchor4, fragment);
            };
            var d = user_derived(() => !open(role()));
            var alternate = ($$anchor4) => {
              var fragment_2 = root_83();
              var p_3 = first_child(fragment_2);
              var text_9 = only_child(p_3, true);
              var node_6 = sibling(p_3, 2);
              {
                var consequent_6 = ($$anchor5) => {
                  var input = root_55();
                  remove_input_defaults(input);
                  template_effect(
                    ($0, $1) => {
                      set_attribute2(input, "placeholder", $0);
                      set_attribute2(input, "aria-label", $1);
                    },
                    [
                      () => $$props.t("setup_search"),
                      () => $$props.t("setup_search"),
                    ],
                  );
                  bind_value(
                    input,
                    () => search[role()],
                    ($$value) => (search[role()] = $$value),
                  );
                  append($$anchor5, input);
                };
                if_block(node_6, ($$render) => {
                  if (get(sensors).length >= SEARCH_FROM)
                    $$render(consequent_6);
                });
              }
              var div_2 = sibling(node_6, 2);
              each(
                div_2,
                21,
                () => get(list),
                (sensor) => sensor.entity_id,
                ($$anchor5, sensor) => {
                  const selected = user_derived(
                    () => get(chosen)[role()] === get(sensor).entity_id,
                  );
                  var label = root_65();
                  var input_1 = child(label);
                  remove_input_defaults(input_1);
                  var span_4 = sibling(input_1, 2);
                  var span_5 = child(span_4);
                  var text_10 = only_child(span_5, true);
                  var small_1 = sibling(span_5, 2);
                  var text_11 = only_child(small_1, true);
                  reset(span_4);
                  var span_6 = sibling(span_4, 2);
                  let classes_1;
                  var text_12 = only_child(span_6, true);
                  reset(label);
                  template_effect(
                    ($0, $1, $2, $3) => {
                      set_attribute2(input_1, "name", `kmp-${role() ?? ""}`);
                      set_value(input_1, get(sensor).entity_id);
                      set_checked(input_1, get(selected));
                      set_text(text_10, get(sensor).name);
                      set_text(text_11, $0);
                      classes_1 = set_class(
                        span_6,
                        1,
                        "kmp-value",
                        null,
                        classes_1,
                        { mark: $1, missing: $2 },
                      );
                      set_attribute2(span_6, "data-series", series());
                      set_text(text_12, $3);
                    },
                    [
                      () => place(get(sensor)),
                      () => get(selected) && reading(get(sensor)) !== null,
                      () => reading(get(sensor)) === null,
                      () => value(get(sensor)),
                    ],
                  );
                  delegated("change", input_1, () =>
                    choose(role(), get(sensor).entity_id),
                  );
                  append($$anchor5, label);
                },
                ($$anchor5) => {
                  var p_4 = root_73();
                  var text_13 = only_child(p_4, true);
                  template_effect(
                    ($0) => set_text(text_13, $0),
                    [() => $$props.t("setup_no_match")],
                  );
                  append($$anchor5, p_4);
                },
              );
              reset(div_2);
              template_effect(
                ($0) => set_text(text_9, $0),
                [() => $$props.t(`setup_${role()}_help`)],
              );
              append($$anchor4, fragment_2);
            };
            if_block(node_3, ($$render) => {
              if (get(d)) $$render(consequent_5);
              else $$render(alternate, -1);
            });
          }
          reset(fieldset);
          reset(li);
          template_effect(
            ($0, $1) => {
              set_attribute2(li, "data-phase", $0);
              set_text(text_4, $1);
            },
            [() => phase(role()), () => $$props.t(`setup_${role()}_question`)],
          );
          append($$anchor3, li);
        },
      );
      reset(ol);
      var div_3 = sibling(ol, 2);
      var node_7 = child(div_3);
      {
        let $0 = user_derived(() => !get(ready) || get(saving));
        Button(node_7, {
          variant: "primary",
          type: "submit",
          get loading() {
            return get(saving);
          },
          get disabled() {
            return get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            next();
            var text_14 = text();
            template_effect(
              ($02) => set_text(text_14, $02),
              [() => $$props.t(get(saving) ? "saving" : "setup_start")],
            );
            append($$anchor3, text_14);
          },
          $$slots: { default: true },
        });
      }
      var node_8 = sibling(node_7, 2);
      {
        var consequent_7 = ($$anchor3) => {
          var p_5 = root_103();
          var text_15 = only_child(p_5, true);
          template_effect(() => set_text(text_15, get(saveError)));
          append($$anchor3, p_5);
        };
        if_block(node_8, ($$render) => {
          if (get(saveError)) $$render(consequent_7);
        });
      }
      reset(div_3);
      reset(form);
      event("submit", form, save2);
      append($$anchor2, form);
    };
    if_block(node, ($$render) => {
      if (get(loadError)) $$render(consequent);
      else if (get(sensors) === null) $$render(consequent_1, 1);
      else if (get(sensors).length === 0) $$render(consequent_2, 2);
      else $$render(alternate_1, -1);
    });
  }
  reset(section);
  template_effect(
    ($0, $1) => {
      set_text(text2, $0);
      set_text(text_1, $1);
    },
    [() => $$props.t("setup_title"), () => $$props.t("setup_intro")],
  );
  append($$anchor, section);
  pop();
}
delegate(["change"]);

// custom_components/kompromiss/frontend/src/App.svelte
var root11 = from_html(`<div class="kmp-state"><p> </p></div>`);
var root_110 = from_html(`<div class="kmp-state"><!> <p> </p></div>`);
var root_210 = from_html(`<option> </option>`);
var root_39 = from_html(`<label class="kmp-entry"> <select></select></label>`);
var root_46 = from_html(
  `<div class="kmp-bar"><nav><button type="button"> </button> <button type="button"> </button></nav> <!></div> <!>`,
  1,
);
var root_56 = from_html(
  `<div class="kmp-root"><div class="kmp-app"><header class="kmp-toolbar"><ha-menu-button></ha-menu-button> <h1> </h1></header> <main><!></main></div></div>`,
  2,
);
function App($$anchor, $$props) {
  push($$props, true);
  const hassValue = user_derived(() => fromStore($$props.hass));
  const narrowValue = user_derived(() => fromStore($$props.narrow));
  const sessionValue = user_derived(() => fromStore($$props.session.state));
  let view = state("forecast");
  const current = user_derived(() => get(hassValue).current);
  const sessionState = user_derived(() => get(sessionValue).current);
  const snapshot2 = user_derived(() => get(sessionState).snapshot);
  const language = user_derived(
    () => get(current)?.locale?.language ?? get(current)?.language ?? "en",
  );
  const t = user_derived(() => translator(get(language)));
  const hour12 = user_derived(() =>
    hour12Preference(get(current)?.locale?.time_format),
  );
  const dark = user_derived(() => get(current)?.themes?.darkMode === true);
  function selectEntry(event2) {
    void $$props.session.select(event2.currentTarget.value);
  }
  var div = root_56();
  var div_1 = child(div);
  var header = child(div_1);
  var ha_menu_button = child(header);
  template_effect(() =>
    set_custom_element_data(ha_menu_button, "hass", get(current)),
  );
  template_effect(() =>
    set_custom_element_data(ha_menu_button, "narrow", get(narrowValue).current),
  );
  var h1 = sibling(ha_menu_button, 2);
  var text2 = only_child(h1, true);
  reset(header);
  var main = sibling(header, 2);
  var node = child(main);
  {
    var consequent = ($$anchor2) => {
      {
        let $0 = user_derived(() =>
          get(t)("load_failed", { error: get(sessionState).error ?? "" }),
        );
        Banner2($$anchor2, {
          variant: "error",
          get text() {
            return get($0);
          },
        });
      }
    };
    var consequent_1 = ($$anchor2) => {
      var div_2 = root11();
      var p = child(div_2);
      var text_1 = only_child(p, true);
      reset(div_2);
      template_effect(
        ($0) => set_text(text_1, $0),
        [() => get(t)("no_entries")],
      );
      append($$anchor2, div_2);
    };
    var consequent_2 = ($$anchor2) => {
      var div_3 = root_110();
      var node_1 = child(div_3);
      Loader(node_1, {});
      var p_1 = sibling(node_1, 2);
      var text_2 = only_child(p_1, true);
      reset(div_3);
      template_effect(($0) => set_text(text_2, $0), [() => get(t)("loading")]);
      append($$anchor2, div_3);
    };
    var consequent_3 = ($$anchor2) => {
      var fragment_1 = comment();
      var node_2 = first_child(fragment_1);
      key(
        node_2,
        () => get(snapshot2).entry_id,
        ($$anchor3) => {
          SetupView($$anchor3, {
            get session() {
              return $$props.session;
            },
            get t() {
              return get(t);
            },
            get locale() {
              return get(language);
            },
          });
        },
      );
      append($$anchor2, fragment_1);
    };
    var alternate_1 = ($$anchor2) => {
      var fragment_3 = root_46();
      var div_4 = first_child(fragment_3);
      var nav = child(div_4);
      var button = child(nav);
      var text_3 = only_child(button, true);
      var button_1 = sibling(button, 2);
      var text_4 = only_child(button_1, true);
      reset(nav);
      var node_3 = sibling(nav, 2);
      {
        var consequent_4 = ($$anchor3) => {
          var label = root_39();
          var text_5 = child(label);
          var select = sibling(text_5);
          each(
            select,
            21,
            () => get(sessionState).entries,
            (entry) => entry.entry_id,
            ($$anchor4, entry) => {
              var option = root_210();
              var text_6 = only_child(option, true);
              var option_value = {};
              template_effect(() => {
                set_text(text_6, get(entry).title);
                if (option_value !== (option_value = get(entry).entry_id)) {
                  option.value = (option.__value = option_value) ?? "";
                }
              });
              append($$anchor4, option);
            },
          );
          reset(select);
          var select_value;
          init_select(select);
          reset(label);
          template_effect(
            ($0) => {
              set_text(text_5, `${$0 ?? ""} `);
              if (
                select_value !== (select_value = get(sessionState).selected)
              ) {
                ((select.value = (select.__value = select_value) ?? ""),
                  select_option(select, select_value));
              }
            },
            [() => get(t)("entry")],
          );
          delegated("change", select, selectEntry);
          append($$anchor3, label);
        };
        if_block(node_3, ($$render) => {
          if (get(sessionState).entries.length > 1) $$render(consequent_4);
        });
      }
      reset(div_4);
      var node_4 = sibling(div_4, 2);
      {
        var consequent_5 = ($$anchor3) => {
          ForecastView($$anchor3, {
            get snapshot() {
              return get(snapshot2);
            },
            get t() {
              return get(t);
            },
            get locale() {
              return get(language);
            },
            get hour12() {
              return get(hour12);
            },
          });
        };
        var alternate = ($$anchor3) => {
          SettingsView($$anchor3, {
            get snapshot() {
              return get(snapshot2);
            },
            get session() {
              return $$props.session;
            },
            get t() {
              return get(t);
            },
            get locale() {
              return get(language);
            },
          });
        };
        if_block(node_4, ($$render) => {
          if (get(view) === "forecast") $$render(consequent_5);
          else $$render(alternate, -1);
        });
      }
      template_effect(
        ($0, $1, $2) => {
          set_attribute2(nav, "aria-label", $0);
          set_attribute2(
            button,
            "aria-current",
            get(view) === "forecast" ? "page" : void 0,
          );
          set_text(text_3, $1);
          set_attribute2(
            button_1,
            "aria-current",
            get(view) === "settings" ? "page" : void 0,
          );
          set_text(text_4, $2);
        },
        [
          () => get(t)("title"),
          () => get(t)("view_forecast"),
          () => get(t)("view_settings"),
        ],
      );
      delegated("click", button, () => set(view, "forecast"));
      delegated("click", button_1, () => set(view, "settings"));
      append($$anchor2, fragment_3);
    };
    if_block(node, ($$render) => {
      if (get(sessionState).status === "error") $$render(consequent);
      else if (get(sessionState).status === "empty") $$render(consequent_1, 1);
      else if (!get(snapshot2)) $$render(consequent_2, 2);
      else if (
        !get(snapshot2).sensors.outdoor ||
        !get(snapshot2).sensors.indoor
      )
        $$render(consequent_3, 3);
      else $$render(alternate_1, -1);
    });
  }
  reset(main);
  reset(div_1);
  reset(div);
  template_effect(
    ($0) => {
      set_attribute2(div, "data-mode", get(dark) ? "dark" : "light");
      set_text(text2, $0);
    },
    [() => get(t)("title")],
  );
  append($$anchor, div);
  pop();
}
delegate(["click", "change"]);

// custom_components/kompromiss/frontend/src/app.css
var app_default = `/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */
@layer properties {
  @supports (((-webkit-hyphens: none)) and (not (margin-trim: block))) or ((-moz-orient: inline) and (not (color: rgb(from red r g b)))) {
    *, :before, :after, ::backdrop {
      --tw-rotate-x: initial;
      --tw-rotate-y: initial;
      --tw-rotate-z: initial;
      --tw-skew-x: initial;
      --tw-skew-y: initial;
      --tw-border-style: solid;
      --tw-gradient-position: initial;
      --tw-gradient-from: #0000;
      --tw-gradient-via: #0000;
      --tw-gradient-to: #0000;
      --tw-gradient-stops: initial;
      --tw-gradient-via-stops: initial;
      --tw-gradient-from-position: 0%;
      --tw-gradient-via-position: 50%;
      --tw-gradient-to-position: 100%;
      --tw-leading: initial;
      --tw-font-weight: initial;
      --tw-shadow: 0 0 #0000;
      --tw-shadow-color: initial;
      --tw-shadow-alpha: 100%;
      --tw-inset-shadow: 0 0 #0000;
      --tw-inset-shadow-color: initial;
      --tw-inset-shadow-alpha: 100%;
      --tw-ring-color: initial;
      --tw-ring-shadow: 0 0 #0000;
      --tw-inset-ring-color: initial;
      --tw-inset-ring-shadow: 0 0 #0000;
      --tw-ring-inset: initial;
      --tw-ring-offset-width: 0px;
      --tw-ring-offset-color: #fff;
      --tw-ring-offset-shadow: 0 0 #0000;
      --tw-outline-style: solid;
      --fade-left-n: 0;
      --fade-right-n: 0;
    }
  }
}

@layer theme {
  :root, :host {
    --font-sans: var(--ha-font-family-body, Roboto,
    "Noto Sans",
    ui-sans-serif,
    system-ui,
    sans-serif);
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
    --color-red-400: oklch(70.4% .191 22.216);
    --color-red-500: oklch(63.7% .237 25.331);
    --color-red-600: oklch(57.7% .245 27.325);
    --color-red-700: oklch(50.5% .213 27.518);
    --color-orange-100: oklch(95.4% .038 75.164);
    --color-orange-200: oklch(90.1% .076 70.697);
    --color-orange-400: oklch(75% .183 55.934);
    --color-orange-800: oklch(47% .157 37.304);
    --color-orange-900: oklch(40.8% .123 38.172);
    --color-yellow-100: oklch(97.3% .071 103.193);
    --color-emerald-200: oklch(90.5% .093 164.15);
    --color-emerald-400: oklch(76.5% .177 163.223);
    --color-emerald-600: oklch(59.6% .145 163.225);
    --color-emerald-700: oklch(50.8% .118 165.612);
    --color-emerald-800: oklch(43.2% .095 166.913);
    --color-teal-100: oklch(95.3% .051 180.801);
    --color-teal-200: oklch(91% .096 180.426);
    --color-teal-700: oklch(51.1% .096 186.391);
    --color-teal-800: oklch(43.7% .078 188.216);
    --color-teal-900: oklch(38.6% .063 188.416);
    --color-blue-400: oklch(70.7% .165 254.624);
    --color-blue-500: oklch(62.3% .214 259.815);
    --color-blue-600: oklch(54.6% .245 262.881);
    --color-blue-700: oklch(48.8% .243 264.376);
    --color-blue-800: oklch(42.4% .199 265.638);
    --color-purple-600: oklch(55.8% .288 302.321);
    --color-purple-700: oklch(49.6% .265 301.924);
    --color-neutral-50: oklch(98.5% 0 none);
    --color-neutral-100: oklch(97% 0 none);
    --color-neutral-200: oklch(92.2% 0 none);
    --color-neutral-300: oklch(87% 0 none);
    --color-neutral-400: oklch(70.8% 0 none);
    --color-neutral-500: oklch(55.6% 0 none);
    --color-neutral-600: oklch(43.9% 0 none);
    --color-neutral-700: oklch(37.1% 0 none);
    --color-neutral-800: oklch(26.9% 0 none);
    --color-neutral-900: oklch(20.5% 0 none);
    --color-neutral-950: oklch(14.5% 0 none);
    --color-black: #000;
    --color-white: #fff;
    --spacing: .25rem;
    --text-xs: 12px;
    --text-xs--line-height: calc(1 / .75);
    --text-sm: 13px;
    --text-sm--line-height: calc(1.25 / .875);
    --text-base: 14px;
    --text-base--line-height: 1.5;
    --font-weight-medium: 500;
    --leading-snug: 1.375;
    --radius-sm: .25rem;
    --radius-md: .375rem;
    --radius-lg: .5rem;
    --default-transition-duration: .15s;
    --default-transition-timing-function: cubic-bezier(.4, 0, .2, 1);
    --default-font-family: var(--ha-font-family-body, Roboto,
    "Noto Sans",
    ui-sans-serif,
    system-ui,
    sans-serif);
    --default-mono-font-family: var(--font-mono);
    --text-color-kumo-default: light-dark(var(--color-neutral-900, oklch(21% .006 285.885)), var(--color-neutral-100, oklch(97% 0 0)));
    --text-color-kumo-inverse: light-dark(var(--color-neutral-100, oklch(97% 0 0)), var(--color-neutral-900, oklch(20.5% 0 0)));
    --text-color-kumo-strong: light-dark(var(--color-neutral-950, oklch(14.5% 0 0)), var(--color-neutral-50, oklch(98.5% 0 0)));
    --text-color-kumo-subtle: light-dark(var(--color-neutral-500, oklch(55.6% 0 0)), var(--color-neutral-400, oklch(70.8% 0 0)));
    --text-color-kumo-link: light-dark(var(--color-blue-800, oklch(42.4% .199 265.638)), var(--color-blue-400, oklch(70.7% .165 254.624)));
    --text-color-kumo-info: light-dark(var(--color-blue-800, oklch(42.4% .199 265.638)), var(--color-blue-400, oklch(70.7% .165 254.624)));
    --text-color-kumo-success: light-dark(var(--color-emerald-800, oklch(43.2% .095 166.913)), var(--color-emerald-200, oklch(90.5% .093 164.15)));
    --text-color-kumo-danger: light-dark(var(--color-red-700, oklch(50.5% .213 27.518)), var(--color-red-400, oklch(70.4% .191 22.216)));
    --text-color-kumo-warning: light-dark(oklch(59.7% .144 57.5), var(--color-orange-400, oklch(75% .183 55.934)));
    --text-color-kumo-badge-teal-subtle: light-dark(var(--color-teal-800, oklch(43.7% .078 188.216)), var(--color-teal-200, oklch(91% .096 180.426)));
    --text-color-kumo-badge-neutral-subtle: light-dark(var(--color-neutral-800, oklch(26.9% 0 0)), var(--color-neutral-200, oklch(92.2% 0 0)));
    --text-color-kumo-badge-inverted: light-dark(var(--color-white, #fff), var(--color-black, #000));
    --color-kumo-canvas: light-dark(var(--color-kumo-neutral-25, oklch(98.75% 0 0)), var(--color-kumo-neutral-1000, oklch(10% 0 0)));
    --color-kumo-elevated: light-dark(var(--color-kumo-neutral-75, oklch(98% 0 0)), var(--color-kumo-neutral-975, oklch(12% 0 0)));
    --color-kumo-recessed: light-dark(var(--color-kumo-neutral-125, oklch(96% 0 0)), var(--color-kumo-neutral-950, oklch(15% 0 0)));
    --color-kumo-base: light-dark(var(--color-white, #fff), var(--color-kumo-neutral-925, oklch(17% 0 0)));
    --color-kumo-tint: light-dark(var(--color-neutral-100, oklch(97% 0 0)), var(--color-kumo-neutral-800, oklch(26.9% 0 0)));
    --color-kumo-contrast: light-dark(var(--color-kumo-neutral-975, oklch(8.5% 0 0)), var(--color-kumo-neutral-25, oklch(98.5% 0 0)));
    --color-kumo-control: light-dark(var(--color-white, #fff), var(--color-neutral-900, oklch(21% .006 285.885)));
    --color-kumo-interact: light-dark(var(--color-neutral-300, oklch(87% 0 0)), var(--color-neutral-700, oklch(37.1% 0 0)));
    --color-kumo-fill: light-dark(var(--color-neutral-200, oklch(92.2% 0 0)), var(--color-neutral-800, oklch(26.9% 0 0)));
    --color-kumo-brand: light-dark(oklch(57.72% .2324 260), oklch(51.948% .2324 260));
    --color-kumo-brand-hover: light-dark(var(--color-blue-700, oklch(48.8% .243 264.376)), var(--color-blue-700, oklch(48.8% .243 264.376)));
    --color-kumo-line: light-dark(oklch(14.5% 0 0 / .1), var(--color-kumo-neutral-750, oklch(32% 0 0)));
    --color-kumo-hairline: light-dark(var(--color-kumo-neutral-150, oklch(93.5% 0 0)), var(--color-neutral-800, oklch(26.9% 0 0)));
    --color-kumo-focus: light-dark(var(--color-kumo-neutral-950, oklch(15% 0 0)), var(--color-kumo-neutral-150, oklch(93.5% 0 0)));
    --color-kumo-info-tint: light-dark(oklch(93.2% .032 255.6 / .45), oklch(38% .145 265.5 / .22));
    --color-kumo-info: light-dark(var(--color-blue-500, oklch(68.5% .169 237.323)), var(--color-blue-500, oklch(68.5% .169 237.323)));
    --color-kumo-warning-tint: light-dark(oklch(93.1% .107 94.6 / .2), oklch(35.3% .079 65 / .37));
    --color-kumo-warning: light-dark(oklch(73.9% .177 58.2), oklch(64.5% .168 50));
    --color-kumo-danger-tint: light-dark(oklch(93.6% .032 17.7 / .42), oklch(42.9% .176 28.7 / .17));
    --color-kumo-danger: light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325)));
    --color-kumo-success-tint: light-dark(oklch(96.2% .043 156.7 / .57), oklch(39.3% .096 152.3 / .2));
    --color-kumo-success: light-dark(var(--color-emerald-600, oklch(59.6% .145 163.225)), var(--color-emerald-400, oklch(76.5% .177 163.223)));
    --color-kumo-badge-secondary: light-dark(var(--color-kumo-neutral-125, oklch(96.5% 0 0)), var(--color-neutral-800, oklch(26.9% 0 0)));
    --color-kumo-badge-red: light-dark(var(--color-red-600, oklch(57.7% .245 27.325)), var(--color-red-700, oklch(50.5% .213 27.518)));
    --color-kumo-badge-orange: light-dark(var(--color-orange-650, oklch(81.5% .197 76)), var(--color-orange-650, oklch(81.5% .197 76)));
    --color-kumo-badge-purple: light-dark(var(--color-purple-600, oklch(55.8% .288 302.321)), var(--color-purple-700, oklch(49.6% .265 301.924)));
    --color-kumo-badge-green: light-dark(var(--color-emerald-600, oklch(59.6% .145 163.225)), var(--color-emerald-700, oklch(50.8% .118 165.612)));
    --color-kumo-badge-teal: light-dark(var(--color-teal-650, oklch(54.9% .096 184.565)), var(--color-teal-700, oklch(51.1% .096 186.391)));
    --color-kumo-badge-teal-subtle: light-dark(var(--color-teal-100, oklch(95.3% .051 180.801)), var(--color-teal-900, oklch(38.6% .063 188.416)));
    --color-kumo-badge-blue: light-dark(var(--color-blue-600, oklch(54.6% .245 262.881)), var(--color-blue-700, oklch(48.8% .243 264.376)));
    --color-kumo-badge-neutral: light-dark(var(--color-neutral-600, oklch(43.9% 0 0)), var(--color-neutral-600, oklch(43.9% 0 0)));
    --color-kumo-badge-inverted: light-dark(var(--color-neutral-950, oklch(14.5% 0 0)), var(--color-white, #fff));
  }
}

@layer base {
  *, :after, :before, ::backdrop {
    box-sizing: border-box;
    border: 0 solid;
    margin: 0;
    padding: 0;
  }

  ::file-selector-button {
    box-sizing: border-box;
    border: 0 solid;
    margin: 0;
    padding: 0;
  }

  html, :host {
    -webkit-text-size-adjust: 100%;
    tab-size: 4;
    line-height: 1.5;
    font-family: var(--default-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji");
    font-feature-settings: var(--default-font-feature-settings, normal);
    font-variation-settings: var(--default-font-variation-settings, normal);
    -webkit-tap-highlight-color: transparent;
  }

  hr {
    height: 0;
    color: inherit;
    border-top-width: 1px;
  }

  abbr:where([title]) {
    -webkit-text-decoration: underline dotted;
    text-decoration: underline dotted;
  }

  h1, h2, h3, h4, h5, h6 {
    font-size: inherit;
    font-weight: inherit;
  }

  a {
    color: inherit;
    -webkit-text-decoration: inherit;
    -webkit-text-decoration: inherit;
    -webkit-text-decoration: inherit;
    text-decoration: inherit;
  }

  b, strong {
    font-weight: bolder;
  }

  code, kbd, samp, pre {
    font-family: var(--default-mono-font-family, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace);
    font-feature-settings: var(--default-mono-font-feature-settings, normal);
    font-variation-settings: var(--default-mono-font-variation-settings, normal);
    font-size: 1em;
  }

  small {
    font-size: 80%;
  }

  sub, sup {
    vertical-align: baseline;
    font-size: 75%;
    line-height: 0;
    position: relative;
  }

  sub {
    bottom: -.25em;
  }

  sup {
    top: -.5em;
  }

  table {
    text-indent: 0;
    border-color: inherit;
    border-collapse: collapse;
  }

  :-moz-focusring:where(:not(iframe)) {
    outline: auto;
  }

  progress {
    vertical-align: baseline;
  }

  summary {
    display: list-item;
  }

  ol, ul, menu {
    list-style: none;
  }

  img, svg, video, canvas, audio, iframe, embed, object {
    vertical-align: middle;
    display: block;
  }

  img, video {
    max-width: 100%;
    height: auto;
  }

  button, input, select, optgroup, textarea {
    font: inherit;
    font-feature-settings: inherit;
    font-variation-settings: inherit;
    letter-spacing: inherit;
    color: inherit;
    opacity: 1;
    background-color: #0000;
    border-radius: 0;
  }

  ::file-selector-button {
    font: inherit;
    font-feature-settings: inherit;
    font-variation-settings: inherit;
    letter-spacing: inherit;
    color: inherit;
    opacity: 1;
    background-color: #0000;
    border-radius: 0;
  }

  :where(select:is([multiple], [size])) optgroup {
    font-weight: bolder;
  }

  :where(select:is([multiple], [size])) optgroup option {
    padding-inline-start: 20px;
  }

  ::file-selector-button {
    margin-inline-end: 4px;
  }

  ::placeholder {
    opacity: 1;
  }

  @supports (not ((-webkit-appearance: -apple-pay-button))) or (contain-intrinsic-size: 1px) {
    ::placeholder {
      color: currentColor;
    }

    @supports (color: color-mix(in lab, red, red)) {
      ::placeholder {
        color: color-mix(in oklab, currentcolor 50%, transparent);
      }
    }
  }

  ::-webkit-search-decoration {
    -webkit-appearance: none;
  }

  ::-webkit-date-and-time-value {
    min-height: 1lh;
    text-align: inherit;
  }

  ::-webkit-datetime-edit {
    display: inline-flex;
  }

  ::-webkit-datetime-edit-fields-wrapper {
    padding: 0;
  }

  ::-webkit-datetime-edit {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-year-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-month-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-day-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-hour-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-minute-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-second-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-millisecond-field {
    padding-block: 0;
  }

  ::-webkit-datetime-edit-meridiem-field {
    padding-block: 0;
  }

  ::-webkit-calendar-picker-indicator {
    line-height: 1;
  }

  :-moz-ui-invalid {
    box-shadow: none;
  }

  button, input:where([type="button"], [type="reset"], [type="submit"]) {
    appearance: button;
  }

  ::file-selector-button {
    appearance: button;
  }

  ::-webkit-inner-spin-button {
    height: auto;
  }

  ::-webkit-outer-spin-button {
    height: auto;
  }

  [hidden]:where(:not([hidden="until-found"])) {
    display: none !important;
  }

  :root, :host, [data-theme="kumo"] {
    --text-color-kumo-default: var(--color-neutral-900, oklch(21% .006 285.885));
    --text-color-kumo-inverse: var(--color-neutral-100, oklch(97% 0 0));
    --text-color-kumo-strong: var(--color-neutral-950, oklch(14.5% 0 0));
    --text-color-kumo-subtle: var(--color-neutral-500, oklch(55.6% 0 0));
    --text-color-kumo-inactive: var(--color-neutral-300, oklch(87% 0 0));
    --text-color-kumo-placeholder: var(--color-neutral-400, oklch(70.8% 0 0));
    --text-color-kumo-brand: #f6821f;
    --text-color-kumo-link: var(--color-blue-800, oklch(42.4% .199 265.638));
    --text-color-kumo-info: var(--color-blue-800, oklch(42.4% .199 265.638));
    --text-color-kumo-success: var(--color-emerald-800, oklch(43.2% .095 166.913));
    --text-color-kumo-danger: var(--color-red-700, oklch(50.5% .213 27.518));
    --text-color-kumo-warning: oklch(59.7% .144 57.5);
    --text-color-kumo-badge-orange-subtle: var(--color-orange-800, oklch(47% .157 37.304));
    --text-color-kumo-badge-teal-subtle: var(--color-teal-800, oklch(43.7% .078 188.216));
    --text-color-kumo-badge-neutral-subtle: var(--color-neutral-800, oklch(26.9% 0 0));
    --text-color-kumo-badge-inverted: var(--color-white, #fff);
    --color-kumo-canvas: var(--color-kumo-neutral-25, oklch(98.75% 0 0));
    --color-kumo-elevated: var(--color-kumo-neutral-75, oklch(98% 0 0));
    --color-kumo-recessed: var(--color-kumo-neutral-125, oklch(96% 0 0));
    --color-kumo-base: var(--color-white, #fff);
    --color-kumo-tint: var(--color-neutral-100, oklch(97% 0 0));
    --color-kumo-contrast: var(--color-kumo-neutral-975, oklch(8.5% 0 0));
    --color-kumo-overlay: var(--color-kumo-neutral-50, oklch(97.5% 0 0));
    --color-kumo-control: var(--color-white, #fff);
    --color-kumo-interact: var(--color-neutral-300, oklch(87% 0 0));
    --color-kumo-fill: var(--color-neutral-200, oklch(92.2% 0 0));
    --color-kumo-fill-hover: var(--color-kumo-neutral-125, oklch(96.5% 0 0));
    --color-kumo-brand: oklch(51.948% .2324 260);
    --color-kumo-brand-hover: var(--color-blue-700, oklch(48.8% .243 264.376));
    --color-kumo-line: oklch(14.5% 0 0 / .1);
    --color-kumo-hairline: var(--color-kumo-neutral-150, oklch(93.5% 0 0));
    --color-kumo-focus: var(--color-kumo-neutral-950, oklch(15% 0 0));
    --color-kumo-shadow-edge: oklch(0% 0 0 / .12);
    --color-kumo-shadow-drop: oklch(0% 0 0 / .08);
    --color-kumo-arrow-edge: oklch(14.5% 0 0 / .1);
    --color-kumo-arrow-stroke: transparent;
    --color-kumo-info-tint: oklch(93.2% .032 255.6 / .45);
    --color-kumo-info: var(--color-blue-500, oklch(68.5% .169 237.323));
    --color-kumo-warning-tint: oklch(93.1% .107 94.6 / .2);
    --color-kumo-warning: oklch(73.9% .177 58.2);
    --color-kumo-danger-tint: oklch(93.6% .032 17.7 / .42);
    --color-kumo-danger: var(--color-red-500, oklch(63.7% .237 25.331));
    --color-kumo-success-tint: oklch(96.2% .043 156.7 / .57);
    --color-kumo-success: var(--color-emerald-600, oklch(59.6% .145 163.225));
    --color-kumo-banner-info: oklch(93.2% .032 255.585 / .7);
    --color-kumo-banner-warning: var(--color-yellow-100, oklch(97.3% .071 103.193));
    --color-kumo-badge-secondary: var(--color-kumo-neutral-125, oklch(96.5% 0 0));
    --color-kumo-badge-red: var(--color-red-600, oklch(57.7% .245 27.325));
    --color-kumo-badge-orange: var(--color-orange-650, oklch(81.5% .197 76));
    --color-kumo-badge-orange-subtle: var(--color-orange-100, oklch(95.4% .038 75.164));
    --color-kumo-badge-purple: var(--color-purple-600, oklch(55.8% .288 302.321));
    --color-kumo-badge-green: var(--color-emerald-700, oklch(49.6% .265 301.924));
    --color-kumo-badge-teal: var(--color-teal-650, oklch(54.9% .096 184.565));
    --color-kumo-badge-teal-subtle: var(--color-teal-100, oklch(95.3% .051 180.801));
    --color-kumo-badge-blue: var(--color-blue-600, oklch(54.6% .245 262.881));
    --color-kumo-badge-neutral: var(--color-neutral-600, oklch(43.9% 0 0));
    --color-kumo-badge-inverted: var(--color-neutral-950, oklch(14.5% 0 0));
  }

  :root[data-mode="dark"], [data-mode="dark"]:not([data-theme]), [data-mode="dark"] [data-theme="kumo"], [data-theme="kumo"][data-mode="dark"], [data-theme="kumo"] [data-mode="dark"] {
    --text-color-kumo-default: var(--color-neutral-100, oklch(97% 0 0));
    --text-color-kumo-inverse: var(--color-neutral-900, oklch(20.5% 0 0));
    --text-color-kumo-strong: var(--color-neutral-50, oklch(98.5% 0 0));
    --text-color-kumo-subtle: var(--color-neutral-400, oklch(70.8% 0 0));
    --text-color-kumo-inactive: var(--color-neutral-600, oklch(43.9% 0 0));
    --text-color-kumo-placeholder: var(--color-neutral-500, oklch(55.6% 0 0));
    --text-color-kumo-brand: #f6821f;
    --text-color-kumo-link: var(--color-blue-400, oklch(70.7% .165 254.624));
    --text-color-kumo-info: var(--color-blue-400, oklch(70.7% .165 254.624));
    --text-color-kumo-success: var(--color-emerald-200, oklch(90.5% .093 164.15));
    --text-color-kumo-danger: var(--color-red-400, oklch(70.4% .191 22.216));
    --text-color-kumo-warning: var(--color-orange-400, oklch(75% .183 55.934));
    --text-color-kumo-badge-orange-subtle: var(--color-orange-200, oklch(90.1% .076 70.697));
    --text-color-kumo-badge-teal-subtle: var(--color-teal-200, oklch(91% .096 180.426));
    --text-color-kumo-badge-neutral-subtle: var(--color-neutral-200, oklch(92.2% 0 0));
    --text-color-kumo-badge-inverted: var(--color-black, #000);
    --color-kumo-canvas: var(--color-kumo-neutral-1000, oklch(10% 0 0));
    --color-kumo-elevated: var(--color-kumo-neutral-975, oklch(12% 0 0));
    --color-kumo-recessed: var(--color-kumo-neutral-950, oklch(15% 0 0));
    --color-kumo-base: var(--color-kumo-neutral-925, oklch(17% 0 0));
    --color-kumo-tint: var(--color-kumo-neutral-800, oklch(26.9% 0 0));
    --color-kumo-contrast: var(--color-kumo-neutral-25, oklch(98.5% 0 0));
    --color-kumo-overlay: var(--color-neutral-800, oklch(26.9% 0 0));
    --color-kumo-control: var(--color-neutral-900, oklch(21% .006 285.885));
    --color-kumo-interact: var(--color-neutral-700, oklch(37.1% 0 0));
    --color-kumo-fill: var(--color-neutral-800, oklch(26.9% 0 0));
    --color-kumo-fill-hover: var(--color-neutral-800, oklch(37.1% 0 0));
    --color-kumo-brand: oklch(57.72% .2324 260);
    --color-kumo-brand-hover: var(--color-blue-700, oklch(48.8% .243 264.376));
    --color-kumo-line: var(--color-kumo-neutral-750, oklch(32% 0 0));
    --color-kumo-hairline: var(--color-neutral-800, oklch(26.9% 0 0));
    --color-kumo-focus: var(--color-kumo-neutral-150, oklch(93.5% 0 0));
    --color-kumo-shadow-edge: oklch(100% 0 0 / .1);
    --color-kumo-shadow-drop: oklch(0% 0 0 / .3);
    --color-kumo-arrow-edge: transparent;
    --color-kumo-arrow-stroke: var(--color-kumo-neutral-750, oklch(32% 0 0));
    --color-kumo-info-tint: oklch(38% .145 265.5 / .22);
    --color-kumo-info: var(--color-blue-500, oklch(68.5% .169 237.323));
    --color-kumo-warning-tint: oklch(35.3% .079 65 / .37);
    --color-kumo-warning: oklch(64.5% .168 50);
    --color-kumo-danger-tint: oklch(42.9% .176 28.7 / .17);
    --color-kumo-danger: var(--color-red-600, oklch(57.7% .245 27.325));
    --color-kumo-success-tint: oklch(39.3% .096 152.3 / .2);
    --color-kumo-success: var(--color-emerald-400, oklch(76.5% .177 163.223));
    --color-kumo-banner-info: oklch(37.9% .146 265.522 / .5);
    --color-kumo-banner-warning: oklch(55.4% .135 66.442 / .5);
    --color-kumo-badge-secondary: var(--color-neutral-800, oklch(26.9% 0 0));
    --color-kumo-badge-red: var(--color-red-700, oklch(50.5% .213 27.518));
    --color-kumo-badge-orange: var(--color-orange-650, oklch(81.5% .197 76));
    --color-kumo-badge-orange-subtle: var(--color-orange-900, oklch(40.8% .123 38.172));
    --color-kumo-badge-purple: var(--color-purple-700, oklch(50.8% .118 165.612));
    --color-kumo-badge-green: var(--color-emerald-700, oklch(50.8% .118 165.612));
    --color-kumo-badge-teal: var(--color-teal-700, oklch(51.1% .096 186.391));
    --color-kumo-badge-teal-subtle: var(--color-teal-900, oklch(38.6% .063 188.416));
    --color-kumo-badge-blue: var(--color-blue-700, oklch(48.8% .243 264.376));
    --color-kumo-badge-neutral: var(--color-neutral-600, oklch(43.9% 0 0));
    --color-kumo-badge-inverted: var(--color-white, #fff);
  }

  :host {
    background: var(--primary-background-color, #fafafa);
    min-height: 100%;
    color: var(--primary-text-color, #212121);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    font-size: 14px;
    line-height: 1.5;
    display: block;
  }

  p, li {
    overflow-wrap: anywhere;
  }

  h1, h2, h3, h4 {
    color: var(--text-color-kumo-strong);
    font-weight: 600;
  }

  h2 {
    font-size: 1.125rem;
    line-height: 1.4;
  }

  h3 {
    font-size: 1rem;
    line-height: 1.4;
  }

  h4 {
    font-size: .875rem;
  }

  small, .hint {
    color: var(--text-color-kumo-subtle);
  }

  label {
    font-weight: 500;
  }

  button:not([data-kumo-part]) {
    background: var(--color-kumo-base);
    min-height: 2.25rem;
    color: var(--text-color-kumo-default);
    box-shadow: 0 0 0 1px var(--color-kumo-line), 0 1px 2px 0 #0000000d;
    cursor: pointer;
    border-radius: .5rem;
    justify-content: center;
    align-items: center;
    gap: .375rem;
    padding: 0 .75rem;
    font-weight: 500;
    transition: background-color .12s;
    display: inline-flex;
  }

  button:not([data-kumo-part]):not(:disabled):hover {
    background: var(--color-kumo-tint);
  }

  button.primary {
    background: var(--color-kumo-brand);
    color: var(--text-primary-color, #fff);
    box-shadow: 0 0 0 1px light-dark(#0462e5, #0053cc);
  }

  @supports (color: color-mix(in lab, red, red)) {
    button.primary {
      box-shadow: 0 0 0 1px color-mix(in oklch, var(--color-kumo-brand), black 10%);
    }
  }

  button.primary:not(:disabled):hover {
    background: var(--color-kumo-brand-hover);
  }

  button:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  :is(button, input, select, textarea, summary, a, [tabindex]):focus-visible {
    outline: 2px solid var(--color-kumo-focus);
    outline-offset: 2px;
  }

  input:not([type="checkbox"], [type="radio"], [type="file"]), select, textarea {
    background: var(--color-kumo-control);
    min-width: 0;
    max-width: 100%;
    min-height: 2.25rem;
    color: var(--text-color-kumo-default);
    box-shadow: 0 0 0 1px var(--color-kumo-line);
    border-radius: .5rem;
    padding: .375rem .75rem;
  }

  select {
    appearance: auto;
    padding-right: .5rem;
  }

  textarea {
    resize: vertical;
  }

  input::placeholder, textarea::placeholder {
    color: var(--text-color-kumo-subtle);
    opacity: .8;
  }

  input[type="checkbox"], input[type="radio"] {
    appearance: none;
    background: var(--color-kumo-control);
    width: 1rem;
    height: 1rem;
    box-shadow: inset 0 0 0 1px var(--color-kumo-interact, var(--color-kumo-line));
    cursor: pointer;
    flex: none;
    place-content: center;
    margin: 0;
    display: inline-grid;
  }

  input[type="checkbox"] {
    border-radius: .25rem;
  }

  input[type="radio"] {
    border-radius: 999px;
  }

  input[type="checkbox"]:checked {
    background: var(--color-kumo-brand) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5 6.5 11.5 12.5 5' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 100% no-repeat;
    box-shadow: none;
  }

  input[type="radio"]:checked {
    box-shadow: inset 0 0 0 5px var(--color-kumo-brand);
  }

  input[type="checkbox"]:disabled, input[type="radio"]:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  input[type="checkbox"].switch {
    background: var(--color-kumo-fill);
    width: 2rem;
    height: 1.125rem;
    box-shadow: inset 0 0 0 1px var(--color-kumo-line);
    border-radius: 999px;
    place-content: center start;
    padding: 0 2px;
    transition: background-color .15s;
  }

  input[type="checkbox"].switch:before {
    content: "";
    background: #fff;
    border-radius: 999px;
    width: .875rem;
    height: .875rem;
    transition: transform .15s;
    box-shadow: 0 1px 2px #0000004d;
  }

  input[type="checkbox"].switch:checked {
    background: var(--color-kumo-brand);
    box-shadow: none;
  }

  input[type="checkbox"].switch:checked:before {
    transform: translateX(.875rem);
  }

  fieldset {
    min-width: 0;
  }

  summary {
    cursor: pointer;
    font-weight: 500;
  }

  [hidden] {
    display: none !important;
  }

  .error, [aria-invalid="true"] {
    color: var(--text-color-kumo-danger);
  }

  input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"] {
    box-shadow: 0 0 0 1px var(--color-kumo-danger);
  }
}

@layer components {
  :where(.kumo-layer-card) {
    border-radius: var(--radius-lg);
    background-color: var(--color-kumo-base);
    --tw-shadow: 0 1px 2px 0 var(--tw-shadow-color, #0000000d);
    --tw-ring-shadow: var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    --tw-ring-color: var(--color-kumo-line);
    overflow: hidden;
  }

  :where(.kumo-layer-card:has( > [data-kumo-layer-section])) {
    background-color: var(--color-kumo-elevated);
    width: 100%;
    font-size: var(--text-base);
    line-height: var(--tw-leading, var(--text-base--line-height));
    --tw-shadow: 0 0 #0000;
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
    --tw-ring-color: var(--color-kumo-hairline);
    flex-direction: column;
    display: flex;
  }
}

@layer utilities {
  .sr-only {
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    position: absolute;
    overflow: hidden;
  }

  .absolute {
    position: absolute;
  }

  .relative {
    position: relative;
  }

  .inset-0 {
    inset: 0;
  }

  .-inset-x-1 {
    inset-inline: calc(var(--spacing) * -1);
  }

  .-inset-y-1 {
    inset-block: calc(var(--spacing) * -1);
  }

  .top-0 {
    top: 0;
  }

  .right-0 {
    right: 0;
  }

  .bottom-0 {
    bottom: 0;
  }

  .left-0 {
    left: 0;
  }

  .container {
    width: 100%;
  }

  @media (min-width: 40rem) {
    .container {
      max-width: 40rem;
    }
  }

  @media (min-width: 48rem) {
    .container {
      max-width: 48rem;
    }
  }

  @media (min-width: 64rem) {
    .container {
      max-width: 64rem;
    }
  }

  @media (min-width: 80rem) {
    .container {
      max-width: 80rem;
    }
  }

  @media (min-width: 96rem) {
    .container {
      max-width: 96rem;
    }
  }

  .ml-1\\.5 {
    margin-left: calc(var(--spacing) * 1.5);
  }

  .block {
    display: block;
  }

  .contents {
    display: contents;
  }

  .flex {
    display: flex;
  }

  .inline {
    display: inline;
  }

  .inline-flex {
    display: inline-flex;
  }

  .table {
    display: table;
  }

  .size-1\\.75 {
    width: calc(var(--spacing) * 1.75);
    height: calc(var(--spacing) * 1.75);
  }

  .size-3\\.5 {
    width: calc(var(--spacing) * 3.5);
    height: calc(var(--spacing) * 3.5);
  }

  .size-4 {
    width: calc(var(--spacing) * 4);
    height: calc(var(--spacing) * 4);
  }

  .size-4\\.5 {
    width: calc(var(--spacing) * 4.5);
    height: calc(var(--spacing) * 4.5);
  }

  .size-5 {
    width: calc(var(--spacing) * 5);
    height: calc(var(--spacing) * 5);
  }

  .size-6\\.5 {
    width: calc(var(--spacing) * 6.5);
    height: calc(var(--spacing) * 6.5);
  }

  .size-9 {
    width: calc(var(--spacing) * 9);
    height: calc(var(--spacing) * 9);
  }

  .size-10 {
    width: calc(var(--spacing) * 10);
    height: calc(var(--spacing) * 10);
  }

  .h-2 {
    height: calc(var(--spacing) * 2);
  }

  .h-5 {
    height: calc(var(--spacing) * 5);
  }

  .h-6\\.5 {
    height: calc(var(--spacing) * 6.5);
  }

  .h-9 {
    height: calc(var(--spacing) * 9);
  }

  .h-10 {
    height: calc(var(--spacing) * 10);
  }

  .h-\\[1\\.25em\\] {
    height: 1.25em;
  }

  .h-\\[1\\.375em\\] {
    height: 1.375em;
  }

  .h-lh {
    height: 1lh;
  }

  .h-px {
    height: 1px;
  }

  .w-\\(--skeleton-width\\) {
    width: var(--skeleton-width);
  }

  .w-3 {
    width: calc(var(--spacing) * 3);
  }

  .w-48 {
    width: calc(var(--spacing) * 48);
  }

  .w-fit {
    width: fit-content;
  }

  .w-full {
    width: 100%;
  }

  .w-max {
    width: max-content;
  }

  .w-px {
    width: 1px;
  }

  .min-w-0 {
    min-width: 0;
  }

  .flex-1 {
    flex: 1;
  }

  .flex-none {
    flex: none;
  }

  .shrink-0 {
    flex-shrink: 0;
  }

  .transform {
    transform: var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, );
  }

  .cursor-not-allowed {
    cursor: not-allowed;
  }

  .cursor-pointer {
    cursor: pointer;
  }

  .flex-col {
    flex-direction: column;
  }

  .flex-wrap {
    flex-wrap: wrap;
  }

  .items-baseline {
    align-items: baseline;
  }

  .items-center {
    align-items: center;
  }

  .items-start {
    align-items: flex-start;
  }

  .justify-between {
    justify-content: space-between;
  }

  .justify-center {
    justify-content: center;
  }

  .gap-0\\.5 {
    gap: calc(var(--spacing) * .5);
  }

  .gap-1 {
    gap: var(--spacing);
  }

  .gap-1\\.5 {
    gap: calc(var(--spacing) * 1.5);
  }

  .gap-2 {
    gap: calc(var(--spacing) * 2);
  }

  .gap-3 {
    gap: calc(var(--spacing) * 3);
  }

  .gap-x-1\\.5 {
    column-gap: calc(var(--spacing) * 1.5);
  }

  .justify-self-start {
    justify-self: flex-start;
  }

  .overflow-hidden {
    overflow: hidden;
  }

  .rounded-\\[inherit\\] {
    border-radius: inherit;
  }

  .rounded-full {
    border-radius: 2147483647px;
  }

  .rounded-lg {
    border-radius: var(--radius-lg);
  }

  .rounded-md {
    border-radius: var(--radius-md);
  }

  .rounded-sm {
    border-radius: var(--radius-sm);
  }

  .border {
    border-style: var(--tw-border-style);
    border-width: 1px;
  }

  .border-0 {
    border-style: var(--tw-border-style);
    border-width: 0;
  }

  .border-dashed {
    --tw-border-style: dashed;
    border-style: dashed;
  }

  .border-kumo-brand {
    border-color: var(--color-kumo-brand);
  }

  .border-kumo-fill {
    border-color: var(--color-kumo-fill);
  }

  .border-kumo-interact {
    border-color: var(--color-kumo-interact);
  }

  .bg-\\(--kumo-button-emphasis-bg\\) {
    background-color: var(--kumo-button-emphasis-bg);
  }

  .bg-kumo-badge-blue {
    background-color: var(--color-kumo-badge-blue);
  }

  .bg-kumo-badge-green {
    background-color: var(--color-kumo-badge-green);
  }

  .bg-kumo-badge-inverted {
    background-color: var(--color-kumo-badge-inverted);
  }

  .bg-kumo-badge-neutral {
    background-color: var(--color-kumo-badge-neutral);
  }

  .bg-kumo-badge-orange {
    background-color: var(--color-kumo-badge-orange);
  }

  .bg-kumo-badge-purple {
    background-color: var(--color-kumo-badge-purple);
  }

  .bg-kumo-badge-red {
    background-color: var(--color-kumo-badge-red);
  }

  .bg-kumo-badge-secondary {
    background-color: var(--color-kumo-badge-secondary);
  }

  .bg-kumo-badge-teal {
    background-color: var(--color-kumo-badge-teal);
  }

  .bg-kumo-badge-teal-subtle {
    background-color: var(--color-kumo-badge-teal-subtle);
  }

  .bg-kumo-base {
    background-color: var(--color-kumo-base);
  }

  .bg-kumo-contrast\\/5 {
    background-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-975, oklch(8.5% 0 0)), var(--color-kumo-neutral-25, oklch(98.5% 0 0))) 5%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .bg-kumo-contrast\\/5 {
      background-color: color-mix(in oklab, var(--color-kumo-contrast) 5%, transparent);
    }
  }

  .bg-kumo-danger-tint {
    background-color: var(--color-kumo-danger-tint);
  }

  .bg-kumo-fill {
    background-color: var(--color-kumo-fill);
  }

  .bg-kumo-info-tint {
    background-color: var(--color-kumo-info-tint);
  }

  .bg-kumo-recessed {
    background-color: var(--color-kumo-recessed);
  }

  .bg-kumo-success {
    background-color: var(--color-kumo-success);
  }

  .bg-kumo-success-tint {
    background-color: var(--color-kumo-success-tint);
  }

  .bg-kumo-warning-tint {
    background-color: var(--color-kumo-warning-tint);
  }

  .bg-transparent {
    background-color: #0000;
  }

  .bg-linear-to-b {
    --tw-gradient-position: to bottom;
  }

  @supports (background-image: linear-gradient(in lab, red, red)) {
    .bg-linear-to-b {
      --tw-gradient-position: to bottom in oklab;
    }
  }

  .bg-linear-to-b {
    background-image: linear-gradient(var(--tw-gradient-stops));
  }

  .bg-linear-to-r {
    --tw-gradient-position: to right;
  }

  @supports (background-image: linear-gradient(in lab, red, red)) {
    .bg-linear-to-r {
      --tw-gradient-position: to right in oklab;
    }
  }

  .bg-linear-to-r {
    background-image: linear-gradient(var(--tw-gradient-stops));
  }

  .from-\\(--kumo-button-emphasis-gradient-start\\) {
    --tw-gradient-from: var(--kumo-button-emphasis-gradient-start);
    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  }

  .from-transparent {
    --tw-gradient-from: transparent;
    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  }

  .via-kumo-contrast\\/8 {
    --tw-gradient-via: color-mix(in srgb, light-dark(var(--color-kumo-neutral-975, oklch(8.5% 0 0)), var(--color-kumo-neutral-25, oklch(98.5% 0 0))) 8%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .via-kumo-contrast\\/8 {
      --tw-gradient-via: color-mix(in oklab, var(--color-kumo-contrast) 8%, transparent);
    }
  }

  .via-kumo-contrast\\/8 {
    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);
    --tw-gradient-stops: var(--tw-gradient-via-stops);
  }

  .to-\\(--kumo-button-emphasis-gradient-end\\) {
    --tw-gradient-to: var(--kumo-button-emphasis-gradient-end);
    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  }

  .to-transparent {
    --tw-gradient-to: transparent;
    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
  }

  .fill-kumo-danger {
    fill: var(--color-kumo-danger);
  }

  .fill-kumo-info {
    fill: var(--color-kumo-info);
  }

  .fill-kumo-interact {
    fill: var(--color-kumo-interact);
  }

  .fill-kumo-warning {
    fill: var(--color-kumo-warning);
  }

  .p-0 {
    padding: 0;
  }

  .px-1\\.5 {
    padding-inline: calc(var(--spacing) * 1.5);
  }

  .px-2 {
    padding-inline: calc(var(--spacing) * 2);
  }

  .px-3 {
    padding-inline: calc(var(--spacing) * 3);
  }

  .px-4 {
    padding-inline: calc(var(--spacing) * 4);
  }

  .py-0\\.5 {
    padding-block: calc(var(--spacing) * .5);
  }

  .py-2 {
    padding-block: calc(var(--spacing) * 2);
  }

  .py-3 {
    padding-block: calc(var(--spacing) * 3);
  }

  .pt-px {
    padding-top: 1px;
  }

  .pl-1 {
    padding-left: var(--spacing);
  }

  .pl-1\\.5 {
    padding-left: calc(var(--spacing) * 1.5);
  }

  .pl-2\\.5 {
    padding-left: calc(var(--spacing) * 2.5);
  }

  .pl-3\\.5 {
    padding-left: calc(var(--spacing) * 3.5);
  }

  .text-base {
    font-size: var(--text-base);
    line-height: var(--tw-leading, var(--text-base--line-height));
  }

  .text-sm {
    font-size: var(--text-sm);
    line-height: var(--tw-leading, var(--text-sm--line-height));
  }

  .text-xs {
    font-size: var(--text-xs);
    line-height: var(--tw-leading, var(--text-xs--line-height));
  }

  .text-xs\\/4 {
    font-size: var(--text-xs);
    line-height: calc(var(--spacing) * 4);
  }

  .leading-5 {
    --tw-leading: calc(var(--spacing) * 5);
    line-height: calc(var(--spacing) * 5);
  }

  .leading-snug {
    --tw-leading: var(--leading-snug);
    line-height: var(--leading-snug);
  }

  .font-medium {
    --tw-font-weight: var(--font-weight-medium);
    font-weight: var(--font-weight-medium);
  }

  .whitespace-nowrap {
    white-space: nowrap;
  }

  .\\!text-kumo-danger {
    color: var(--text-color-kumo-danger) !important;
  }

  .\\!text-kumo-default {
    color: var(--text-color-kumo-default) !important;
  }

  .\\!text-white {
    color: var(--color-white) !important;
  }

  .text-black {
    color: var(--color-black);
  }

  .text-inherit {
    color: inherit;
  }

  .text-kumo-badge-inverted {
    color: var(--text-color-kumo-badge-inverted);
  }

  .text-kumo-badge-neutral-subtle {
    color: var(--text-color-kumo-badge-neutral-subtle);
  }

  .text-kumo-badge-teal-subtle {
    color: var(--text-color-kumo-badge-teal-subtle);
  }

  .text-kumo-danger {
    color: var(--text-color-kumo-danger);
  }

  .text-kumo-default {
    color: var(--text-color-kumo-default);
  }

  .text-kumo-default\\/70 {
    color: color-mix(in srgb, light-dark(var(--color-neutral-900, oklch(21% .006 285.885)), var(--color-neutral-100, oklch(97% 0 0))) 70%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .text-kumo-default\\/70 {
      color: color-mix(in oklab, var(--text-color-kumo-default) 70%, transparent);
    }
  }

  .text-kumo-info {
    color: var(--text-color-kumo-info);
  }

  .text-kumo-link {
    color: var(--text-color-kumo-link);
  }

  .text-kumo-success {
    color: var(--text-color-kumo-success);
  }

  .text-kumo-warning {
    color: var(--text-color-kumo-warning);
  }

  .text-white {
    color: var(--color-white);
  }

  .no-underline\\! {
    text-decoration-line: none !important;
  }

  .opacity-50 {
    opacity: .5;
  }

  .shadow {
    --tw-shadow: 0 1px 3px 0 var(--tw-shadow-color, #0000001a), 0 1px 2px -1px var(--tw-shadow-color, #0000001a);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .shadow-\\[inset_0_1px_0_0_var\\(--kumo-button-emphasis-bg\\)\\] {
    --tw-shadow: inset 0 1px 0 0 var(--tw-shadow-color, var(--kumo-button-emphasis-bg));
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .shadow-none {
    --tw-shadow: 0 0 #0000;
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .shadow-xs {
    --tw-shadow: 0 1px 2px 0 var(--tw-shadow-color, #0000000d);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .ring {
    --tw-ring-shadow: var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .ring-\\(--kumo-button-emphasis-ring\\) {
    --tw-ring-color: var(--kumo-button-emphasis-ring);
  }

  .ring-kumo-danger\\/50 {
    --tw-ring-color: color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 50%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .ring-kumo-danger\\/50 {
      --tw-ring-color: color-mix(in oklab, var(--color-kumo-danger) 50%, transparent);
    }
  }

  .ring-kumo-focus\\/20 {
    --tw-ring-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-950, oklch(15% 0 0)), var(--color-kumo-neutral-150, oklch(93.5% 0 0))) 20%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .ring-kumo-focus\\/20 {
      --tw-ring-color: color-mix(in oklab, var(--color-kumo-focus) 20%, transparent);
    }
  }

  .ring-kumo-hairline {
    --tw-ring-color: var(--color-kumo-hairline);
  }

  .ring-kumo-info\\/50 {
    --tw-ring-color: color-mix(in srgb, light-dark(var(--color-blue-500, oklch(68.5% .169 237.323)), var(--color-blue-500, oklch(68.5% .169 237.323))) 50%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .ring-kumo-info\\/50 {
      --tw-ring-color: color-mix(in oklab, var(--color-kumo-info) 50%, transparent);
    }
  }

  .ring-kumo-line {
    --tw-ring-color: var(--color-kumo-line);
  }

  .ring-kumo-warning\\/50 {
    --tw-ring-color: light-dark(#fa890080, #db680980);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .ring-kumo-warning\\/50 {
      --tw-ring-color: color-mix(in oklab, var(--color-kumo-warning) 50%, transparent);
    }
  }

  .outline {
    outline-style: var(--tw-outline-style);
    outline-width: 1px;
  }

  .transition-colors {
    transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
    transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));
    transition-duration: var(--tw-duration, var(--default-transition-duration));
  }

  .select-none {
    -webkit-user-select: none;
    user-select: none;
  }

  .select-text {
    -webkit-user-select: text;
    user-select: text;
  }

  @media (hover: hover) {
    :is(:where(.group):hover .group-hover\\:from-\\(--kumo-button-emphasis-bg\\)) {
      --tw-gradient-from: var(--kumo-button-emphasis-bg);
      --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));
    }

    .hover\\:bg-kumo-contrast\\/10:hover {
      background-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-975, oklch(8.5% 0 0)), var(--color-kumo-neutral-25, oklch(98.5% 0 0))) 10%, transparent);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:bg-kumo-contrast\\/10:hover {
        background-color: color-mix(in oklab, var(--color-kumo-contrast) 10%, transparent);
      }
    }

    .hover\\:bg-kumo-danger\\/10:hover {
      background-color: color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 10%, transparent);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:bg-kumo-danger\\/10:hover {
        background-color: color-mix(in oklab, var(--color-kumo-danger) 10%, transparent);
      }
    }

    .hover\\:bg-kumo-info\\/10:hover {
      background-color: color-mix(in srgb, light-dark(var(--color-blue-500, oklch(68.5% .169 237.323)), var(--color-blue-500, oklch(68.5% .169 237.323))) 10%, transparent);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:bg-kumo-info\\/10:hover {
        background-color: color-mix(in oklab, var(--color-kumo-info) 10%, transparent);
      }
    }

    .hover\\:bg-kumo-tint:hover {
      background-color: var(--color-kumo-tint);
    }

    .hover\\:bg-kumo-warning\\/10:hover {
      background-color: light-dark(#fa89001a, #db68091a);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:bg-kumo-warning\\/10:hover {
        background-color: color-mix(in oklab, var(--color-kumo-warning) 10%, transparent);
      }
    }

    .hover\\:\\!text-inherit:hover {
      color: inherit !important;
    }

    .hover\\:\\!ring-kumo-danger\\/50:hover {
      --tw-ring-color: color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 50%, transparent) !important;
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:\\!ring-kumo-danger\\/50:hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-danger) 50%, transparent) !important;
      }
    }

    .hover\\:\\!ring-kumo-focus\\/20:hover {
      --tw-ring-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-950, oklch(15% 0 0)), var(--color-kumo-neutral-150, oklch(93.5% 0 0))) 20%, transparent) !important;
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:\\!ring-kumo-focus\\/20:hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-focus) 20%, transparent) !important;
      }
    }

    .hover\\:\\!ring-kumo-info\\/50:hover {
      --tw-ring-color: color-mix(in srgb, light-dark(var(--color-blue-500, oklch(68.5% .169 237.323)), var(--color-blue-500, oklch(68.5% .169 237.323))) 50%, transparent) !important;
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:\\!ring-kumo-info\\/50:hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-info) 50%, transparent) !important;
      }
    }

    .hover\\:\\!ring-kumo-warning\\/50:hover {
      --tw-ring-color: light-dark(#fa890080, #db680980) !important;
    }

    @supports (color: color-mix(in lab, red, red)) {
      .hover\\:\\!ring-kumo-warning\\/50:hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-warning) 50%, transparent) !important;
      }
    }

    .not-disabled\\:hover\\:bg-kumo-tint:not(:disabled):hover {
      background-color: var(--color-kumo-tint);
    }

    .not-disabled\\:hover\\:\\!text-kumo-danger:not(:disabled):hover {
      color: var(--text-color-kumo-danger) !important;
    }

    .not-disabled\\:hover\\:text-kumo-strong:not(:disabled):hover {
      color: var(--text-color-kumo-strong);
    }

    .not-disabled\\:hover\\:ring-kumo-danger\\/30:not(:disabled):hover {
      --tw-ring-color: color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 30%, transparent);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .not-disabled\\:hover\\:ring-kumo-danger\\/30:not(:disabled):hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-danger) 30%, transparent);
      }
    }

    .not-disabled\\:hover\\:ring-kumo-focus\\/25:not(:disabled):hover {
      --tw-ring-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-950, oklch(15% 0 0)), var(--color-kumo-neutral-150, oklch(93.5% 0 0))) 25%, transparent);
    }

    @supports (color: color-mix(in lab, red, red)) {
      .not-disabled\\:hover\\:ring-kumo-focus\\/25:not(:disabled):hover {
        --tw-ring-color: color-mix(in oklab, var(--color-kumo-focus) 25%, transparent);
      }
    }
  }

  .focus\\:ring-\\(--kumo-button-emphasis-ring\\):focus {
    --tw-ring-color: var(--kumo-button-emphasis-ring);
  }

  .focus\\:ring-kumo-focus\\/50:focus {
    --tw-ring-color: color-mix(in srgb, light-dark(var(--color-kumo-neutral-950, oklch(15% 0 0)), var(--color-kumo-neutral-150, oklch(93.5% 0 0))) 50%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .focus\\:ring-kumo-focus\\/50:focus {
      --tw-ring-color: color-mix(in oklab, var(--color-kumo-focus) 50%, transparent);
    }
  }

  .focus\\:outline-hidden:focus {
    --tw-outline-style: none;
    outline-style: none;
  }

  @media (forced-colors: active) {
    .focus\\:outline-hidden:focus {
      outline-offset: 2px;
      outline: 2px solid #0000;
    }
  }

  .focus-visible\\:ring-2:focus-visible {
    --tw-ring-shadow: var(--tw-ring-inset, ) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  .focus-visible\\:ring-\\(--kumo-button-emphasis-ring\\):focus-visible {
    --tw-ring-color: var(--kumo-button-emphasis-ring);
  }

  .focus-visible\\:ring-kumo-brand:focus-visible {
    --tw-ring-color: var(--color-kumo-brand);
  }

  .active\\:ring-\\(--kumo-button-emphasis-ring\\):active {
    --tw-ring-color: var(--kumo-button-emphasis-ring);
  }

  .disabled\\:cursor-not-allowed:disabled {
    cursor: not-allowed;
  }

  .disabled\\:bg-kumo-base\\/50:disabled {
    background-color: color-mix(in srgb, light-dark(var(--color-white, #fff), var(--color-kumo-neutral-925, oklch(17% 0 0))) 50%, transparent);
  }

  @supports (color: color-mix(in lab, red, red)) {
    .disabled\\:bg-kumo-base\\/50:disabled {
      background-color: color-mix(in oklab, var(--color-kumo-base) 50%, transparent);
    }
  }

  .disabled\\:\\!text-kumo-danger\\/70:disabled {
    color: color-mix(in srgb, light-dark(var(--color-red-700, oklch(50.5% .213 27.518)), var(--color-red-400, oklch(70.4% .191 22.216))) 70%, transparent) !important;
  }

  @supports (color: color-mix(in lab, red, red)) {
    .disabled\\:\\!text-kumo-danger\\/70:disabled {
      color: color-mix(in oklab, var(--text-color-kumo-danger) 70%, transparent) !important;
    }
  }

  .disabled\\:\\!text-kumo-default\\/70:disabled {
    color: color-mix(in srgb, light-dark(var(--color-neutral-900, oklch(21% .006 285.885)), var(--color-neutral-100, oklch(97% 0 0))) 70%, transparent) !important;
  }

  @supports (color: color-mix(in lab, red, red)) {
    .disabled\\:\\!text-kumo-default\\/70:disabled {
      color: color-mix(in oklab, var(--text-color-kumo-default) 70%, transparent) !important;
    }
  }

  .disabled\\:text-kumo-subtle:disabled {
    color: var(--text-color-kumo-subtle);
  }

  .disabled\\:opacity-50:disabled {
    opacity: .5;
  }

  .data-\\[state\\=open\\]\\:bg-kumo-base[data-state="open"] {
    background-color: var(--color-kumo-base);
  }

  @media (prefers-reduced-motion: reduce) {
    .motion-reduce\\:animate-none {
      animation: none;
    }
  }

  .\\[\\&_\\[data-kumo-component\\=Link\\]\\]\\:inline [data-kumo-component="Link"] {
    display: inline;
  }

  .\\[\\&\\>svg\\]\\:size-3 > svg {
    width: calc(var(--spacing) * 3);
    height: calc(var(--spacing) * 3);
  }

  a:hover .\\[a\\:hover_\\&\\]\\:ring {
    --tw-ring-shadow: var(--tw-ring-inset, ) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
  }

  a:hover .\\[a\\:hover_\\&\\]\\:ring-current {
    --tw-ring-color: currentcolor;
  }
}

:root {
  --svelte-orange: oklch(63.85% .1991 34.99);
}

:where(a[href], button, input[type="button"], input[type="checkbox"], input[type="radio"], input[type="submit"], input[type="reset"], label[for], select, summary, [role="button"], [role="link"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"]):where([data-kumo-component], [data-kumo-part]):where(:not(:disabled)):where(:not([disabled])):where(:not([aria-disabled="true"])):where(:not([data-disabled])) {
  cursor: pointer;
}

@property --fade-left-n {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}

@property --fade-right-n {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}

@keyframes scroll-fade-x-left {
  from {
    --fade-left-n: 0;
  }

  to {
    --fade-left-n: 1;
  }
}

@keyframes scroll-fade-x-right {
  from {
    --fade-right-n: 1;
  }

  to {
    --fade-right-n: 0;
  }
}

@supports (animation-timeline: scroll()) {
  [data-overflowing] {
    -webkit-mask-image: linear-gradient(var(--scroll-fade-direction, to right), transparent, white calc(var(--fade-left-n) * var(--scroll-fade-width, 3rem)), white calc(100% - var(--fade-right-n) * var(--scroll-fade-width, 3rem)), transparent);
    -webkit-mask-image: linear-gradient(var(--scroll-fade-direction, to right), transparent, white calc(var(--fade-left-n) * var(--scroll-fade-width, 3rem)), white calc(100% - var(--fade-right-n) * var(--scroll-fade-width, 3rem)), transparent);
    mask-image: linear-gradient(var(--scroll-fade-direction, to right), transparent, white calc(var(--fade-left-n) * var(--scroll-fade-width, 3rem)), white calc(100% - var(--fade-right-n) * var(--scroll-fade-width, 3rem)), transparent);
    animation-name: scroll-fade-x-left, scroll-fade-x-right;
    animation-timing-function: linear, linear;
    animation-timeline: scroll(self x);
    animation-range: 0 var(--scroll-fade-range, 3rem), calc(100% - var(--scroll-fade-range, 3rem)) 100%;
    animation-fill-mode: both;
  }
}

.kumo-tabs-list {
  overscroll-behavior-x: contain;
}

.kumo-tabs-list:dir(rtl) {
  --scroll-fade-direction: to left;
}

@supports (animation-timeline: scroll()) {
  .kumo-tabs-list {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .kumo-tabs-list::-webkit-scrollbar {
    display: none;
  }
}

.kmp-root {
  --kmp-more: #d6393f;
  --kmp-less: #0e93c9;
  --kmp-indoor: #8a56e8;
  --kmp-heat: #f47230;
  --kmp-price: #00b894;
  --kmp-ink-muted: var(--secondary-text-color, #666);
  --kmp-outdoor: var(--kmp-ink-muted);
  --kmp-grid: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --kmp-grid: color-mix(in srgb,
    var(--primary-text-color, #212121) 9%,
    transparent);
  }
}

.kmp-root {
  --kmp-axis: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --kmp-axis: color-mix(in srgb,
    var(--primary-text-color, #212121) 24%,
    transparent);
  }
}

.kmp-root {
  --color-kumo-canvas: var(--primary-background-color, #fafafa);
  --color-kumo-base: var(--card-background-color, #fff);
  --color-kumo-control: var(--card-background-color, #fff);
  --color-kumo-elevated: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-elevated: color-mix(in srgb,
    var(--primary-text-color, #212121) 3%,
    var(--card-background-color, #fff));
  }
}

.kmp-root {
  --color-kumo-recessed: var(--secondary-background-color, #e5e5e5);
  --color-kumo-tint: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-tint: color-mix(in srgb,
    var(--primary-text-color, #212121) 6%,
    var(--card-background-color, #fff));
  }
}

.kmp-root {
  --color-kumo-fill: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-fill: color-mix(in srgb,
    var(--primary-text-color, #212121) 9%,
    var(--card-background-color, #fff));
  }
}

.kmp-root {
  --color-kumo-brand: var(--primary-color, #03a9f4);
  --color-kumo-brand-hover: var(--primary-color, #03a9f4);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-brand-hover: color-mix(in oklch,
    var(--primary-color, #03a9f4),
    black 12%);
  }
}

.kmp-root {
  --color-kumo-line: var(--divider-color, #0000001f);
  --color-kumo-hairline: var(--divider-color, #0000001f);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-hairline: color-mix(in srgb,
    var(--divider-color, #0000001f) 70%,
    transparent);
  }
}

.kmp-root {
  --color-kumo-focus: var(--primary-color, #03a9f4);
  --color-kumo-danger: var(--error-color, #db4437);
  --color-kumo-danger-tint: var(--error-color, #db4437);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-danger-tint: color-mix(in srgb,
    var(--error-color, #db4437) 12%,
    transparent);
  }
}

.kmp-root {
  --color-kumo-warning: var(--warning-color, #ffa600);
  --color-kumo-warning-tint: var(--warning-color, #ffa600);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-warning-tint: color-mix(in srgb,
    var(--warning-color, #ffa600) 12%,
    transparent);
  }
}

.kmp-root {
  --color-kumo-success: var(--success-color, #43a047);
  --color-kumo-success-tint: var(--success-color, #43a047);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-success-tint: color-mix(in srgb,
    var(--success-color, #43a047) 14%,
    transparent);
  }
}

.kmp-root {
  --color-kumo-info: var(--info-color, #039be5);
  --color-kumo-info-tint: var(--info-color, #039be5);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --color-kumo-info-tint: color-mix(in srgb,
    var(--info-color, #039be5) 12%,
    transparent);
  }
}

.kmp-root {
  --text-color-kumo-default: var(--primary-text-color, #212121);
  --text-color-kumo-strong: var(--primary-text-color, #212121);
  --text-color-kumo-subtle: var(--secondary-text-color, #727272);
  --text-color-kumo-inverse: var(--text-primary-color, #fff);
  --text-color-kumo-brand: var(--primary-color, #03a9f4);
  --text-color-kumo-link: var(--primary-color, #03a9f4);
  --text-color-kumo-danger: var(--error-color, #db4437);
  --text-color-kumo-warning: var(--warning-color, #ffa600);
  --text-color-kumo-success: var(--success-color, #43a047);
  --text-color-kumo-info: var(--info-color, #039be5);
  display: contents;
}

@media (prefers-reduced-motion: reduce) {
  *, :before, :after {
    transition-duration: .01ms !important;
    animation-duration: .01ms !important;
  }
}

.kmp-root[data-mode="dark"] {
  --kmp-more: #ec4f52;
  --kmp-less: #147cbb;
  --kmp-indoor: #a586ec;
  --kmp-heat: #e76624;
  --kmp-price: #00a888;
}

@media (forced-colors: active) {
  .kmp-root {
    --kmp-more: CanvasText;
    --kmp-less: Highlight;
    --kmp-indoor: CanvasText;
    --kmp-heat: CanvasText;
    --kmp-price: CanvasText;
  }
}

.kmp-app {
  background: var(--color-kumo-canvas);
  font-variant-numeric: tabular-nums;
  min-height: 100vh;
}

.kmp-toolbar {
  z-index: 3;
  min-height: var(--header-height, 56px);
  background: var(--app-header-background-color, var(--primary-color, #03a9f4));
  color: var(--app-header-text-color, var(--text-primary-color, #fff));
  border-bottom: var(--app-header-border-bottom, none);
  align-items: center;
  gap: .75rem;
  padding: 0 1rem 0 .25rem;
  display: flex;
  position: sticky;
  top: 0;
}

.kmp-toolbar h1 {
  color: inherit;
  flex: auto;
  margin-left: .5rem;
  font-size: 1.25rem;
  font-weight: 400;
}

main {
  max-width: 72rem;
  margin: 0 auto;
  padding: 1.5rem 1.5rem 6rem;
}

.kmp-bar {
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: .75rem 1.5rem;
  margin-bottom: 1.75rem;
  display: flex;
}

nav {
  background: var(--color-kumo-recessed);
  box-shadow: inset 0 0 0 1px var(--color-kumo-hairline);
  border-radius: .625rem;
  gap: 2px;
  padding: 3px;
  display: inline-flex;
}

nav button, nav button:not([data-kumo-part]) {
  min-height: 2rem;
  box-shadow: none;
  color: var(--text-color-kumo-subtle);
  background: none;
  border-radius: .5rem;
  padding: 0 .875rem;
}

nav button:not(:disabled):hover {
  color: var(--text-color-kumo-default);
  background: none;
}

nav button[aria-current="page"], nav button[aria-current="page"]:not(:disabled):hover {
  background: var(--color-kumo-base);
  color: var(--text-color-kumo-strong);
  box-shadow: 0 0 0 1px var(--color-kumo-line), 0 1px 2px #00000014;
}

.kmp-entry {
  color: var(--text-color-kumo-subtle);
  align-items: center;
  gap: .5rem;
  display: flex;
}

.kmp-state {
  min-height: 40vh;
  color: var(--text-color-kumo-subtle);
  text-align: center;
  place-items: center;
  gap: .75rem;
  display: grid;
}

.kmp-hero {
  max-width: 44rem;
  margin-bottom: 2rem;
}

.kmp-hero p {
  color: var(--text-color-kumo-strong);
  letter-spacing: -.01em;
  overflow-wrap: normal;
  margin: 0;
  font-size: clamp(1.25rem, 1rem + 1.1vw, 1.75rem);
  line-height: 1.35;
}

.kmp-hero p + p {
  color: var(--text-color-kumo-subtle);
  letter-spacing: 0;
  margin-top: .5rem;
  font-size: 1.0625rem;
}

.kmp-value {
  white-space: nowrap;
  font-weight: 600;
}

.kmp-value.mark {
  text-underline-offset: .22em;
  -webkit-text-decoration-skip-ink: none;
  text-decoration-skip-ink: none;
  text-decoration-line: underline;
  text-decoration-thickness: 3px;
}

.kmp-value[data-series="more"] {
  -webkit-text-decoration-color: var(--kmp-more);
  -webkit-text-decoration-color: var(--kmp-more);
  text-decoration-color: var(--kmp-more);
}

.kmp-value[data-series="less"] {
  -webkit-text-decoration-color: var(--kmp-less);
  -webkit-text-decoration-color: var(--kmp-less);
  text-decoration-color: var(--kmp-less);
}

.kmp-value[data-series="measured"] {
  -webkit-text-decoration-color: var(--kmp-ink-muted);
  -webkit-text-decoration-color: var(--kmp-ink-muted);
  text-decoration-color: var(--kmp-ink-muted);
  text-decoration-style: dashed;
  text-decoration-thickness: 2px;
}

.kmp-value[data-series="indoor"] {
  -webkit-text-decoration-color: var(--kmp-indoor);
  -webkit-text-decoration-color: var(--kmp-indoor);
  text-decoration-color: var(--kmp-indoor);
}

.kmp-facts {
  flex-wrap: wrap;
  gap: .5rem 2rem;
  margin: 0 0 1.25rem;
  display: flex;
}

.kmp-facts div {
  flex-direction: column;
  display: flex;
}

.kmp-facts dt {
  color: var(--text-color-kumo-subtle);
  font-size: .8125rem;
}

.kmp-facts dd {
  color: var(--text-color-kumo-strong);
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
}

.kmp-facts .kmp-solved {
  color: var(--text-color-kumo-subtle);
  align-self: flex-end;
  margin-left: auto;
  font-size: .8125rem;
}

.kmp-checklist {
  max-width: 40rem;
}

.kmp-checklist h2 {
  color: var(--text-color-kumo-strong);
  letter-spacing: -.01em;
  margin: 0;
  font-size: clamp(1.25rem, 1rem + 1.1vw, 1.75rem);
  font-weight: 400;
  line-height: 1.35;
}

.kmp-checklist-intro {
  color: var(--text-color-kumo-subtle);
  margin: .5rem 0 2rem;
  font-size: 1.0625rem;
}

.kmp-checklist ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

.kmp-checklist li {
  grid-template-columns: 1.5rem minmax(0, 1fr);
  column-gap: 1rem;
  padding-bottom: 1.75rem;
  display: grid;
  position: relative;
}

.kmp-checklist li:last-child {
  padding-bottom: 0;
}

.kmp-checklist li:not(:last-child):before {
  background: var(--kmp-grid);
  content: "";
  border-radius: 1px;
  width: 2px;
  position: absolute;
  top: 1.875rem;
  bottom: .375rem;
  left: calc(.75rem - 1px);
}

.kmp-checklist li[data-phase="done"]:not(:last-child):before {
  background: var(--color-kumo-success);
}

.kmp-marker {
  box-sizing: border-box;
  border: 2px solid var(--kmp-axis);
  background: var(--color-kumo-canvas);
  width: 1.5rem;
  height: 1.5rem;
  color: var(--text-color-kumo-inverse);
  border-radius: 50%;
  place-items: center;
  display: grid;
}

.kmp-marker svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2px;
  stroke-linecap: round;
  stroke-linejoin: round;
  width: 1rem;
  height: 1rem;
}

[data-phase="done"] .kmp-marker {
  border-color: var(--color-kumo-success);
  background: var(--color-kumo-success);
}

[data-phase="current"] .kmp-marker {
  border-color: var(--color-kumo-brand);
}

[data-phase="current"] .kmp-marker:after {
  background: var(--color-kumo-brand);
  content: "";
  border-radius: 50%;
  width: .5rem;
  height: .5rem;
  animation: 1.6s ease-in-out infinite kmp-waiting;
}

[data-phase="failed"] .kmp-marker {
  border-color: var(--color-kumo-danger);
  background: var(--color-kumo-danger-tint);
  color: var(--text-color-kumo-danger);
}

[data-phase="pending"] .kmp-marker {
  border-color: var(--kmp-grid);
}

.kmp-setup fieldset {
  border: 0;
  min-width: 0;
  margin: 0;
  padding: 0;
}

.kmp-setup legend {
  padding: 0;
}

.kmp-setup .kmp-step .kmp-step-hint {
  max-width: 34rem;
}

.kmp-setup-search {
  width: 100%;
  margin-top: .875rem;
}

.kmp-picker {
  border: 1px solid var(--color-kumo-line);
  background: var(--color-kumo-base);
  border-radius: .5rem;
  max-height: 18rem;
  margin-top: .75rem;
  overflow-y: auto;
}

.kmp-option {
  border-bottom: 1px solid var(--color-kumo-hairline);
  cursor: pointer;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: .75rem;
  padding: .625rem .875rem;
  display: grid;
}

.kmp-option:last-child {
  border-bottom: 0;
}

.kmp-option:hover {
  background: var(--color-kumo-tint);
}

.kmp-option:has(input:checked) {
  background: light-dark(#056dff1a, #005ce31a);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-option:has(input:checked) {
    background: color-mix(in srgb, var(--color-kumo-brand) 10%, transparent);
  }
}

.kmp-option:has(input:focus-visible) {
  outline: 2px solid var(--color-kumo-focus);
  outline-offset: -2px;
}

.kmp-option-text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}

.kmp-option-text small {
  color: var(--text-color-kumo-subtle);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .8125rem;
  overflow: hidden;
}

.kmp-option .kmp-value {
  font-variant-numeric: tabular-nums;
}

.kmp-option .kmp-value.missing {
  color: var(--text-color-kumo-subtle);
  font-weight: 400;
}

.kmp-choice {
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: .75rem;
  margin-top: .5rem;
  display: grid;
}

.kmp-picker-empty {
  color: var(--text-color-kumo-subtle);
  margin: 0;
  padding: .875rem;
}

.kmp-setup-loading {
  place-items: center;
  min-height: 10rem;
  display: grid;
}

.kmp-setup-actions {
  flex-wrap: wrap;
  align-items: center;
  gap: .75rem 1rem;
  margin: 2rem 0 0 2.5rem;
  display: flex;
}

.kmp-setup-actions p {
  margin: 0;
}

@keyframes kmp-waiting {
  50% {
    opacity: .35;
    transform: scale(.6);
  }
}

.kmp-step p {
  margin: 0;
}

.kmp-step .kmp-step-label {
  min-height: 1.5rem;
  color: var(--text-color-kumo-strong);
  flex-wrap: wrap;
  align-items: baseline;
  gap: .25rem .75rem;
  font-size: 1rem;
  font-weight: 500;
  display: flex;
}

[data-phase="pending"] .kmp-step .kmp-step-label {
  color: var(--text-color-kumo-subtle);
  font-weight: 400;
}

.kmp-step .kmp-step-sensor {
  color: var(--text-color-kumo-subtle);
  font-size: .8125rem;
}

.kmp-step .kmp-step-detail {
  color: var(--text-color-kumo-default);
  margin-top: .375rem;
}

[data-phase="failed"] .kmp-step .kmp-step-detail {
  color: var(--text-color-kumo-danger);
}

.kmp-step .kmp-step-hint {
  color: var(--text-color-kumo-subtle);
  margin-top: .25rem;
  font-size: .875rem;
}

@media (forced-colors: active) {
  .kmp-marker, [data-phase="current"] .kmp-marker:after {
    color: canvastext;
    background: canvas;
    border-color: canvastext;
  }

  [data-phase="current"] .kmp-marker:after {
    background: canvastext;
  }
}

.kmp-chart {
  background: var(--color-kumo-base);
  box-shadow: 0 0 0 1px var(--color-kumo-hairline);
  touch-action: pan-y;
  border-radius: .75rem;
  padding: 1.25rem 1.25rem .75rem;
  position: relative;
}

.kmp-chart:focus-visible {
  outline: 2px solid var(--color-kumo-focus);
  outline-offset: 2px;
}

.kmp-chart-head {
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: .25rem 1rem;
  margin-bottom: .75rem;
  display: flex;
}

.kmp-chart-head h2 {
  font-size: 1rem;
}

.kmp-chart-head small {
  font-size: .8125rem;
}

.kmp-panel + .kmp-panel {
  margin-top: .875rem;
}

.kmp-panel-head {
  padding-left: var(--kmp-gutter, 3rem);
  flex-wrap: wrap;
  align-items: baseline;
  gap: .125rem 1rem;
  display: flex;
}

.kmp-panel-head h3 {
  margin-right: auto;
  font-size: .8125rem;
  font-weight: 600;
}

.kmp-legend {
  color: var(--text-color-kumo-subtle);
  flex-wrap: wrap;
  gap: .125rem .875rem;
  margin: 0;
  padding: 0;
  font-size: .75rem;
  list-style: none;
  display: flex;
}

.kmp-legend li {
  align-items: center;
  gap: .375rem;
  display: inline-flex;
}

.kmp-key {
  border-top: 2px solid;
  width: 1rem;
  display: inline-block;
}

.kmp-key.dashed {
  border-top-style: dashed;
}

.kmp-key.dotted {
  border-top-style: dotted;
}

.kmp-key.area {
  background: currentColor;
  height: .5rem;
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-key.area {
    background: color-mix(in srgb, currentColor 20%, transparent);
  }
}

.kmp-key.none {
  border-top-color: #0000;
}

.kmp-key.block {
  background: currentColor;
  border: 0;
  border-radius: 2px;
  height: .625rem;
}

.kmp-panel svg {
  display: block;
  overflow: visible;
}

.kmp-panel svg text {
  fill: var(--text-color-kumo-subtle);
  font-size: 11px;
}

.kmp-note {
  padding-left: var(--kmp-gutter, 3rem);
  color: var(--text-color-kumo-subtle);
  margin: .375rem 0 0;
  font-size: .8125rem;
}

.kmp-tooltip {
  z-index: 2;
  background: var(--color-kumo-base);
  min-width: 13rem;
  box-shadow: 0 0 0 1px var(--color-kumo-line), 0 6px 16px #00000024;
  pointer-events: none;
  border-radius: .5rem;
  padding: .625rem .75rem;
  font-size: .8125rem;
  position: absolute;
}

.kmp-tooltip strong {
  margin-bottom: .375rem;
  font-weight: 600;
  display: block;
}

.kmp-tooltip dl {
  grid-template-columns: auto 1fr;
  gap: .25rem .75rem;
  margin: 0;
  display: grid;
}

.kmp-tooltip dt {
  color: var(--text-color-kumo-strong);
  text-align: right;
  font-weight: 600;
}

.kmp-tooltip dd {
  color: var(--text-color-kumo-subtle);
  align-items: center;
  gap: .375rem;
  margin: 0;
  display: flex;
}

.kmp-table {
  margin-top: 1rem;
}

.kmp-table summary {
  color: var(--text-color-kumo-link);
  font-size: .875rem;
  display: inline-block;
}

.kmp-table-scroll {
  max-height: 24rem;
  box-shadow: 0 0 0 1px var(--color-kumo-hairline);
  border-radius: .5rem;
  margin-top: .75rem;
  overflow: auto;
}

.kmp-table table {
  border-collapse: collapse;
  width: 100%;
  font-size: .8125rem;
}

.kmp-table th, .kmp-table td {
  text-align: right;
  white-space: nowrap;
  padding: .375rem .75rem;
}

.kmp-table th:first-child, .kmp-table td:first-child {
  text-align: left;
}

.kmp-table thead th {
  background: var(--color-kumo-elevated);
  font-weight: 600;
  position: sticky;
  top: 0;
}

.kmp-table tbody tr:nth-child(2n) {
  background: var(--color-kumo-elevated);
}

.kmp-settings {
  grid-template-columns: 11rem minmax(0, 1fr);
  align-items: start;
  gap: 2.5rem;
  display: grid;
}

.kmp-toc {
  top: calc(var(--header-height, 56px) + 1.5rem);
  flex-direction: column;
  gap: .125rem;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  position: sticky;
}

.kmp-toc button, .kmp-toc button:not([data-kumo-part]) {
  width: 100%;
  min-height: 2rem;
  box-shadow: none;
  color: var(--text-color-kumo-subtle);
  text-align: left;
  background: none;
  border-radius: .375rem;
  justify-content: flex-start;
  padding: 0 .625rem;
  font-weight: 400;
}

.kmp-toc button:not(:disabled):hover {
  background: var(--color-kumo-tint);
  color: var(--text-color-kumo-default);
}

.kmp-group {
  scroll-margin-top: calc(var(--header-height, 56px) + 1rem);
  padding-bottom: 2rem;
}

.kmp-group + .kmp-group {
  border-top: 1px solid var(--color-kumo-hairline);
  padding-top: 2rem;
}

.kmp-group > header {
  margin-bottom: 1.25rem;
}

.kmp-group > header p {
  max-width: 38rem;
  color: var(--text-color-kumo-subtle);
  margin: .25rem 0 0;
}

.kmp-fields {
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.25rem 1.5rem;
  display: grid;
}

.kmp-field {
  border-left: 2px solid #0000;
  flex-direction: column;
  gap: .375rem;
  min-width: 0;
  padding-left: .75rem;
  display: flex;
}

.kmp-field.changed {
  border-left-color: var(--color-kumo-brand);
}

.kmp-field.wide {
  grid-column: 1 / -1;
}

.kmp-field small {
  font-size: .8125rem;
  line-height: 1.4;
}

.kmp-input {
  background: var(--color-kumo-control);
  max-width: 14rem;
  box-shadow: 0 0 0 1px var(--color-kumo-line);
  border-radius: .5rem;
  align-items: stretch;
  display: flex;
}

.kmp-input:focus-within {
  box-shadow: 0 0 0 2px var(--color-kumo-focus);
}

.kmp-input input:not([type="checkbox"]) {
  width: 100%;
  box-shadow: none;
  font-variant-numeric: tabular-nums;
  background: none;
  flex: auto;
}

.kmp-input input:focus-visible {
  outline: none;
}

.kmp-input span {
  color: var(--text-color-kumo-subtle);
  white-space: nowrap;
  align-items: center;
  padding: 0 .75rem 0 .25rem;
  display: flex;
}

.kmp-field.invalid .kmp-input {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}

.kmp-toggle {
  align-items: flex-start;
  gap: .75rem;
  display: flex;
}

.kmp-toggle input {
  margin-top: .125rem;
}

.kmp-toggle span {
  flex-direction: column;
  gap: .25rem;
  display: flex;
}

.kmp-curve {
  background: var(--color-kumo-base);
  max-width: 30rem;
  box-shadow: 0 0 0 1px var(--color-kumo-hairline);
  border-radius: .75rem;
  grid-column: 1 / -1;
  padding: 1rem;
}

.kmp-curve h3 {
  margin-bottom: .5rem;
  font-size: .8125rem;
}

.kmp-curve svg text {
  fill: var(--text-color-kumo-subtle);
  font-size: 11px;
}

.kmp-savebar {
  z-index: 4;
  background: var(--color-kumo-base);
  box-shadow: 0 0 0 1px var(--color-kumo-line), 0 8px 24px #00000029;
  border-radius: .75rem;
  flex-wrap: wrap;
  align-items: center;
  gap: .75rem;
  padding: .625rem .625rem .625rem 1rem;
  display: flex;
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
}

.kmp-savebar p {
  margin: 0;
  font-weight: 500;
}

.kmp-savebar .error {
  flex-basis: 100%;
  font-size: .8125rem;
}

@media (max-width: 760px) {
  main {
    padding: 1rem 1rem 7rem;
  }

  .kmp-settings {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }

  .kmp-toc {
    display: none;
  }

  .kmp-chart {
    padding: 1rem .75rem .5rem;
  }

  .kmp-facts .kmp-solved {
    flex-basis: 100%;
    margin-left: 0;
  }

  .kmp-savebar {
    bottom: 1rem;
    left: 1rem;
    right: 1rem;
  }
}

.kmp-footnote {
  max-width: 44rem;
  margin-top: 2rem;
}

.kmp-plot {
  position: relative;
}

.kmp-plot .kmp-tooltip {
  top: 1.5rem;
}

@property --tw-rotate-x {
  syntax: "*";
  inherits: false
}

@property --tw-rotate-y {
  syntax: "*";
  inherits: false
}

@property --tw-rotate-z {
  syntax: "*";
  inherits: false
}

@property --tw-skew-x {
  syntax: "*";
  inherits: false
}

@property --tw-skew-y {
  syntax: "*";
  inherits: false
}

@property --tw-border-style {
  syntax: "*";
  inherits: false;
  initial-value: solid;
}

@property --tw-gradient-position {
  syntax: "*";
  inherits: false
}

@property --tw-gradient-from {
  syntax: "<color>";
  inherits: false;
  initial-value: #0000;
}

@property --tw-gradient-via {
  syntax: "<color>";
  inherits: false;
  initial-value: #0000;
}

@property --tw-gradient-to {
  syntax: "<color>";
  inherits: false;
  initial-value: #0000;
}

@property --tw-gradient-stops {
  syntax: "*";
  inherits: false
}

@property --tw-gradient-via-stops {
  syntax: "*";
  inherits: false
}

@property --tw-gradient-from-position {
  syntax: "<length-percentage>";
  inherits: false;
  initial-value: 0%;
}

@property --tw-gradient-via-position {
  syntax: "<length-percentage>";
  inherits: false;
  initial-value: 50%;
}

@property --tw-gradient-to-position {
  syntax: "<length-percentage>";
  inherits: false;
  initial-value: 100%;
}

@property --tw-leading {
  syntax: "*";
  inherits: false
}

@property --tw-font-weight {
  syntax: "*";
  inherits: false
}

@property --tw-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}

@property --tw-shadow-color {
  syntax: "*";
  inherits: false
}

@property --tw-shadow-alpha {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 100%;
}

@property --tw-inset-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}

@property --tw-inset-shadow-color {
  syntax: "*";
  inherits: false
}

@property --tw-inset-shadow-alpha {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 100%;
}

@property --tw-ring-color {
  syntax: "*";
  inherits: false
}

@property --tw-ring-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}

@property --tw-inset-ring-color {
  syntax: "*";
  inherits: false
}

@property --tw-inset-ring-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}

@property --tw-ring-inset {
  syntax: "*";
  inherits: false
}

@property --tw-ring-offset-width {
  syntax: "<length>";
  inherits: false;
  initial-value: 0;
}

@property --tw-ring-offset-color {
  syntax: "*";
  inherits: false;
  initial-value: #fff;
}

@property --tw-ring-offset-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}

@property --tw-outline-style {
  syntax: "*";
  inherits: false;
  initial-value: solid;
}
`;

// custom_components/kompromiss/frontend/src/lib/session.ts
function hasMessage(cause) {
  return (
    typeof cause === "object" &&
    cause !== null &&
    "message" in cause &&
    typeof cause.message === "string"
  );
}
function describeError(cause) {
  return hasMessage(cause) ? cause.message : String(cause);
}
var PanelSession = class {
  state = writable({
    status: "loading",
    entries: [],
    selected: null,
    snapshot: null,
    error: null,
  });
  connection = null;
  unsubscribe = null;
  generation = 0;
  async connect(connection) {
    if (connection === this.connection) {
      return;
    }
    this.connection = connection;
    await this.load();
  }
  async load() {
    const connection = this.connection;
    if (!connection) {
      return;
    }
    try {
      const entries = await connection.sendMessagePromise({
        type: "kompromiss/entries",
      });
      let selected = null;
      this.state.update((current) => {
        selected = entries.some((entry) => entry.entry_id === current.selected)
          ? current.selected
          : (entries[0]?.entry_id ?? null);
        return {
          ...current,
          entries,
          selected,
          status: selected ? current.status : "empty",
          error: null,
        };
      });
      if (selected) {
        await this.subscribe(selected);
      }
    } catch (cause) {
      this.fail(cause);
    }
  }
  async select(entryId) {
    this.state.update((current) => ({
      ...current,
      selected: entryId,
      snapshot: null,
      status: "loading",
    }));
    await this.subscribe(entryId);
  }
  async save(changes) {
    const connection = this.connection;
    let entryId = null;
    this.state.update((current) => {
      entryId = current.selected;
      return current;
    });
    if (!connection || !entryId) {
      throw new Error("Not connected");
    }
    const result = await connection.sendMessagePromise({
      type: "kompromiss/save_settings",
      entry_id: entryId,
      settings: changes,
    });
    if (result.saved) {
      this.state.update((current) =>
        current.snapshot
          ? {
              ...current,
              snapshot: { ...current.snapshot, settings: result.settings },
            }
          : current,
      );
    }
    return result;
  }
  async temperatureSensors() {
    if (!this.connection) {
      throw new Error("Not connected");
    }
    return this.connection.sendMessagePromise({
      type: "kompromiss/temperature_sensors",
    });
  }
  async saveSensors(outdoor, indoor) {
    const connection = this.connection;
    const entryId = get2(this.state).selected;
    if (!connection || !entryId) {
      throw new Error("Not connected");
    }
    return connection.sendMessagePromise({
      type: "kompromiss/save_sensors",
      entry_id: entryId,
      outdoor,
      indoor,
    });
  }
  async dispose() {
    this.generation++;
    this.connection = null;
    await this.release();
  }
  async subscribe(entryId) {
    const connection = this.connection;
    const generation = ++this.generation;
    await this.release();
    if (!connection) {
      return;
    }
    try {
      const unsubscribe = await connection.subscribeMessage(
        (snapshot2) => {
          if (generation !== this.generation) {
            return;
          }
          this.state.update((current) => ({
            ...current,
            snapshot: snapshot2,
            status: "ready",
            error: null,
          }));
        },
        { type: "kompromiss/subscribe", entry_id: entryId },
      );
      if (generation === this.generation) {
        this.unsubscribe = unsubscribe;
      } else {
        await unsubscribe();
      }
    } catch (cause) {
      this.fail(cause);
    }
  }
  async release() {
    const unsubscribe = this.unsubscribe;
    this.unsubscribe = null;
    if (unsubscribe) {
      await unsubscribe().catch(() => {});
    }
  }
  fail(cause) {
    this.state.update((current) => ({
      ...current,
      status: "error",
      error: describeError(cause),
    }));
  }
};

// custom_components/kompromiss/frontend/src/kompromiss-panel.ts
function registerStyleProperties() {
  const id = "kompromiss-style-properties";
  if (document.getElementById(id)) {
    return;
  }
  const properties = app_default.match(/@property\s+[\w-]+\s*\{[^}]*\}/g);
  if (!properties) {
    return;
  }
  const style = document.createElement("style");
  style.id = id;
  style.textContent = properties.join("\n");
  document.head.append(style);
}
var KompromissPanel = class extends HTMLElement {
  hassStore = writable(null);
  narrowStore = writable(false);
  session = null;
  component;
  current = null;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  set hass(value) {
    this.current = value;
    this.hassStore.set(value);
    if (this.session && value?.connection) {
      void this.session.connect(value.connection);
    }
  }
  set narrow(value) {
    this.narrowStore.set(value);
  }
  connectedCallback() {
    if (this.component) {
      return;
    }
    registerStyleProperties();
    const style = document.createElement("style");
    style.textContent = app_default;
    this.shadowRoot.append(style);
    this.session = new PanelSession();
    this.component = mount(App, {
      target: this.shadowRoot,
      props: {
        hass: this.hassStore,
        narrow: this.narrowStore,
        session: this.session,
      },
    });
    if (this.current?.connection) {
      void this.session.connect(this.current.connection);
    }
  }
  disconnectedCallback() {
    void this.session?.dispose();
    this.session = null;
    if (this.component) {
      void unmount(this.component);
      this.component = void 0;
    }
    this.shadowRoot.replaceChildren();
  }
};
if (!customElements.get("kompromiss-panel")) {
  customElements.define("kompromiss-panel", KompromissPanel);
}
export { KompromissPanel };
