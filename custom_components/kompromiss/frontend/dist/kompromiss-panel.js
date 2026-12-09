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
  var resolve3;
  var reject;
  var promise3 = new Promise((res, rej) => {
    resolve3 = res;
    reject = rej;
  });
  return { promise: promise3, resolve: resolve3, reject };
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
function get_parent_context(context3) {
  let parent = context3.p;
  while (parent !== null && parent.c === null) {
    parent = parent.p;
  }
  return parent?.c ?? null;
}
function get_or_init_context_map(context3, name) {
  if (context3 === null) {
    lifecycle_outside_component(name);
  }
  return (context3.c ??= new Map(get_parent_context(context3) || void 0));
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/context.js
var component_context = null;
function set_component_context(context3) {
  component_context = context3;
}
var dev_stack = null;
function set_dev_stack(stack2) {
  dev_stack = stack2;
}
var dev_current_component_function = null;
function set_dev_current_component_function(fn2) {
  dev_current_component_function = fn2;
}
function getContext(key2) {
  const context_map = get_or_init_context_map(component_context, "getContext");
  const result2 =
    /** @type {T} */
    context_map.get(key2);
  return result2;
}
function setContext(key2, context3) {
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
  context_map.set(key2, context3);
  return context3;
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
  var context3 =
    /** @type {ComponentContext} */
    component_context;
  var effects = context3.e;
  if (effects !== null) {
    context3.e = null;
    for (var fn2 of effects) {
      create_user_effect(fn2);
    }
  }
  if (component2 !== void 0) {
    context3.x = component2;
  }
  context3.i = true;
  component_context = context3.p;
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
function flatten(blockers, sync4, async2, fn2) {
  const d = is_runes() ? derived : derived_safe_equal;
  var pending2 = blockers.filter((b) => !b.settled);
  var deriveds = sync4.map(d);
  if (dev_fallback_default) {
    deriveds.forEach((d2, i) => {
      d2.label = sync4[i]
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
  unskip_effect(effect2, callback3 = (e) => this.schedule(e)) {
    var tracked = this.#skipped_branches.get(effect2);
    if (tracked) {
      this.#skipped_branches.delete(effect2);
      for (var e of tracked.d) {
        set_signal_status(e, DIRTY);
        callback3(e);
      }
      for (e of tracked.m) {
        set_signal_status(e, MAYBE_DIRTY);
        callback3(e);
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
      for (const root17 of this.#resolve()) {
        try {
          this.#traverse(root17, effects, render_effects);
        } catch (e) {
          reset_all(root17);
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
  #traverse(root17, effects, render_effects) {
    root17.f ^= CLEAN;
    var effect2 = root17.first;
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
          for (var root17 of batch.#resolve()) {
            batch.#traverse(root17, [], []);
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
      for (const [stack2, update3] of source2.updated ?? []) {
        var entry = updates.get(stack2);
        if (!entry) {
          entry = { error: update3.error, count: 0 };
          updates.set(stack2, entry);
        }
        entry.count += update3.count;
      }
    }
    for (const update3 of updates.values()) {
      if (update3.error) {
        console.error(update3.error);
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
  var context3 = effect2.ctx;
  while (context3 !== null) {
    component_stack += `
${indent}in ${context3.function?.[FILENAME].split("/").pop()}`;
    context3 = context3.p;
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
    var context3 =
      /** @type {ComponentContext} */
      component_context;
    (context3.e ??= []).push(fn2);
  } else {
    return create_user_effect(fn2);
  }
}
function create_user_effect(fn2) {
  return create_effect(EFFECT | USER_EFFECT, fn2);
}
function user_pre_effect(fn2) {
  validate_effect("$effect.pre");
  if (dev_fallback_default) {
    define_property(fn2, "name", {
      value: "$effect.pre",
    });
  }
  return create_effect(RENDER_EFFECT | USER_EFFECT, fn2);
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
function effect(fn2) {
  return create_effect(EFFECT, fn2);
}
function async_effect(fn2) {
  return create_effect(ASYNC | EFFECT_PRESERVED, fn2);
}
function render_effect(fn2, flags2 = 0) {
  return create_effect(RENDER_EFFECT | flags2, fn2);
}
function template_effect(fn2, sync4 = [], async2 = [], blockers = []) {
  flatten(blockers, sync4, async2, (values) => {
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
function managed(fn2, flags2 = 0) {
  var effect2 = create_effect(MANAGED_EFFECT | flags2, fn2);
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
function pause_effect(effect2, callback3, destroy = true) {
  var transitions = [];
  effect2.f |= PAUSED;
  pause_children(effect2, transitions, true);
  var fn2 = () => {
    if (destroy) destroy_effect(effect2);
    if (callback3) callback3();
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
  root17 = true,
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
      if (root17) {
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
      var root17 =
        /** @type {Element} */
        get_first_child(fragment);
      if (is_fragment) {
        node = document.createDocumentFragment();
        while (get_first_child(root17)) {
          node.appendChild(
            /** @type {TemplateNode} */
            get_first_child(root17),
          );
        }
      } else {
        node = /** @type {Element} */ get_first_child(root17);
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
  {
    target,
    anchor,
    props = {},
    events,
    context: context3,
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
        if (context3) ctx.c = context3;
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
  var marker2;
  if (hydrating) {
    marker2 = hydrate_node;
    hydrate_next();
  }
  var branches = new BranchManager(node);
  var flags2 = elseif ? EFFECT_TRANSPARENT : 0;
  function update_branch(key2, fn3) {
    if (hydrating) {
      var data = read_hydration_instruction(
        /** @type {TemplateNode} */
        marker2,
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function snippet(node, get_snippet, ...args2) {
  var branches = new BranchManager(node);
  block(() => {
    const snippet2 = get_snippet() ?? null;
    if (dev_fallback_default && snippet2 == null) {
      invalid_snippet();
    }
    branches.ensure(
      snippet2,
      snippet2 && ((anchor) => snippet2(anchor, ...args2)),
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
  var fn2 = void 0;
  var e;
  managed(() => {
    if (fn2 !== (fn2 = get_fn())) {
      if (e) {
        destroy_effect(e);
        e = null;
      }
      if (fn2) {
        e = branch(() => {
          effect(() =>
            /** @type {(node: Element) => void} */
            fn2(node),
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

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function set_selected(option2, selected) {
  if (selected) {
    if (!option2.hasAttribute("selected")) option2.setAttribute("selected", "");
  } else {
    option2.removeAttribute("selected");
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
  for (var option2 of select.options) {
    var option_value = get_option_value(option2);
    set_selected(
      option2,
      multiple
        ? /** @type {any[]} */
          values.includes(option_value)
        : is(option_value, value),
    );
  }
  if (!preserve) return;
  if (selected !== null) {
    for (option2 of select.options) {
      var was_selected = selected.has(option2);
      if (option2.selected !== was_selected) option2.selected = was_selected;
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
    for (var option2 of select.options) {
      option2.selected = value.includes(get_option_value(option2));
    }
    return;
  }
  for (option2 of select.options) {
    var option_value = get_option_value(option2);
    if (is(option_value, value)) {
      option2.selected = true;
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
function get_option_value(option2) {
  if ("__value" in option2) {
    return option2.__value;
  } else {
    return option2.value;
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
  fn2,
  sync4 = [],
  async2 = [],
  blockers = [],
  css_hash,
  should_remove_defaults = false,
  skip_warning = false,
) {
  flatten(blockers, sync4, async2, (values) => {
    var prev = void 0;
    var effects = {};
    var is_select = element2.nodeName === SELECT_TAG;
    var inited = false;
    managed(() => {
      var next2 = fn2(...values.map(get));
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
      for (let symbol4 of Object.getOwnPropertySymbols(effects)) {
        if (!next2[symbol4]) destroy_effect(effects[symbol4]);
      }
      for (let symbol4 of Object.getOwnPropertySymbols(next2)) {
        var n = next2[symbol4];
        if (
          symbol4.description === ATTACHMENT_KEY &&
          (!prev || n !== prev[symbol4])
        ) {
          if (effects[symbol4]) destroy_effect(effects[symbol4]);
          effects[symbol4] = branch(() => attach(element2, () => n));
        }
        current[symbol4] = n;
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
function bind_value(input, get4, set2 = get4) {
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
    if (value !== (value = get4())) {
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
    (untrack(get4) == null && input.value)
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
    var value = get4();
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
  update3,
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
          update3(element_or_component, ...parts);
          if (
            old_parts &&
            is_bound_this(get_value(...old_parts), element_or_component)
          ) {
            update3(null, ...old_parts);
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
          update3(null, ...parts);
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
  function update3(fn2) {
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
      stop = start(set2, update3) || noop;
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
  return { set: set2, update: update3, subscribe };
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
  $on(event2, callback3) {
    this.#events[event2] = this.#events[event2] || [];
    const cb = (...args2) => callback3.call(this, ...args2);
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
function onMount(fn2) {
  if (component_context === null) {
    lifecycle_outside_component("onMount");
  }
  if (legacy_mode_flag && component_context.l !== null) {
    init_update_callbacks(component_context).m.push(fn2);
  } else {
    user_effect(() => {
      const cleanup = untrack(fn2);
      if (typeof cleanup === "function")
        return (
          /** @type {() => void} */
          cleanup
        );
    });
  }
}
function init_update_callbacks(context3) {
  var l =
    /** @type {ComponentContextLegacy} */
    context3.l;
  return (l.u ??= { a: [], b: [], m: [] });
}

// node_modules/.pnpm/svelte@5.57.2_@typescript-eslint+types@8.68.0/node_modules/svelte/src/store/index-client.js
function fromStore(store) {
  let value =
    /** @type {V} */
    void 0;
  const subscribe = createSubscriber((update3) => {
    let ran = false;
    const unsubscribe = store.subscribe((v) => {
      value = v;
      if (ran) update3();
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
    const fn2 = validatorImpls && validatorImpls[name];
    if (!fn2) throw new Error("cn: missing validator " + name);
    return fn2;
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
  const internSpan = (map8, input, s, e, imp, make10) => {
    const h = (fnv(input, s, e) ^ (imp ? 2654435769 : 0)) | 0;
    let bucket = map8.get(h);
    if (bucket !== void 0)
      outer: for (let b = 0; b < bucket.length; b++) {
        const en = bucket[b];
        if (en.imp !== imp || en.k.length !== e - s) continue;
        for (let i = 0; i < en.k.length; i++)
          if (en.k.charCodeAt(i) !== input.charCodeAt(s + i)) continue outer;
        return en.id;
      }
    else map8.set(h, (bucket = []));
    const k = input.slice(s, e);
    const id = make10(k);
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
      const result2 = [];
      let segment = [];
      for (const mod of mods)
        if (mod.charCodeAt(0) === 91 || orderSensitive.has(mod)) {
          if (segment.length) {
            result2.push(...segment.sort());
            segment = [];
          }
          result2.push(mod);
        } else segment.push(mod);
      if (segment.length) result2.push(...segment.sort());
      canonical = result2.join(":");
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
  const resolveAt2 = (input, bs, endPos, nodeAt, ckptAt) => {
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
        gid = resolveAt2(input, bs, postfixEnd, slashNode, slashCkpt);
        if (gid !== EXTERNAL && gid < GROUP_COUNT2 && postfixLookupSet[gid]) {
          const gidFull = resolveAt2(input, bs, be, endNode, ckptTop);
          if (gidFull !== EXTERNAL && gidFull !== gid) {
            gid = gidFull;
            hasPostfix = false;
          }
        } else if (gid === EXTERNAL) {
          gid = resolveAt2(input, bs, be, endNode, ckptTop);
          hasPostfix = false;
        }
      } else gid = resolveAt2(input, bs, be, endNode, ckptTop);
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
  let cache2 = /* @__PURE__ */ Object.create(null);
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
    let merged = cache2[input];
    if (merged !== void 0) return merged;
    const hash3 = spanHash(input, 0, input.length);
    const slot2 = (hash3 & 16383) + doorBase;
    const wasSeen =
      door[slot2] === (hash3 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash3 ^ (doorEpoch - 1));
    if (wasSeen) {
      merged = prevCache[input];
      if (merged !== void 0) {
        cache2[input] = merged;
        return merged;
      }
    }
    merged = mergeClassList(input);
    if (wasSeen) {
      cache2[input] = merged;
      if (++cacheCount > cacheSize) {
        cacheCount = 0;
        prevCache = cache2;
        cache2 = /* @__PURE__ */ Object.create(null);
        rotateDoor();
      }
    } else {
      door[slot2] = hash3 ^ doorEpoch;
      if (++doorMarks > DOOR_SIZE) rotateDoor();
    }
    return merged;
  };
  const mergeCachedMap = (input) => {
    let merged = cacheMap.get(input);
    if (merged !== void 0) return merged;
    const hash3 = spanHash(input, 0, input.length);
    const slot2 = (hash3 & 16383) + doorBase;
    const wasSeen =
      door[slot2] === (hash3 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash3 ^ (doorEpoch - 1));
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
      door[slot2] = hash3 ^ doorEpoch;
      if (++doorMarks > DOOR_SIZE) rotateDoor();
    }
    return merged;
  };
  const seenBefore = (input) => {
    const hash3 = spanHash(input, 0, input.length);
    const slot2 = (hash3 & 16383) + doorBase;
    if (
      door[slot2] === (hash3 ^ doorEpoch) ||
      door[slot2 ^ DOOR_SIZE] === (hash3 ^ (doorEpoch - 1))
    )
      return true;
    door[slot2] = hash3 ^ doorEpoch;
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
  const merge3 = function () {
    return arguments.length === 1 && typeof arguments[0] === "string"
      ? mergeString(arguments[0])
      : mergeString(twJoin.apply(null, arguments));
  };
  return {
    merge: merge3,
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
var joinArgs = (args2, clsxMode) => {
  let s = "";
  for (let i = 0; i < args2.length; i++) {
    const a = args2[i];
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
  const churnLookup = (key2, own, join2) => {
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
    const merged = mergeString(join2 ? own + " " + key2 : key2);
    const slot2 =
      churnKey[way0] === ""
        ? way0
        : way0 | (churnKey[way0 | 1] === "" ? 1 : churnTick++ & 1);
    churnKey[slot2] = key2;
    churnOwn[slot2] = own;
    churnVal[slot2] = merged;
    return merged;
  };
  const match32 = (e, v0, v1, v2) => {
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
        if (pred !== null && match32(pred, v0, v1, v2)) {
          lastHit = pred;
          return pred.r;
        }
        if (lh2 !== pred && match32(lh2, v0, v1, v2)) return lh2.r;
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
function setBannerActionContext(context3) {
  setContext(BANNER_ACTION_CONTEXT, context3);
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
          disabled: get(rendersAsButton) ? disabled() || loading2() : void 0,
          "aria-busy": loading2() || void 0,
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
                if (loading2()) $$render(consequent);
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
                if (loading2()) $$render(consequent_4);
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
    loading2 = prop($$props, "loading", 3, false),
    componentName = prop($$props, "componentName", 3, "Button"),
    rest = rest_props($$props, rest_excludes3);
  let classes = user_derived(() =>
    cn(
      buttonVariants({ variant: variant(), size: size(), shape: shape() }),
      shape() === "base" &&
        $$props.children &&
        ($$props.icon || loading2()) &&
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
    () => !$$props.href || disabled() || loading2(),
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
                ($$props.href || disabled() || loading2())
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
function linear(domain, range2) {
  const [d0, d1] = domain;
  const [r0, r1] = range2;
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
var MINUTE = 6e4;
function recordedPoints(states) {
  return (states ?? []).map(({ s, lu }) => {
    const value = Number(s);
    return {
      time: lu * 1e3,
      value: s.trim() !== "" && Number.isFinite(value) ? value : null,
    };
  });
}
function recordedSegments(points, from, until, width = MINUTE) {
  const result2 = [];
  let index2 = 0;
  for (
    let slot2 = Math.floor(from / width) * width;
    slot2 < until;
    slot2 += width
  ) {
    const start = Math.max(slot2, from);
    const end = Math.min(slot2 + width, until);
    while (index2 + 1 < points.length && points[index2 + 1].time <= start) {
      index2++;
    }
    let sum2 = 0;
    let covered = 0;
    for (let at = index2; at < points.length && points[at].time < end; at++) {
      const point = points[at];
      const held =
        Math.min(points[at + 1]?.time ?? until, end) -
        Math.max(point.time, start);
      if (point.value === null || held <= 0) {
        continue;
      }
      sum2 += point.value * held;
      covered += held;
    }
    result2.push({
      start,
      end,
      value:
        covered > 0 && covered >= (end - start) / 2 ? sum2 / covered : null,
    });
  }
  return result2;
}
function priceSegments(prices, windowStart, windowEnd) {
  const result2 = [];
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
    result2.push({
      start: Math.max(start, windowStart),
      end: Math.min(end, windowEnd),
      value: point.price,
    });
  }
  return result2;
}
function adjustment(offset) {
  return offset === null ? null : 0 - offset;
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
function gapArea(upper, lower, x, y) {
  let path = "";
  let run4 = [];
  const close2 = () => {
    if (run4.length > 1) {
      const forward = run4.map((point) => `${point.px},${point.top}`);
      const back = run4
        .toReversed()
        .map((point) => `${point.px},${point.bottom}`);
      path += `M${[...forward, ...back].join("L")}Z`;
    }
    run4 = [];
  };
  for (const [index2, item] of upper.entries()) {
    const other = lower[index2];
    if (
      item.value === null ||
      other?.value === null ||
      other === void 0 ||
      other.start !== item.start
    ) {
      close2();
      continue;
    }
    run4.push({
      px: x((item.start + item.end) / 2).toFixed(1),
      top: y(item.value).toFixed(1),
      bottom: y(other.value).toFixed(1),
    });
  }
  close2();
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
var HOUR = 36e5;
function iso(time) {
  return new Date(time).toISOString();
}
function timeline(history, plan, lead, pastHours) {
  const now = Date.parse(plan[0]?.start ?? "");
  const from = now - pastHours * HOUR;
  const steps = [];
  if (pastHours > 0 && Number.isFinite(now)) {
    for (const row of history) {
      const start = Math.max(Date.parse(row.start), from);
      const end = Math.min(Date.parse(row.end), now);
      if (!(end > start)) {
        continue;
      }
      steps.push({
        start: iso(start),
        end: iso(end),
        indoor: row.indoor,
        heat: row.heat,
        simulated_outdoor: row.told,
        offset:
          row.told === null || row.outdoor === null
            ? null
            : row.told - row.outdoor,
        outdoor: row.outdoor,
        emitter: null,
        supply: row.supply_expected ?? null,
        supply_measured: row.supply ?? null,
        supply_setpoint: row.setpoint ?? null,
        past: true,
        predicted: row.predicted[String(lead)] ?? null,
        price: row.price,
        paused: row.paused,
      });
    }
  }
  for (const step of plan) {
    steps.push({
      ...step,
      past: false,
      predicted: null,
      price: null,
      paused: false,
      supply_measured: null,
      supply_setpoint: null,
    });
  }
  return steps;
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
function formatHeat(value, locale) {
  return value === null || value === void 0
    ? "\u2013"
    : `${formatNumber(value, locale, 0)}\xA0%`;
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
function formatCountdown(milliseconds) {
  const total = Math.max(Math.ceil(milliseconds / 1e3), 0);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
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
  `<rect y="0" fill="var(--kmp-past)"></rect><line y1="0" stroke="var(--kmp-axis)" stroke-dasharray="2 2"></line>`,
  1,
);
var root_52 = from_html(`<li><span class="kmp-key"></span> </li>`);
var root_62 = from_svg(`<rect></rect>`);
var root_72 = from_html(
  `<figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <ul class="kmp-legend"><!> <li><span class="kmp-key dashed"></span> </li> <li><span class="kmp-key"></span> </li> <li><span class="kmp-key area"></span> </li> <li><span class="kmp-key area"></span> </li></ul></figcaption> <svg aria-hidden="true"><!><!><!><path fill="none" stroke="var(--kmp-outdoor)" stroke-width="2" stroke-linejoin="round"></path><path fill="none" stroke="var(--kmp-outdoor)" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"></path><path fill="none" stroke="var(--kmp-sent)" stroke-width="2" stroke-linejoin="round"></path><!></svg></figure>`,
);
var root_82 = from_html(
  `<li><span class="kmp-key dashed"></span> </li> <li><span class="kmp-key miss"></span> </li>`,
  1,
);
var root_92 = from_svg(
  `<line stroke="var(--kmp-ink-muted)" stroke-dasharray="1.5 3" stroke-width="1.5" stroke-linecap="round"></line>`,
);
var root_102 = from_html(`<li><span class="kmp-key dashed"></span> </li>`);
var root_112 = from_html(
  `<ul class="kmp-legend"><!> <!> <li><span class="kmp-key"></span> </li></ul>`,
);
var root_122 = from_html(
  `<figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <!></figcaption> <svg aria-hidden="true"><!><!><path fill="none" stroke="var(--kmp-supply)" stroke-width="2" stroke-linejoin="round"></path><path fill="none" stroke="var(--kmp-supply)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><path fill="none" stroke="var(--kmp-setpoint)" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"></path><path fill="none" stroke="var(--kmp-measured)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><!></svg></figure>`,
);
var root_132 = from_svg(`<rect fill="var(--kmp-heat)"></rect>`);
var root_14 = from_html(
  `<ul class="kmp-legend"><li><span class="kmp-key area"></span> </li> <li><span class="kmp-key dashed"></span> </li> <li><span class="kmp-key area"></span> </li></ul>`,
);
var root_15 = from_html(`<p class="kmp-note"> </p>`);
var root_16 = from_svg(
  `<path fill="none" stroke="var(--kmp-price)" stroke-width="2" stroke-linejoin="round"></path>`,
);
var root_17 = from_svg(
  `<g><path opacity="0.22"></path><path fill="none" stroke-width="2" stroke-linejoin="round"></path></g>`,
);
var root_18 = from_svg(
  `<!><line stroke="var(--kmp-ink-muted)" stroke-dasharray="6 4"></line>`,
  1,
);
var root_19 = from_svg(
  `<svg aria-hidden="true"><defs><clipPath><rect x="0" y="0"></rect></clipPath><clipPath><rect x="0"></rect></clipPath></defs><!><!><!><!></svg>`,
);
var root_20 = from_svg(
  `<text y="14" font-size="11" fill="var(--text-color-kumo-subtle)"> </text>`,
);
var root_21 = from_svg(
  `<text y="14" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-color-kumo-default)"> </text>`,
);
var root_222 = from_html(
  `<dt> </dt> <dd><span class="kmp-key none"></span> </dd>`,
  1,
);
var root_232 = from_html(
  `<dt> </dt> <dd><span class="kmp-key"></span> </dd>`,
  1,
);
var root_24 = from_html(
  `<dt> </dt> <dd><span class="kmp-key dashed"></span> </dd>`,
  1,
);
var root_25 = from_html(
  `<dl><dt> </dt> <dd><span class="kmp-key"></span> </dd> <dt> </dt> <dd><span class="kmp-key dashed"></span> </dd> <!> <dt> </dt> <dd><span class="kmp-key"></span> </dd> <dt> </dt> <dd><span class="kmp-key"></span> </dd> <!> <!> <!> <dt> </dt> <dd><span class="kmp-key block"></span> </dd> <!></dl>`,
);
var root_26 = from_html(
  `<dl><dt> </dt> <dd><span class="kmp-key area"></span> </dd> <dt> </dt> <dd><span></span> </dd> <!> <dt> </dt> <dd><span class="kmp-key"></span> </dd> <!> <dt> </dt> <dd><span class="kmp-key block"></span> </dd> <!></dl>`,
);
var root_27 = from_html(
  `<div class="kmp-tooltip"><strong> </strong> <!></div>`,
);
var root_28 = from_html(
  `<div class="kmp-chart"><header class="kmp-chart-head"><div><h2> </h2></div> <!></header> <!> <div class="kmp-plot" tabindex="0" role="slider"><!> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <ul class="kmp-legend"><!> <!> <li><span class="kmp-key"></span> </li> <li><span class="kmp-key dashed"></span> </li> <li><span class="kmp-key dotted"></span> </li> <li><span class="kmp-key dotted"></span> </li></ul></figcaption> <svg aria-hidden="true"><!><!><rect fill="var(--kmp-indoor)" opacity="0.08"></rect><line stroke="var(--kmp-ink-muted)" stroke-dasharray="6 4"></line><!><path fill="var(--kmp-indoor)" opacity="0.22"></path><path fill="none" stroke="var(--kmp-indoor)" stroke-width="1.5" stroke-dasharray="4 3" stroke-linejoin="round"></path><path fill="none" stroke="var(--kmp-measured)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><path fill="none" stroke="var(--kmp-indoor)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path><!></svg></figure> <!> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3></figcaption> <svg aria-hidden="true"><!><!><!><line stroke="var(--kmp-axis)"></line></svg></figure> <figure class="kmp-panel"><figcaption class="kmp-panel-head"><h3> </h3> <!></figcaption> <!></figure> <svg height="20" aria-hidden="true"><!><!></svg> <!></div></div>`,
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
  const past = ($$anchor2, height = noop) => {
    var fragment_3 = comment();
    var node_3 = first_child(fragment_3);
    {
      var consequent_1 = ($$anchor3) => {
        var fragment_4 = root_42();
        var rect_1 = first_child(fragment_4);
        set_attribute2(rect_1, "x", GUTTER);
        var line_3 = sibling(rect_1);
        template_effect(
          ($0) => {
            set_attribute2(rect_1, "width", $0);
            set_attribute2(rect_1, "height", height());
            set_attribute2(line_3, "x1", get(nowX));
            set_attribute2(line_3, "x2", get(nowX));
            set_attribute2(line_3, "y2", height());
          },
          [() => Math.max(get(nowX) - GUTTER, 0)],
        );
        append($$anchor3, fragment_4);
      };
      if_block(node_3, ($$render) => {
        if (get(hasPast)) $$render(consequent_1);
      });
    }
    append($$anchor2, fragment_3);
  };
  let history = prop($$props, "history", 19, () => []),
    lead = prop($$props, "lead", 3, 3),
    pastHours = prop($$props, "pastHours", 3, 0),
    supplyNow = prop($$props, "supplyNow", 3, null),
    recordedSupply = prop($$props, "recordedSupply", 19, () => []),
    recordedSetpoint = prop($$props, "recordedSetpoint", 19, () => []);
  const GUTTER = 48;
  const RIGHT = 8;
  const TALL = 128;
  const SHORT = 80;
  let width = state(720);
  let hovered = state(null);
  let hoveredTime = state(null);
  let pointerX = state(0);
  const plotWidth = user_derived(() =>
    Math.max(get(width) - GUTTER - RIGHT, 120),
  );
  const steps = user_derived(() =>
    timeline(history(), $$props.plan, lead(), pastHours()),
  );
  const start = user_derived(() => Date.parse(get(steps)[0]?.start ?? ""));
  const now = user_derived(() => Date.parse($$props.plan[0]?.start ?? ""));
  const end = user_derived(() => Date.parse($$props.plan.at(-1)?.end ?? ""));
  const hours = user_derived(() => Math.round((get(end) - get(now)) / 36e5));
  const hasPast = user_derived(() => get(steps)[0]?.past ?? false);
  const firstPlanned = user_derived(() =>
    get(steps).findIndex((step) => !step.past),
  );
  const x = user_derived(() =>
    linear([get(start), get(end)], [GUTTER, GUTTER + get(plotWidth)]),
  );
  const nowX = user_derived(() => get(x)(get(now)));
  const ticks = user_derived(() =>
    hourTicks(get(start), get(end), get(plotWidth) < 420 ? 4 : 2).filter(
      (tick2) => !get(hasPast) || Math.abs(get(x)(tick2) - get(nowX)) > 28,
    ),
  );
  const measured = user_derived(() =>
    segments(get(steps), (step) => (step.past ? step.indoor : null)),
  );
  const indoor = user_derived(() =>
    segments(get(steps), (step) => (step.past ? null : step.indoor)),
  );
  const predicted = user_derived(() =>
    segments(get(steps), (step) => (step.past ? step.predicted : null)),
  );
  const hasPredicted = user_derived(
    () => definedValues(get(predicted)).length > 0,
  );
  const forecastAhead = user_derived(() =>
    $$props.plan.some(
      (step) => step.outdoor !== void 0 && step.outdoor !== null,
    ),
  );
  function outdoorAt(step) {
    if (step.past || get(forecastAhead)) {
      return step.outdoor ?? null;
    }
    return step.simulated_outdoor === null || step.offset === null
      ? null
      : step.simulated_outdoor - step.offset;
  }
  const outdoor = user_derived(() =>
    segments(get(steps), (step) => (step.past ? outdoorAt(step) : null)),
  );
  const outdoorAhead = user_derived(() =>
    segments(get(steps), (step) => (step.past ? null : outdoorAt(step))),
  );
  const sent = user_derived(() =>
    segments(get(steps), (step) => step.simulated_outdoor),
  );
  const heat = user_derived(() => segments(get(steps), (step) => step.heat));
  const supply = user_derived(() =>
    segments(get(steps), (step) => (step.past ? (step.supply ?? null) : null)),
  );
  const plannedSupply = user_derived(() => [
    ...(supplyNow() === null
      ? []
      : [{ start: get(now), end: get(now), value: supplyNow() }]),
    ...segments(
      get(steps).filter((step) => !step.past),
      (step) => step.supply ?? null,
    ),
  ]);
  function pastSupply(recorded, pick) {
    return get(hasPast) && recorded.length > 0
      ? recordedSegments(recorded, get(start), get(now))
      : segments(get(steps), (step) => (step.past ? pick(step) : null));
  }
  const measuredSupply = user_derived(() =>
    pastSupply(recordedSupply(), (step) => step.supply_measured),
  );
  const setpointSupply = user_derived(() =>
    pastSupply(recordedSetpoint(), (step) => step.supply_setpoint),
  );
  const price = user_derived(() => [
    ...segments(
      get(steps).filter((step) => step.past),
      (step) => step.price,
    ),
    ...priceSegments($$props.prices, get(now), get(end)),
  ]);
  const hasForecast = user_derived(
    () => definedValues(get(outdoor)).length > 0 || get(forecastAhead),
  );
  const hasMeasuredSupply = user_derived(
    () => definedValues(get(measuredSupply)).length > 0,
  );
  const hasSetpoint = user_derived(
    () => definedValues(get(setpointSupply)).length > 0,
  );
  const hasSupply = user_derived(
    () =>
      definedValues(get(supply)).length > 0 ||
      definedValues(get(plannedSupply)).length > 0 ||
      get(hasMeasuredSupply) ||
      get(hasSetpoint),
  );
  function scale2(values, minSpan, height) {
    const { domain, ticks: yTicks } = niceDomain(values, minSpan);
    return { y: linear(domain, [height - 1, 6]), ticks: yTicks, domain };
  }
  const indoorScale = user_derived(() =>
    scale2(
      [
        ...definedValues(get(indoor)),
        ...definedValues(get(measured)),
        ...definedValues(get(predicted)),
        $$props.minimum,
        $$props.maximum,
      ],
      2,
      TALL,
    ),
  );
  const outdoorScale = user_derived(() =>
    scale2(
      [
        ...definedValues(get(outdoor)),
        ...definedValues(get(outdoorAhead)),
        ...definedValues(get(sent)),
      ],
      4,
      TALL,
    ),
  );
  const gaps = user_derived(() => {
    const bands = [];
    for (const [index2, step] of get(steps).entries()) {
      const reference = outdoorAt(step);
      const told = step.simulated_outdoor;
      if (
        reference === null ||
        told === null ||
        Math.abs(told - reference) < 0.05
      ) {
        continue;
      }
      const left = get(x)(Date.parse(step.start));
      const top = get(outdoorScale).y(Math.max(told, reference));
      bands.push({
        index: index2,
        way: told < reference ? "more" : "less",
        x: left,
        y: top,
        width: Math.max(get(x)(Date.parse(step.end)) - left, 1),
        height: Math.max(
          get(outdoorScale).y(Math.min(told, reference)) - top,
          1,
        ),
      });
    }
    return bands;
  });
  const supplyScale = user_derived(() =>
    scale2(
      [
        ...definedValues(get(supply)),
        ...definedValues(get(plannedSupply)),
        ...definedValues(get(measuredSupply)),
        ...definedValues(get(setpointSupply)),
      ],
      4,
      SHORT,
    ),
  );
  const heatScale = user_derived(() => {
    return scale2([0, 100, ...definedValues(get(heat))], 10, SHORT);
  });
  const priceScale = user_derived(() =>
    scale2(definedValues(get(price)), 0.1, SHORT),
  );
  const averagePrice = user_derived(() => timeWeightedMean(get(price)));
  const averageY = user_derived(() =>
    get(averagePrice) === null ? SHORT : get(priceScale).y(get(averagePrice)),
  );
  const selected = user_derived(() =>
    get(hovered) === null ? void 0 : get(steps)[get(hovered)],
  );
  const selectedMiss = user_derived(() =>
    get(selected)?.past &&
    get(selected).indoor !== null &&
    get(selected).predicted !== null
      ? get(selected).indoor - get(selected).predicted
      : null,
  );
  const selectedChange = user_derived(() =>
    adjustment(get(selected)?.offset ?? null),
  );
  function pastAt(items, stepValue) {
    if (get(hoveredTime) === null) {
      return stepValue;
    }
    const found = segmentAt(items, get(hoveredTime));
    return found === void 0 ? stepValue : found.value;
  }
  const selectedSupply = user_derived(() =>
    get(selected)?.past
      ? pastAt(get(measuredSupply), get(selected).supply_measured)
      : null,
  );
  const selectedSetpoint = user_derived(() =>
    get(selected)?.past
      ? pastAt(get(setpointSupply), get(selected).supply_setpoint)
      : null,
  );
  const selectedPrice = user_derived(() => {
    if (!get(selected)) {
      return;
    }
    return (
      segmentAt(get(price), Date.parse(get(selected).start))?.value ?? void 0
    );
  });
  const selectedPriceColor = user_derived(() => {
    if (
      get(selectedPrice) === void 0 ||
      get(selectedPrice) === null ||
      get(averagePrice) === null
    ) {
      return "var(--kmp-price)";
    }
    return get(selectedPrice) > get(averagePrice)
      ? "var(--kmp-dear)"
      : "var(--kmp-cheap)";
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
    const top = y(item.value ?? 0);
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
    const index2 = get(steps).findIndex(
      (step) => Date.parse(step.start) <= time && time < Date.parse(step.end),
    );
    set(hovered, index2 === -1 ? null : index2, true);
    set(hoveredTime, index2 === -1 ? null : time, true);
    set(pointerX, local);
  }
  function keys(event2) {
    const last = get(steps).length - 1;
    const current = get(hovered) ?? get(firstPlanned) - 1;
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
    set(hoveredTime, null);
    set(
      pointerX,
      get(x)(Date.parse(get(steps)[get(hovered)]?.start ?? "")) + 20,
    );
  }
  const crosshair = user_derived(() =>
    get(selected)
      ? get(x)(
          get(hoveredTime) ??
            (Date.parse(get(selected).start) + Date.parse(get(selected).end)) /
              2,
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
    if (get(selected).past) {
      return [
        clock(Date.parse(get(selected).start)),
        `${$$props.t("series_measured")} ${formatTemperature(get(selected).indoor, $$props.locale)}`,
        `${$$props.t("series_indoor_forecast", { lead: lead() })} ${formatTemperature(get(selected).predicted, $$props.locale)}`,
        `${$$props.t("series_told")} ${formatTemperature(get(selected).simulated_outdoor, $$props.locale)}`,
        ...(get(hasMeasuredSupply)
          ? [
              `${$$props.t("series_supply_measured")} ${formatTemperature(get(selectedSupply), $$props.locale)}`,
            ]
          : []),
        ...(get(hasSetpoint)
          ? [
              `${$$props.t("series_heat_pump_setpoint")} ${formatTemperature(get(selectedSetpoint), $$props.locale)}`,
            ]
          : []),
        `${$$props.t("series_heat_estimated")} ${formatHeat(get(selected).heat, $$props.locale)}`,
      ].join(", ");
    }
    return [
      clock(Date.parse(get(selected).start)),
      `${get(selectedLabel)} ${formatSigned(get(selectedChange), $$props.locale)} \xB0C`,
      `${$$props.t("series_sent")} ${formatTemperature(get(selected).simulated_outdoor, $$props.locale)}`,
      ...(get(forecastAhead)
        ? [
            `${$$props.t("series_forecast")} ${formatTemperature(get(selected).outdoor ?? null, $$props.locale)}`,
          ]
        : []),
      `${$$props.t("panel_indoor")} ${formatTemperature(get(selected).indoor, $$props.locale)}`,
      `${$$props.t("series_supply")} ${formatTemperature(get(selected).supply ?? null, $$props.locale)}`,
      `${$$props.t("series_heat")} ${formatHeat(get(selected).heat, $$props.locale)}`,
    ].join(", ");
  });
  function clock(time) {
    return formatClock(time, $$props.locale, $$props.hour12);
  }
  var div = root_28();
  set_style(div, "", {}, { "--kmp-gutter": "48px" });
  var header = child(div);
  var div_1 = child(header);
  var h2 = child(div_1);
  var text_2 = only_child(h2, true);
  reset(div_1);
  var node_4 = sibling(div_1, 2);
  snippet(node_4, () => $$props.tools ?? noop);
  reset(header);
  var node_5 = sibling(header, 2);
  snippet(node_5, () => $$props.lede ?? noop);
  var div_2 = sibling(node_5, 2);
  set_attribute2(div_2, "aria-valuemin", 0);
  var node_6 = child(div_2);
  {
    var consequent_3 = ($$anchor2) => {
      var figure = root_72();
      var figcaption = child(figure);
      var h3 = child(figcaption);
      var text_3 = only_child(h3);
      var ul = sibling(h3, 2);
      var node_7 = child(ul);
      {
        var consequent_2 = ($$anchor3) => {
          var li = root_52();
          var span = child(li);
          set_style(span, "", {}, { color: "var(--kmp-outdoor)" });
          var text_4 = sibling(span, 1, true);
          reset(li);
          template_effect(
            ($0) => set_text(text_4, $0),
            [() => $$props.t("series_measured")],
          );
          append($$anchor3, li);
        };
        if_block(node_7, ($$render) => {
          if (get(hasPast)) $$render(consequent_2);
        });
      }
      var li_1 = sibling(node_7, 2);
      var span_1 = child(li_1);
      set_style(span_1, "", {}, { color: "var(--kmp-outdoor)" });
      var text_5 = sibling(span_1, 1, true);
      reset(li_1);
      var li_2 = sibling(li_1, 2);
      var span_2 = child(li_2);
      set_style(span_2, "", {}, { color: "var(--kmp-sent)" });
      var text_6 = sibling(span_2, 1, true);
      reset(li_2);
      var li_3 = sibling(li_2, 2);
      var span_3 = child(li_3);
      set_style(span_3, "", {}, { color: "var(--kmp-more)" });
      var text_7 = sibling(span_3, 1, true);
      reset(li_3);
      var li_4 = sibling(li_3, 2);
      var span_4 = child(li_4);
      set_style(span_4, "", {}, { color: "var(--kmp-less)" });
      var text_8 = sibling(span_4, 1, true);
      reset(li_4);
      reset(ul);
      reset(figcaption);
      var svg = sibling(figcaption, 2);
      set_attribute2(svg, "height", TALL);
      var node_8 = child(svg);
      grid(
        node_8,
        () => get(outdoorScale).ticks,
        () => get(outdoorScale).y,
        () => TALL,
      );
      var node_9 = sibling(node_8);
      past(node_9, () => TALL);
      var node_10 = sibling(node_9);
      each(
        node_10,
        17,
        () => get(gaps),
        (gap) => gap.index,
        ($$anchor3, gap) => {
          var rect_2 = root_62();
          template_effect(() => {
            set_attribute2(rect_2, "x", get(gap).x);
            set_attribute2(rect_2, "y", get(gap).y);
            set_attribute2(rect_2, "width", get(gap).width);
            set_attribute2(rect_2, "height", get(gap).height);
            set_attribute2(rect_2, "fill", `var(--kmp-${get(gap).way ?? ""})`);
            set_attribute2(
              rect_2,
              "opacity",
              get(hovered) === get(gap).index ? 0.4 : 0.2,
            );
          });
          append($$anchor3, rect_2);
        },
      );
      var path = sibling(node_10);
      var path_1 = sibling(path);
      var path_2 = sibling(path_1);
      var node_11 = sibling(path_2);
      cursor(node_11, () => TALL);
      reset(svg);
      reset(figure);
      template_effect(
        ($0, $1, $2, $3, $4, $5, $6, $7) => {
          set_text(text_3, `${$0 ?? ""}, \xB0C`);
          set_text(text_5, $1);
          set_text(text_6, $2);
          set_text(text_7, $3);
          set_text(text_8, $4);
          set_attribute2(svg, "width", get(width));
          set_attribute2(path, "d", $5);
          set_attribute2(path_1, "d", $6);
          set_attribute2(path_2, "d", $7);
        },
        [
          () =>
            $$props.t(
              get(forecastAhead) && !get(hasPast)
                ? "panel_outdoor_sent"
                : "panel_outdoor_and_sent",
            ),
          () =>
            $$props.t(
              get(forecastAhead) ? "series_forecast" : "series_assumed",
            ),
          () => $$props.t("series_sent"),
          () => $$props.t("series_more"),
          () => $$props.t("series_less"),
          () => stepPath(get(outdoor), get(x), get(outdoorScale).y),
          () => stepPath(get(outdoorAhead), get(x), get(outdoorScale).y),
          () => stepPath(get(sent), get(x), get(outdoorScale).y),
        ],
      );
      append($$anchor2, figure);
    };
    if_block(node_6, ($$render) => {
      if (get(hasForecast)) $$render(consequent_3);
    });
  }
  var figure_1 = sibling(node_6, 2);
  var figcaption_1 = child(figure_1);
  var h3_1 = child(figcaption_1);
  var text_9 = only_child(h3_1);
  var ul_1 = sibling(h3_1, 2);
  var node_12 = child(ul_1);
  {
    var consequent_4 = ($$anchor2) => {
      var li_5 = root_52();
      var span_5 = child(li_5);
      set_style(span_5, "", {}, { color: "var(--kmp-measured)" });
      var text_10 = sibling(span_5, 1, true);
      reset(li_5);
      template_effect(
        ($0) => set_text(text_10, $0),
        [() => $$props.t("series_measured")],
      );
      append($$anchor2, li_5);
    };
    if_block(node_12, ($$render) => {
      if (get(hasPast)) $$render(consequent_4);
    });
  }
  var node_13 = sibling(node_12, 2);
  {
    var consequent_5 = ($$anchor2) => {
      var fragment_5 = root_82();
      var li_6 = first_child(fragment_5);
      var span_6 = child(li_6);
      set_style(span_6, "", {}, { color: "var(--kmp-indoor)" });
      var text_11 = sibling(span_6, 1, true);
      reset(li_6);
      var li_7 = sibling(li_6, 2);
      var text_12 = sibling(child(li_7), 1, true);
      reset(li_7);
      template_effect(
        ($0, $1) => {
          set_text(text_11, $0);
          set_text(text_12, $1);
        },
        [
          () => $$props.t("series_indoor_forecast", { lead: lead() }),
          () => $$props.t("series_miss_area"),
        ],
      );
      append($$anchor2, fragment_5);
    };
    if_block(node_13, ($$render) => {
      if (get(hasPredicted)) $$render(consequent_5);
    });
  }
  var li_8 = sibling(node_13, 2);
  var span_7 = child(li_8);
  set_style(span_7, "", {}, { color: "var(--kmp-indoor)" });
  var text_13 = sibling(span_7, 1, true);
  reset(li_8);
  var li_9 = sibling(li_8, 2);
  var text_14 = sibling(child(li_9), 1, true);
  reset(li_9);
  var li_10 = sibling(li_9, 2);
  var text_15 = sibling(child(li_10), 1, true);
  reset(li_10);
  var li_11 = sibling(li_10, 2);
  var text_16 = sibling(child(li_11), 1, true);
  reset(li_11);
  reset(ul_1);
  reset(figcaption_1);
  var svg_1 = sibling(figcaption_1, 2);
  set_attribute2(svg_1, "height", TALL);
  var node_14 = child(svg_1);
  grid(
    node_14,
    () => get(indoorScale).ticks,
    () => get(indoorScale).y,
    () => TALL,
  );
  var node_15 = sibling(node_14);
  past(node_15, () => TALL);
  var rect_3 = sibling(node_15);
  set_attribute2(rect_3, "x", GUTTER);
  var line_4 = sibling(rect_3);
  set_attribute2(line_4, "x1", GUTTER);
  var node_16 = sibling(line_4);
  each(
    node_16,
    16,
    () => [$$props.minimum, $$props.maximum],
    (edge) => edge,
    ($$anchor2, edge) => {
      var line_5 = root_92();
      set_attribute2(line_5, "x1", GUTTER);
      template_effect(
        ($0, $1) => {
          set_attribute2(line_5, "x2", GUTTER + get(plotWidth));
          set_attribute2(line_5, "y1", $0);
          set_attribute2(line_5, "y2", $1);
        },
        [() => get(indoorScale).y(edge), () => get(indoorScale).y(edge)],
      );
      append($$anchor2, line_5);
    },
  );
  var path_3 = sibling(node_16);
  var path_4 = sibling(path_3);
  var path_5 = sibling(path_4);
  var path_6 = sibling(path_5);
  var node_17 = sibling(path_6);
  cursor(node_17, () => TALL);
  reset(svg_1);
  reset(figure_1);
  var node_18 = sibling(figure_1, 2);
  {
    var consequent_9 = ($$anchor2) => {
      var figure_2 = root_122();
      var figcaption_2 = child(figure_2);
      var h3_2 = child(figcaption_2);
      var text_17 = only_child(h3_2);
      var node_19 = sibling(h3_2, 2);
      {
        var consequent_8 = ($$anchor3) => {
          var ul_2 = root_112();
          var node_20 = child(ul_2);
          {
            var consequent_6 = ($$anchor4) => {
              var li_12 = root_52();
              var span_8 = child(li_12);
              set_style(span_8, "", {}, { color: "var(--kmp-measured)" });
              var text_18 = sibling(span_8, 1, true);
              reset(li_12);
              template_effect(
                ($0) => set_text(text_18, $0),
                [() => $$props.t("series_measured")],
              );
              append($$anchor4, li_12);
            };
            if_block(node_20, ($$render) => {
              if (get(hasMeasuredSupply)) $$render(consequent_6);
            });
          }
          var node_21 = sibling(node_20, 2);
          {
            var consequent_7 = ($$anchor4) => {
              var li_13 = root_102();
              var span_9 = child(li_13);
              set_style(span_9, "", {}, { color: "var(--kmp-setpoint)" });
              var text_19 = sibling(span_9, 1, true);
              reset(li_13);
              template_effect(
                ($0) => set_text(text_19, $0),
                [() => $$props.t("series_heat_pump_setpoint")],
              );
              append($$anchor4, li_13);
            };
            if_block(node_21, ($$render) => {
              if (get(hasSetpoint)) $$render(consequent_7);
            });
          }
          var li_14 = sibling(node_21, 2);
          var span_10 = child(li_14);
          set_style(span_10, "", {}, { color: "var(--kmp-supply)" });
          var text_20 = sibling(span_10, 1, true);
          reset(li_14);
          reset(ul_2);
          template_effect(
            ($0) => set_text(text_20, $0),
            [() => $$props.t("series_heat_curve")],
          );
          append($$anchor3, ul_2);
        };
        if_block(node_19, ($$render) => {
          if (get(hasMeasuredSupply) || get(hasSetpoint))
            $$render(consequent_8);
        });
      }
      reset(figcaption_2);
      var svg_2 = sibling(figcaption_2, 2);
      set_attribute2(svg_2, "height", SHORT);
      var node_22 = child(svg_2);
      grid(
        node_22,
        () => get(supplyScale).ticks,
        () => get(supplyScale).y,
        () => SHORT,
      );
      var node_23 = sibling(node_22);
      past(node_23, () => SHORT);
      var path_7 = sibling(node_23);
      var path_8 = sibling(path_7);
      var path_9 = sibling(path_8);
      var path_10 = sibling(path_9);
      var node_24 = sibling(path_10);
      cursor(node_24, () => SHORT);
      reset(svg_2);
      reset(figure_2);
      template_effect(
        ($0, $1, $2, $3, $4) => {
          set_text(text_17, `${$0 ?? ""}, \xB0C`);
          set_attribute2(svg_2, "width", get(width));
          set_attribute2(path_7, "d", $1);
          set_attribute2(path_8, "d", $2);
          set_attribute2(path_9, "d", $3);
          set_attribute2(path_10, "d", $4);
        },
        [
          () =>
            $$props.t(get(hasPast) ? "panel_supply" : "panel_projected_supply"),
          () => stepPath(get(supply), get(x), get(supplyScale).y),
          () => linePath(get(plannedSupply), get(x), get(supplyScale).y),
          () => linePath(get(setpointSupply), get(x), get(supplyScale).y),
          () => linePath(get(measuredSupply), get(x), get(supplyScale).y),
        ],
      );
      append($$anchor2, figure_2);
    };
    if_block(node_18, ($$render) => {
      if (get(hasSupply)) $$render(consequent_9);
    });
  }
  var figure_3 = sibling(node_18, 2);
  var figcaption_3 = child(figure_3);
  var h3_3 = child(figcaption_3);
  var text_21 = only_child(h3_3);
  reset(figcaption_3);
  var svg_3 = sibling(figcaption_3, 2);
  set_attribute2(svg_3, "height", SHORT);
  var node_25 = child(svg_3);
  grid(
    node_25,
    () => get(heatScale).ticks,
    () => get(heatScale).y,
    () => SHORT,
  );
  var node_26 = sibling(node_25);
  past(node_26, () => SHORT);
  var node_27 = sibling(node_26);
  each(
    node_27,
    19,
    () => get(heat),
    (item) => item.start,
    ($$anchor2, item, index2) => {
      var fragment_6 = comment();
      var node_28 = first_child(fragment_6);
      {
        var consequent_10 = ($$anchor3) => {
          const rect = user_derived(() =>
            bar(get(item), get(heatScale).y, SHORT),
          );
          var rect_4 = root_132();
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
                (get(hovered) === null || get(hovered) === get(index2)
                  ? 1
                  : 0.55) * (get(steps)[get(index2)]?.past ? 0.5 : 1),
              );
            },
            [() => Math.min(2, get(rect).width / 2)],
          );
          append($$anchor3, rect_4);
        };
        if_block(node_28, ($$render) => {
          if (get(item).value !== null && get(item).value > 0)
            $$render(consequent_10);
        });
      }
      append($$anchor2, fragment_6);
    },
  );
  var line_6 = sibling(node_27);
  set_attribute2(line_6, "x1", GUTTER);
  set_attribute2(line_6, "y1", SHORT - 0.5);
  set_attribute2(line_6, "y2", SHORT - 0.5);
  reset(svg_3);
  reset(figure_3);
  var figure_4 = sibling(figure_3, 2);
  var figcaption_4 = child(figure_4);
  var h3_4 = child(figcaption_4);
  var text_22 = only_child(h3_4, true);
  var node_29 = sibling(h3_4, 2);
  {
    var consequent_11 = ($$anchor2) => {
      var ul_3 = root_14();
      var li_15 = child(ul_3);
      var span_11 = child(li_15);
      set_style(span_11, "", {}, { color: "var(--kmp-dear)" });
      var text_23 = sibling(span_11, 1, true);
      reset(li_15);
      var li_16 = sibling(li_15, 2);
      var text_24 = sibling(child(li_16), 1, true);
      reset(li_16);
      var li_17 = sibling(li_16, 2);
      var span_12 = child(li_17);
      set_style(span_12, "", {}, { color: "var(--kmp-cheap)" });
      var text_25 = sibling(span_12, 1, true);
      reset(li_17);
      reset(ul_3);
      template_effect(
        ($0, $1, $2) => {
          set_text(text_23, $0);
          set_text(text_24, $1);
          set_text(text_25, $2);
        },
        [
          () => $$props.t("series_price_dear"),
          () =>
            $$props.t("series_price_average", {
              value: formatNumber(
                get(averagePrice),
                $$props.locale,
                get(priceDigits),
              ),
            }),
          () => $$props.t("series_price_cheap"),
        ],
      );
      append($$anchor2, ul_3);
    };
    if_block(node_29, ($$render) => {
      if ($$props.priceEnabled && get(averagePrice) !== null)
        $$render(consequent_11);
    });
  }
  reset(figcaption_4);
  var node_30 = sibling(figcaption_4, 2);
  {
    var consequent_12 = ($$anchor2) => {
      var p = root_15();
      var text_26 = only_child(p, true);
      template_effect(
        ($0) => set_text(text_26, $0),
        [() => $$props.t("price_off")],
      );
      append($$anchor2, p);
    };
    var consequent_13 = ($$anchor2) => {
      var p_1 = root_15();
      var text_27 = only_child(p_1, true);
      template_effect(
        ($0) => set_text(text_27, $0),
        [() => $$props.t("price_missing")],
      );
      append($$anchor2, p_1);
    };
    var alternate_1 = ($$anchor2) => {
      var svg_4 = root_19();
      set_attribute2(svg_4, "height", SHORT);
      var defs = child(svg_4);
      var clipPath = child(defs);
      var rect_5 = only_child(clipPath);
      var clipPath_1 = sibling(clipPath);
      var rect_6 = only_child(clipPath_1);
      reset(defs);
      var node_31 = sibling(defs);
      grid(
        node_31,
        () => get(priceScale).ticks,
        () => get(priceScale).y,
        () => SHORT,
      );
      var node_32 = sibling(node_31);
      past(node_32, () => SHORT);
      var node_33 = sibling(node_32);
      {
        var consequent_14 = ($$anchor3) => {
          var path_11 = root_16();
          template_effect(
            ($0) => set_attribute2(path_11, "d", $0),
            [() => stepPath(get(price), get(x), get(priceScale).y)],
          );
          append($$anchor3, path_11);
        };
        var alternate = ($$anchor3) => {
          var fragment_7 = root_18();
          var node_34 = first_child(fragment_7);
          each(
            node_34,
            16,
            () => [
              { side: "dear", color: "var(--kmp-dear)" },
              { side: "cheap", color: "var(--kmp-cheap)" },
            ],
            (half) => half.side,
            ($$anchor4, half) => {
              var g = root_17();
              var path_12 = child(g);
              var path_13 = sibling(path_12);
              reset(g);
              template_effect(
                ($0, $1) => {
                  set_attribute2(
                    g,
                    "clip-path",
                    `url(#${uid2}-${half.side ?? ""})`,
                  );
                  set_attribute2(path_12, "d", $0);
                  set_attribute2(path_12, "fill", half.color);
                  set_attribute2(path_13, "d", $1);
                  set_attribute2(path_13, "stroke", half.color);
                },
                [
                  () =>
                    stepArea(
                      get(price),
                      get(x),
                      get(priceScale).y,
                      get(averagePrice),
                    ),
                  () => stepPath(get(price), get(x), get(priceScale).y),
                ],
              );
              append($$anchor4, g);
            },
          );
          var line_7 = sibling(node_34);
          set_attribute2(line_7, "x1", GUTTER);
          template_effect(() => {
            set_attribute2(line_7, "x2", GUTTER + get(plotWidth));
            set_attribute2(line_7, "y1", get(averageY));
            set_attribute2(line_7, "y2", get(averageY));
          });
          append($$anchor3, fragment_7);
        };
        if_block(node_33, ($$render) => {
          if (get(averagePrice) === null) $$render(consequent_14);
          else $$render(alternate, -1);
        });
      }
      var node_35 = sibling(node_33);
      cursor(node_35, () => SHORT);
      reset(svg_4);
      template_effect(
        ($0) => {
          set_attribute2(svg_4, "width", get(width));
          set_attribute2(clipPath, "id", `${uid2}-dear`);
          set_attribute2(rect_5, "width", get(width));
          set_attribute2(rect_5, "height", get(averageY));
          set_attribute2(clipPath_1, "id", `${uid2}-cheap`);
          set_attribute2(rect_6, "y", get(averageY));
          set_attribute2(rect_6, "width", get(width));
          set_attribute2(rect_6, "height", $0);
        },
        [() => Math.max(SHORT - get(averageY), 0)],
      );
      append($$anchor2, svg_4);
    };
    if_block(node_30, ($$render) => {
      if (!$$props.priceEnabled) $$render(consequent_12);
      else if (get(price).length === 0) $$render(consequent_13, 1);
      else $$render(alternate_1, -1);
    });
  }
  reset(figure_4);
  var svg_5 = sibling(figure_4, 2);
  var node_36 = child(svg_5);
  each(
    node_36,
    16,
    () => get(ticks),
    (tick2) => tick2,
    ($$anchor2, tick2) => {
      var text_28 = root_20();
      var text_29 = only_child(text_28, true);
      template_effect(
        ($0, $1, $2) => {
          set_attribute2(text_28, "x", $0);
          set_attribute2(text_28, "text-anchor", $1);
          set_text(text_29, $2);
        },
        [
          () => get(x)(tick2),
          () =>
            get(x)(tick2) > GUTTER + get(plotWidth) - 24 ? "end" : "middle",
          () => clock(tick2),
        ],
      );
      append($$anchor2, text_28);
    },
  );
  var node_37 = sibling(node_36);
  {
    var consequent_15 = ($$anchor2) => {
      var text_30 = root_21();
      var text_31 = only_child(text_30, true);
      template_effect(
        ($0) => {
          set_attribute2(text_30, "x", get(nowX));
          set_text(text_31, $0);
        },
        [() => $$props.t("card_now")],
      );
      append($$anchor2, text_30);
    };
    if_block(node_37, ($$render) => {
      if (get(hasPast)) $$render(consequent_15);
    });
  }
  reset(svg_5);
  var node_38 = sibling(svg_5, 2);
  {
    var consequent_25 = ($$anchor2) => {
      var div_3 = root_27();
      let styles;
      var strong = child(div_3);
      var text_32 = only_child(strong);
      var node_39 = sibling(strong, 2);
      {
        var consequent_21 = ($$anchor3) => {
          var dl = root_25();
          var dt = child(dl);
          var text_33 = only_child(dt, true);
          var dd = sibling(dt, 2);
          var span_13 = child(dd);
          set_style(span_13, "", {}, { color: "var(--kmp-measured)" });
          var text_34 = sibling(span_13, 1, true);
          reset(dd);
          var dt_1 = sibling(dd, 2);
          var text_35 = only_child(dt_1, true);
          var dd_1 = sibling(dt_1, 2);
          var span_14 = child(dd_1);
          set_style(span_14, "", {}, { color: "var(--kmp-indoor)" });
          var text_36 = sibling(span_14, 1, true);
          reset(dd_1);
          var node_40 = sibling(dd_1, 2);
          {
            var consequent_16 = ($$anchor4) => {
              var fragment_8 = root_222();
              var dt_2 = first_child(fragment_8);
              var text_37 = only_child(dt_2);
              var dd_2 = sibling(dt_2, 2);
              var text_38 = sibling(child(dd_2), 1, true);
              reset(dd_2);
              template_effect(
                ($0, $1) => {
                  set_text(text_37, `${$0 ?? ""}\xA0\xB0C`);
                  set_text(text_38, $1);
                },
                [
                  () => formatSigned(get(selectedMiss), $$props.locale),
                  () => $$props.t("series_miss"),
                ],
              );
              append($$anchor4, fragment_8);
            };
            if_block(node_40, ($$render) => {
              if (get(selectedMiss) !== null) $$render(consequent_16);
            });
          }
          var dt_3 = sibling(node_40, 2);
          var text_39 = only_child(dt_3, true);
          var dd_3 = sibling(dt_3, 2);
          var span_15 = child(dd_3);
          set_style(span_15, "", {}, { color: "var(--kmp-sent)" });
          var text_40 = sibling(span_15, 1, true);
          reset(dd_3);
          var dt_4 = sibling(dd_3, 2);
          var text_41 = only_child(dt_4, true);
          var dd_4 = sibling(dt_4, 2);
          var span_16 = child(dd_4);
          set_style(span_16, "", {}, { color: "var(--kmp-outdoor)" });
          var text_42 = sibling(span_16, 1, true);
          reset(dd_4);
          var node_41 = sibling(dd_4, 2);
          {
            var consequent_17 = ($$anchor4) => {
              var fragment_9 = root_232();
              var dt_5 = first_child(fragment_9);
              var text_43 = only_child(dt_5, true);
              var dd_5 = sibling(dt_5, 2);
              var span_17 = child(dd_5);
              set_style(span_17, "", {}, { color: "var(--kmp-measured)" });
              var text_44 = sibling(span_17, 1, true);
              reset(dd_5);
              template_effect(
                ($0, $1) => {
                  set_text(text_43, $0);
                  set_text(text_44, $1);
                },
                [
                  () => formatTemperature(get(selectedSupply), $$props.locale),
                  () => $$props.t("series_supply_measured"),
                ],
              );
              append($$anchor4, fragment_9);
            };
            if_block(node_41, ($$render) => {
              if (get(selectedSupply) !== null) $$render(consequent_17);
            });
          }
          var node_42 = sibling(node_41, 2);
          {
            var consequent_18 = ($$anchor4) => {
              var fragment_10 = root_24();
              var dt_6 = first_child(fragment_10);
              var text_45 = only_child(dt_6, true);
              var dd_6 = sibling(dt_6, 2);
              var span_18 = child(dd_6);
              set_style(span_18, "", {}, { color: "var(--kmp-setpoint)" });
              var text_46 = sibling(span_18, 1, true);
              reset(dd_6);
              template_effect(
                ($0, $1) => {
                  set_text(text_45, $0);
                  set_text(text_46, $1);
                },
                [
                  () =>
                    formatTemperature(get(selectedSetpoint), $$props.locale),
                  () => $$props.t("series_heat_pump_setpoint"),
                ],
              );
              append($$anchor4, fragment_10);
            };
            if_block(node_42, ($$render) => {
              if (get(selectedSetpoint) !== null) $$render(consequent_18);
            });
          }
          var node_43 = sibling(node_42, 2);
          {
            var consequent_19 = ($$anchor4) => {
              var fragment_11 = root_232();
              var dt_7 = first_child(fragment_11);
              var text_47 = only_child(dt_7, true);
              var dd_7 = sibling(dt_7, 2);
              var span_19 = child(dd_7);
              set_style(span_19, "", {}, { color: "var(--kmp-supply)" });
              var text_48 = sibling(span_19, 1, true);
              reset(dd_7);
              template_effect(
                ($0, $1) => {
                  set_text(text_47, $0);
                  set_text(text_48, $1);
                },
                [
                  () => formatTemperature(get(selected).supply, $$props.locale),
                  () => $$props.t("series_supply_curve"),
                ],
              );
              append($$anchor4, fragment_11);
            };
            if_block(node_43, ($$render) => {
              if (
                get(hasSupply) &&
                get(selected).supply !== void 0 &&
                get(selected).supply !== null
              )
                $$render(consequent_19);
            });
          }
          var dt_8 = sibling(node_43, 2);
          var text_49 = only_child(dt_8, true);
          var dd_8 = sibling(dt_8, 2);
          var span_20 = child(dd_8);
          set_style(span_20, "", {}, { color: "var(--kmp-heat)" });
          var text_50 = sibling(span_20, 1, true);
          reset(dd_8);
          var node_44 = sibling(dd_8, 2);
          {
            var consequent_20 = ($$anchor4) => {
              var fragment_12 = root_232();
              var dt_9 = first_child(fragment_12);
              var text_51 = only_child(dt_9, true);
              var dd_9 = sibling(dt_9, 2);
              var span_21 = child(dd_9);
              let styles_1;
              var text_52 = sibling(span_21, 1, true);
              reset(dd_9);
              template_effect(
                ($0, $1) => {
                  set_text(text_51, $0);
                  styles_1 = set_style(span_21, "", styles_1, {
                    color: get(selectedPriceColor),
                  });
                  set_text(text_52, $1);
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
              append($$anchor4, fragment_12);
            };
            if_block(node_44, ($$render) => {
              if (get(selectedPrice) !== void 0 && get(selectedPrice) !== null)
                $$render(consequent_20);
            });
          }
          reset(dl);
          template_effect(
            ($0, $1, $2, $3, $4, $5, $6, $7, $8, $9) => {
              set_text(text_33, $0);
              set_text(text_34, $1);
              set_text(text_35, $2);
              set_text(text_36, $3);
              set_text(text_39, $4);
              set_text(text_40, $5);
              set_text(text_41, $6);
              set_text(text_42, $7);
              set_text(text_49, $8);
              set_text(text_50, $9);
            },
            [
              () => formatTemperature(get(selected).indoor, $$props.locale),
              () => $$props.t("series_measured"),
              () => formatTemperature(get(selected).predicted, $$props.locale),
              () => $$props.t("series_indoor_forecast", { lead: lead() }),
              () =>
                formatTemperature(
                  get(selected).simulated_outdoor,
                  $$props.locale,
                ),
              () =>
                $$props.t(
                  get(selected).paused ? "series_told_paused" : "series_told",
                ),
              () =>
                formatTemperature(
                  get(selected).outdoor ?? null,
                  $$props.locale,
                ),
              () => $$props.t("step_outdoor_sensor"),
              () => formatHeat(get(selected).heat, $$props.locale),
              () => $$props.t("series_heat_estimated"),
            ],
          );
          append($$anchor3, dl);
        };
        var alternate_2 = ($$anchor3) => {
          var dl_1 = root_26();
          var dt_10 = child(dl_1);
          var text_53 = only_child(dt_10);
          var dd_10 = sibling(dt_10, 2);
          var span_22 = child(dd_10);
          let styles_2;
          var text_54 = sibling(span_22, 1, true);
          reset(dd_10);
          var dt_11 = sibling(dd_10, 2);
          var text_55 = only_child(dt_11, true);
          var dd_11 = sibling(dt_11, 2);
          var span_23 = child(dd_11);
          let classes;
          set_style(span_23, "", {}, { color: "var(--kmp-sent)" });
          var text_56 = sibling(span_23, 1, true);
          reset(dd_11);
          var node_45 = sibling(dd_11, 2);
          {
            var consequent_22 = ($$anchor4) => {
              var fragment_13 = root_24();
              var dt_12 = first_child(fragment_13);
              var text_57 = only_child(dt_12, true);
              var dd_12 = sibling(dt_12, 2);
              var span_24 = child(dd_12);
              set_style(span_24, "", {}, { color: "var(--kmp-outdoor)" });
              var text_58 = sibling(span_24, 1, true);
              reset(dd_12);
              template_effect(
                ($0, $1) => {
                  set_text(text_57, $0);
                  set_text(text_58, $1);
                },
                [
                  () =>
                    formatTemperature(get(selected).outdoor, $$props.locale),
                  () => $$props.t("series_forecast"),
                ],
              );
              append($$anchor4, fragment_13);
            };
            if_block(node_45, ($$render) => {
              if (
                get(forecastAhead) &&
                get(selected).outdoor !== void 0 &&
                get(selected).outdoor !== null
              )
                $$render(consequent_22);
            });
          }
          var dt_13 = sibling(node_45, 2);
          var text_59 = only_child(dt_13, true);
          var dd_13 = sibling(dt_13, 2);
          var span_25 = child(dd_13);
          set_style(span_25, "", {}, { color: "var(--kmp-indoor)" });
          var text_60 = sibling(span_25, 1, true);
          reset(dd_13);
          var node_46 = sibling(dd_13, 2);
          {
            var consequent_23 = ($$anchor4) => {
              var fragment_14 = root_232();
              var dt_14 = first_child(fragment_14);
              var text_61 = only_child(dt_14, true);
              var dd_14 = sibling(dt_14, 2);
              var span_26 = child(dd_14);
              set_style(span_26, "", {}, { color: "var(--kmp-supply)" });
              var text_62 = sibling(span_26, 1, true);
              reset(dd_14);
              template_effect(
                ($0, $1) => {
                  set_text(text_61, $0);
                  set_text(text_62, $1);
                },
                [
                  () => formatTemperature(get(selected).supply, $$props.locale),
                  () => $$props.t("series_supply"),
                ],
              );
              append($$anchor4, fragment_14);
            };
            if_block(node_46, ($$render) => {
              if (
                get(hasSupply) &&
                get(selected).supply !== void 0 &&
                get(selected).supply !== null
              )
                $$render(consequent_23);
            });
          }
          var dt_15 = sibling(node_46, 2);
          var text_63 = only_child(dt_15, true);
          var dd_15 = sibling(dt_15, 2);
          var span_27 = child(dd_15);
          set_style(span_27, "", {}, { color: "var(--kmp-heat)" });
          var text_64 = sibling(span_27, 1, true);
          reset(dd_15);
          var node_47 = sibling(dd_15, 2);
          {
            var consequent_24 = ($$anchor4) => {
              var fragment_15 = root_232();
              var dt_16 = first_child(fragment_15);
              var text_65 = only_child(dt_16, true);
              var dd_16 = sibling(dt_16, 2);
              var span_28 = child(dd_16);
              let styles_3;
              var text_66 = sibling(span_28, 1, true);
              reset(dd_16);
              template_effect(
                ($0, $1) => {
                  set_text(text_65, $0);
                  styles_3 = set_style(span_28, "", styles_3, {
                    color: get(selectedPriceColor),
                  });
                  set_text(text_66, $1);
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
              append($$anchor4, fragment_15);
            };
            if_block(node_47, ($$render) => {
              if (get(selectedPrice) !== void 0 && get(selectedPrice) !== null)
                $$render(consequent_24);
            });
          }
          reset(dl_1);
          template_effect(
            ($0, $1, $2, $3, $4, $5, $6) => {
              set_text(text_53, `${$0 ?? ""}\xA0\xB0C`);
              styles_2 = set_style(span_22, "", styles_2, {
                color: get(selectedWay)
                  ? `var(--kmp-${get(selectedWay)})`
                  : "var(--kmp-axis)",
              });
              set_text(text_54, get(selectedLabel));
              set_text(text_55, $1);
              classes = set_class(span_23, 1, "kmp-key", null, classes, {
                none: !get(hasForecast),
              });
              set_text(text_56, $2);
              set_text(text_59, $3);
              set_text(text_60, $4);
              set_text(text_63, $5);
              set_text(text_64, $6);
            },
            [
              () => formatSigned(get(selectedChange), $$props.locale),
              () =>
                formatTemperature(
                  get(selected).simulated_outdoor,
                  $$props.locale,
                ),
              () => $$props.t("series_sent"),
              () => formatTemperature(get(selected).indoor, $$props.locale),
              () => $$props.t("panel_indoor"),
              () => formatHeat(get(selected).heat, $$props.locale),
              () => $$props.t("series_heat"),
            ],
          );
          append($$anchor3, dl_1);
        };
        if_block(node_39, ($$render) => {
          if (get(selected).past) $$render(consequent_21);
          else $$render(alternate_2, -1);
        });
      }
      reset(div_3);
      template_effect(
        ($0, $1) => {
          styles = set_style(div_3, "", styles, {
            left: `${get(tooltipLeft) ?? ""}px`,
          });
          set_text(text_32, `${$0 ?? ""}\u2013${$1 ?? ""}`);
        },
        [
          () => clock(Date.parse(get(selected).start)),
          () => clock(Date.parse(get(selected).end)),
        ],
      );
      append($$anchor2, div_3);
    };
    if_block(node_38, ($$render) => {
      if (get(selected)) $$render(consequent_25);
    });
  }
  reset(div_2);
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
    ) => {
      set_text(text_2, $0);
      set_attribute2(div_2, "aria-label", $1);
      set_attribute2(div_2, "aria-valuemax", $2);
      set_attribute2(div_2, "aria-valuenow", get(hovered) ?? 0);
      set_attribute2(div_2, "aria-valuetext", get(readout));
      set_text(text_9, `${$3 ?? ""}, \xB0C`);
      set_text(text_13, $4);
      set_text(text_14, $5);
      set_text(text_15, $6);
      set_text(text_16, $7);
      set_attribute2(svg_1, "width", get(width));
      set_attribute2(rect_3, "width", get(plotWidth));
      set_attribute2(rect_3, "y", $8);
      set_attribute2(rect_3, "height", $9);
      set_attribute2(line_4, "x2", GUTTER + get(plotWidth));
      set_attribute2(line_4, "y1", $10);
      set_attribute2(line_4, "y2", $11);
      set_attribute2(path_3, "d", $12);
      set_attribute2(path_4, "d", $13);
      set_attribute2(path_5, "d", $14);
      set_attribute2(path_6, "d", $15);
      set_text(text_21, `${$16 ?? ""}, %`);
      set_attribute2(svg_3, "width", get(width));
      set_attribute2(line_6, "x2", GUTTER + get(plotWidth));
      set_text(text_22, $17);
      set_attribute2(svg_5, "width", get(width));
    },
    [
      () =>
        get(hasPast)
          ? $$props.t("chart_label_history", {
              past: pastHours(),
              hours: get(hours),
            })
          : $$props.t("chart_label", { hours: get(hours) }),
      () =>
        get(hasPast)
          ? $$props.t("chart_label_history", {
              past: pastHours(),
              hours: get(hours),
            })
          : $$props.t("chart_label", { hours: get(hours) }),
      () => Math.max(get(steps).length - 1, 0),
      () => $$props.t(get(hasPast) ? "panel_indoor" : "panel_projected_indoor"),
      () => $$props.t("series_planned"),
      () => $$props.t("series_target"),
      () => $$props.t("series_minimum"),
      () => $$props.t("series_maximum"),
      () => get(indoorScale).y($$props.maximum),
      () =>
        Math.max(
          get(indoorScale).y($$props.minimum) -
            get(indoorScale).y($$props.maximum),
          0,
        ),
      () => get(indoorScale).y($$props.target),
      () => get(indoorScale).y($$props.target),
      () => gapArea(get(measured), get(predicted), get(x), get(indoorScale).y),
      () => linePath(get(predicted), get(x), get(indoorScale).y),
      () => linePath(get(measured), get(x), get(indoorScale).y),
      () => linePath(get(indoor), get(x), get(indoorScale).y),
      () => $$props.t("panel_heat"),
      () =>
        $$props.currency
          ? $$props.t("panel_price_unit", { currency: $$props.currency })
          : $$props.t("panel_price"),
    ],
  );
  delegated("keydown", div_2, keys);
  event("blur", div_2, () => set(hovered, null));
  delegated("pointermove", div_2, track);
  event("pointerleave", div_2, () => set(hovered, null));
  bind_element_size(div_2, "clientWidth", ($$value) => set(width, $$value));
  append($$anchor, div);
  pop();
}
delegate(["keydown", "pointermove"]);

// custom_components/kompromiss/frontend/src/lib/components/ForecastTable.svelte
var root5 = from_html(`<th scope="col"> </th>`);
var root_110 = from_html(`<td> </td>`);
var root_29 = from_html(
  `<tr><th scope="row"> </th><td> </td><!><td> </td><td> </td><td> </td><!><!></tr>`,
);
var root_34 = from_html(
  `<details class="kmp-table"><summary> </summary> <div class="kmp-table-scroll"><table><thead><tr><th scope="col"> </th><th scope="col"> </th><!><th scope="col"> </th><th scope="col"> </th><th scope="col"> </th><!><!></tr></thead><tbody></tbody></table></div></details>`,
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
  const showOutdoor = user_derived(() =>
    $$props.plan.some(
      (step) => step.outdoor !== void 0 && step.outdoor !== null,
    ),
  );
  const showEmitter = user_derived(() =>
    $$props.plan.some(
      (step) => step.emitter !== void 0 && step.emitter !== null,
    ),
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
  var node = sibling(th_1);
  {
    var consequent = ($$anchor2) => {
      var th_2 = root5();
      var text_3 = only_child(th_2, true);
      template_effect(
        ($0) => set_text(text_3, $0),
        [() => $$props.t("series_forecast")],
      );
      append($$anchor2, th_2);
    };
    if_block(node, ($$render) => {
      if (get(showOutdoor)) $$render(consequent);
    });
  }
  var th_3 = sibling(node);
  var text_4 = only_child(th_3, true);
  var th_4 = sibling(th_3);
  var text_5 = only_child(th_4, true);
  var th_5 = sibling(th_4);
  var text_6 = only_child(th_5, true);
  var node_1 = sibling(th_5);
  {
    var consequent_1 = ($$anchor2) => {
      var th_6 = root5();
      var text_7 = only_child(th_6, true);
      template_effect(
        ($0) => set_text(text_7, $0),
        [() => $$props.t("series_emitter")],
      );
      append($$anchor2, th_6);
    };
    if_block(node_1, ($$render) => {
      if (get(showEmitter)) $$render(consequent_1);
    });
  }
  var node_2 = sibling(node_1);
  {
    var consequent_2 = ($$anchor2) => {
      var th_7 = root5();
      var text_8 = only_child(th_7, true);
      template_effect(
        ($0) => set_text(text_8, $0),
        [() => $$props.t("series_price")],
      );
      append($$anchor2, th_7);
    };
    if_block(node_2, ($$render) => {
      if (get(showPrice)) $$render(consequent_2);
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
      var tr_1 = root_29();
      var th_8 = child(tr_1);
      var text_9 = only_child(th_8, true);
      var td = sibling(th_8);
      var text_10 = only_child(td);
      var node_3 = sibling(td);
      {
        var consequent_3 = ($$anchor3) => {
          var td_1 = root_110();
          var text_11 = only_child(td_1, true);
          template_effect(
            ($0) => set_text(text_11, $0),
            [() => formatTemperature(get(step).outdoor, $$props.locale)],
          );
          append($$anchor3, td_1);
        };
        if_block(node_3, ($$render) => {
          if (get(showOutdoor)) $$render(consequent_3);
        });
      }
      var td_2 = sibling(node_3);
      var text_12 = only_child(td_2, true);
      var td_3 = sibling(td_2);
      var text_13 = only_child(td_3, true);
      var td_4 = sibling(td_3);
      var text_14 = only_child(td_4, true);
      var node_4 = sibling(td_4);
      {
        var consequent_4 = ($$anchor3) => {
          var td_5 = root_110();
          var text_15 = only_child(td_5, true);
          template_effect(
            ($0) => set_text(text_15, $0),
            [() => formatTemperature(get(step).emitter, $$props.locale)],
          );
          append($$anchor3, td_5);
        };
        if_block(node_4, ($$render) => {
          if (get(showEmitter)) $$render(consequent_4);
        });
      }
      var node_5 = sibling(node_4);
      {
        var consequent_5 = ($$anchor3) => {
          var td_6 = root_110();
          var text_16 = only_child(td_6, true);
          template_effect(
            ($0) => set_text(text_16, $0),
            [
              () =>
                formatNumber(
                  segmentAt(get(price), Date.parse(get(step).start))?.value,
                  $$props.locale,
                  2,
                ),
            ],
          );
          append($$anchor3, td_6);
        };
        if_block(node_5, ($$render) => {
          if (get(showPrice)) $$render(consequent_5);
        });
      }
      reset(tr_1);
      template_effect(
        ($0, $1, $2, $3, $4) => {
          set_text(text_9, $0);
          set_text(text_10, `${$1 ?? ""}\xA0\xB0C`);
          set_text(text_12, $2);
          set_text(text_13, $3);
          set_text(text_14, $4);
        },
        [
          () => formatClock(get(step).start, $$props.locale, $$props.hour12),
          () => formatSigned(adjustment(get(step).offset), $$props.locale),
          () => formatTemperature(get(step).simulated_outdoor, $$props.locale),
          () => formatTemperature(get(step).indoor, $$props.locale),
          () => formatHeat(get(step).heat, $$props.locale),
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
      set_text(text_4, $3);
      set_text(text_5, $4);
      set_text(text_6, $5);
    },
    [
      () => $$props.t("table_show"),
      () => $$props.t("table_time"),
      () => $$props.t("panel_change"),
      () => $$props.t("series_sent"),
      () => $$props.t("panel_indoor"),
      () => $$props.t("series_heat"),
    ],
  );
  append($$anchor, details);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/indoor.ts
var NEAR_MINIMUM = 1;
var COLD_ROOM_RECOVERY = 0.3;
function median(values) {
  if (values.length === 0) {
    return null;
  }
  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[half] ?? null)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}
function vote(sensors) {
  return {
    middle: median(sensors.flatMap((sensor) => sensor.value ?? [])),
    readings: sensors,
  };
}
function nearMinimum(readings, minimum) {
  return (
    minimum !== null &&
    readings.some(
      (reading2) =>
        reading2.value !== null && reading2.value <= minimum + NEAR_MINIMUM,
    )
  );
}
function scale(readings, middle, limits = []) {
  const values = [
    ...readings.flatMap((reading2) => reading2.value ?? []),
    middle,
    ...limits,
  ];
  const low = Math.floor(Math.min(...values) * 2 - 1) / 2;
  const high = Math.ceil(Math.max(...values) * 2 + 1) / 2;
  return {
    low,
    high,
    at: (value) => ((value - low) / (high - low)) * 100,
  };
}
function joinSensors(entityIds) {
  return [...new Set(entityIds.filter((entityId) => entityId !== ""))].join(
    ",",
  );
}
function splitSensors(text2) {
  return [
    ...new Set(
      text2
        .split(",")
        .map((entityId) => entityId.trim())
        .filter((entityId) => entityId !== ""),
    ),
  ];
}

// custom_components/kompromiss/frontend/src/lib/components/IndoorVote.svelte
var root6 = from_html(`<p class="kmp-vote-alert" role="alert"> </p>`);
var root_111 = from_html(`<span class="kmp-vote-cold"></span>`);
var root_210 = from_html(`<span class="kmp-vote-maximum"></span>`);
var root_35 = from_html(`<span data-limit="minimum"> </span>`);
var root_43 = from_html(`<span data-limit="maximum"> </span>`);
var root_53 = from_html(`<p class="kmp-vote-limits"><!> <!></p>`);
var root_63 = from_html(`<span class="kmp-vote-dot"></span>`);
var root_73 = from_html(`<small> </small>`);
var root_83 = from_html(
  `<li><span class="kmp-vote-name"> </span> <span class="kmp-vote-track" aria-hidden="true"><!></span> <span class="kmp-vote-value"><!> <!></span></li>`,
);
var root_93 = from_html(
  `<section class="kmp-vote" aria-labelledby="kmp-vote-title"><h3 id="kmp-vote-title"> </h3> <p class="kmp-vote-intro"> <!></p> <!> <div class="kmp-vote-plot"><span class="kmp-vote-guide" aria-hidden="true"><!> <!></span> <!> <ul></ul> <p class="kmp-vote-axis"><span class="kmp-value mark" data-series="indoor"> </span></p></div></section>`,
);
function IndoorVote($$anchor, $$props) {
  push($$props, true);
  let minimum = prop($$props, "minimum", 3, null),
    maximum = prop($$props, "maximum", 3, null);
  const rows = user_derived(() =>
    $$props.readings.toSorted(
      (a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity),
    ),
  );
  const showMinimum = user_derived(() =>
    nearMinimum($$props.readings, minimum()),
  );
  const axis = user_derived(() =>
    scale($$props.readings, $$props.middle, [
      ...(maximum() === null ? [] : [maximum()]),
      ...(get(showMinimum) && minimum() !== null ? [minimum()] : []),
    ]),
  );
  const reporting = user_derived(
    () => $$props.readings.filter((r2) => r2.value !== null).length,
  );
  const coldRooms = user_derived(() =>
    $$props.readings
      .filter((reading2) => reading2.too_cold)
      .map((reading2) => reading2.name ?? reading2.entity_id),
  );
  function below(reading2) {
    return (
      minimum() !== null &&
      reading2.value !== null &&
      reading2.value < minimum()
    );
  }
  function note(reading2) {
    if (reading2.value === null) {
      return $$props.t("vote_missing");
    }
    return below(reading2) || reading2.too_cold
      ? $$props.t("vote_below")
      : null;
  }
  var section = root_93();
  var h3 = child(section);
  var text_1 = only_child(h3, true);
  var p = sibling(h3, 2);
  var text_2 = child(p);
  var node = sibling(text_2);
  {
    var consequent = ($$anchor2) => {
      var text_3 = text();
      template_effect(
        ($0) => set_text(text_3, $0),
        [() => $$props.t("vote_two")],
      );
      append($$anchor2, text_3);
    };
    if_block(node, ($$render) => {
      if (get(reporting) === 2) $$render(consequent);
    });
  }
  reset(p);
  var node_1 = sibling(p, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root6();
      var text_4 = only_child(p_1, true);
      template_effect(
        ($0) => set_text(text_4, $0),
        [
          () =>
            $$props.t("vote_cold_rooms", {
              rooms: get(coldRooms).join(", "),
              recovered: formatTemperature(
                minimum() + COLD_ROOM_RECOVERY,
                $$props.locale,
              ),
            }),
        ],
      );
      append($$anchor2, p_1);
    };
    if_block(node_1, ($$render) => {
      if (get(coldRooms).length > 0 && minimum() !== null)
        $$render(consequent_1);
    });
  }
  var div = sibling(node_1, 2);
  let styles;
  var span = child(div);
  let styles_1;
  var node_2 = child(span);
  {
    var consequent_2 = ($$anchor2) => {
      var span_1 = root_111();
      let styles_2;
      template_effect(
        ($0) => (styles_2 = set_style(span_1, "", styles_2, { "--at": $0 })),
        [() => `${get(axis).at(minimum()) ?? ""}%`],
      );
      append($$anchor2, span_1);
    };
    if_block(node_2, ($$render) => {
      if (get(showMinimum) && minimum() !== null) $$render(consequent_2);
    });
  }
  var node_3 = sibling(node_2, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var span_2 = root_210();
      let styles_3;
      template_effect(
        ($0) => (styles_3 = set_style(span_2, "", styles_3, { "--at": $0 })),
        [() => `${get(axis).at(maximum()) ?? ""}%`],
      );
      append($$anchor2, span_2);
    };
    if_block(node_3, ($$render) => {
      if (maximum() !== null) $$render(consequent_3);
    });
  }
  reset(span);
  var node_4 = sibling(span, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var p_2 = root_53();
      var node_5 = child(p_2);
      {
        var consequent_4 = ($$anchor3) => {
          var span_3 = root_35();
          let styles_4;
          var text_5 = only_child(span_3);
          template_effect(
            ($0, $1, $2) => {
              styles_4 = set_style(span_3, "", styles_4, { "--at": $0 });
              set_text(text_5, `${$1 ?? ""} ${$2 ?? ""}`);
            },
            [
              () => `${get(axis).at(minimum()) ?? ""}%`,
              () => $$props.t("vote_minimum"),
              () => formatTemperature(minimum(), $$props.locale),
            ],
          );
          append($$anchor3, span_3);
        };
        if_block(node_5, ($$render) => {
          if (get(showMinimum) && minimum() !== null) $$render(consequent_4);
        });
      }
      var node_6 = sibling(node_5, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var span_4 = root_43();
          let styles_5;
          var text_6 = only_child(span_4);
          template_effect(
            ($0, $1, $2) => {
              set_attribute2(
                span_4,
                "data-side",
                $$props.middle > maximum() ? "left" : "right",
              );
              styles_5 = set_style(span_4, "", styles_5, { "--at": $0 });
              set_text(text_6, `${$1 ?? ""} ${$2 ?? ""}`);
            },
            [
              () => `${get(axis).at(maximum()) ?? ""}%`,
              () => $$props.t("vote_maximum"),
              () => formatTemperature(maximum(), $$props.locale),
            ],
          );
          append($$anchor3, span_4);
        };
        if_block(node_6, ($$render) => {
          if (maximum() !== null) $$render(consequent_5);
        });
      }
      reset(p_2);
      append($$anchor2, p_2);
    };
    if_block(node_4, ($$render) => {
      if (maximum() !== null || get(showMinimum)) $$render(consequent_6);
    });
  }
  var ul = sibling(node_4, 2);
  each(
    ul,
    21,
    () => get(rows),
    (reading2) => reading2.entity_id,
    ($$anchor2, reading2) => {
      const text2 = user_derived(() => note(get(reading2)));
      var li = root_83();
      var span_5 = child(li);
      var text_7 = only_child(span_5, true);
      var span_6 = sibling(span_5, 2);
      var node_7 = child(span_6);
      {
        var consequent_7 = ($$anchor3) => {
          var span_7 = root_63();
          let styles_6;
          template_effect(
            ($0) =>
              (styles_6 = set_style(span_7, "", styles_6, { "--at": $0 })),
            [() => `${get(axis).at(get(reading2).value) ?? ""}%`],
          );
          append($$anchor3, span_7);
        };
        if_block(node_7, ($$render) => {
          if (get(reading2).value !== null) $$render(consequent_7);
        });
      }
      reset(span_6);
      var span_8 = sibling(span_6, 2);
      var node_8 = child(span_8);
      {
        var consequent_8 = ($$anchor3) => {
          var text_8 = text();
          template_effect(
            ($0) => set_text(text_8, $0),
            [() => formatTemperature(get(reading2).value, $$props.locale)],
          );
          append($$anchor3, text_8);
        };
        if_block(node_8, ($$render) => {
          if (get(reading2).value !== null) $$render(consequent_8);
        });
      }
      var node_9 = sibling(node_8, 2);
      {
        var consequent_9 = ($$anchor3) => {
          var small = root_73();
          var text_9 = only_child(small, true);
          template_effect(() => set_text(text_9, get(text2)));
          append($$anchor3, small);
        };
        if_block(node_9, ($$render) => {
          if (get(text2)) $$render(consequent_9);
        });
      }
      reset(span_8);
      reset(li);
      template_effect(
        ($0) => {
          set_attribute2(li, "data-below", $0);
          set_attribute2(
            li,
            "data-missing",
            get(reading2).value === null ? "" : void 0,
          );
          set_attribute2(
            li,
            "data-middle",
            get(reading2).value === $$props.middle ? "" : void 0,
          );
          set_attribute2(span_5, "title", get(reading2).entity_id);
          set_text(text_7, get(reading2).name ?? get(reading2).entity_id);
        },
        [() => (below(get(reading2)) || get(reading2).too_cold ? "" : void 0)],
      );
      append($$anchor2, li);
    },
  );
  reset(ul);
  var p_3 = sibling(ul, 2);
  let styles_7;
  var span_9 = child(p_3);
  var text_10 = only_child(span_9, true);
  reset(p_3);
  reset(div);
  reset(section);
  template_effect(
    ($0, $1, $2, $3, $4) => {
      set_text(text_1, $0);
      set_text(text_2, `${$1 ?? ""} `);
      styles = set_style(div, "", styles, { "--rows": get(rows).length + 1 });
      styles_1 = set_style(span, "", styles_1, { "--middle": $2 });
      styles_7 = set_style(p_3, "", styles_7, { "--middle": $3 });
      set_text(text_10, $4);
    },
    [
      () => $$props.t("vote_title"),
      () =>
        $$props.t("vote_middle", {
          value: formatTemperature($$props.middle, $$props.locale),
        }),
      () => `${get(axis).at($$props.middle) ?? ""}%`,
      () => `${get(axis).at($$props.middle) ?? ""}%`,
      () => formatTemperature($$props.middle, $$props.locale),
    ],
  );
  append($$anchor, section);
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
function explain(step, source2) {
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
          : { key: "prices_empty", values: { source: source2 } },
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
var root7 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"></path></svg>`,
);
var root_113 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M8 3.5v5.5M8 12v.5"></path></svg>`,
);
var root_211 = from_html(`<span class="kmp-value mark"> </span>`);
var root_36 = from_html(`<p class="kmp-step-sensor"> </p>`);
var root_44 = from_html(`<p> </p>`);
var root_54 = from_html(
  `<li><span class="kmp-marker" aria-hidden="true"><!></span> <div class="kmp-step"><p class="kmp-step-label"><span> </span> <span class="sr-only"> </span> <!></p> <!> <!></div></li>`,
);
var root_64 = from_html(
  `<section class="kmp-checklist" aria-labelledby="kmp-checklist-title"><h2 id="kmp-checklist-title"> </h2> <ol aria-live="polite"></ol></section>`,
);
function StartupChecklist($$anchor, $$props) {
  push($$props, true);
  const items = user_derived(() => checklist($$props.snapshot.readiness));
  const source2 = user_derived(() => $$props.snapshot.price.source?.name ?? "");
  function label({ step }) {
    switch (step.step) {
      case "outdoor_sensor": {
        return $$props.t("step_outdoor_sensor");
      }
      case "indoor_sensor": {
        return $$props.t("step_indoor_sensor");
      }
      case "prices": {
        return $$props.t("step_prices", { source: get(source2) });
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
      : explain(item.step, get(source2)).map(({ key: key2, values }) =>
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
  var section = root_64();
  var h2 = child(section);
  var text2 = only_child(h2, true);
  var ol = sibling(h2, 2);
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
      var li = root_54();
      var span = child(li);
      var node = child(span);
      {
        var consequent = ($$anchor3) => {
          var svg = root7();
          append($$anchor3, svg);
        };
        var consequent_1 = ($$anchor3) => {
          var svg_1 = root_113();
          append($$anchor3, svg_1);
        };
        if_block(node, ($$render) => {
          if (get(item).phase === "done") $$render(consequent);
          else if (get(item).phase === "failed") $$render(consequent_1, 1);
        });
      }
      reset(span);
      var div = sibling(span, 2);
      var p = child(div);
      var span_1 = child(p);
      var text_1 = only_child(span_1, true);
      var span_2 = sibling(span_1, 2);
      var text_2 = only_child(span_2, true);
      var node_1 = sibling(span_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var span_3 = root_211();
          var text_3 = only_child(span_3, true);
          template_effect(() => {
            set_attribute2(span_3, "data-series", get(value).series);
            set_text(text_3, get(value).text);
          });
          append($$anchor3, span_3);
        };
        if_block(node_1, ($$render) => {
          if (get(value)) $$render(consequent_2);
        });
      }
      reset(p);
      var node_2 = sibling(p, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var p_1 = root_36();
          var text_4 = only_child(p_1, true);
          template_effect(() => set_text(text_4, get(sensor)));
          append($$anchor3, p_1);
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
          var p_2 = root_44();
          set_class(
            p_2,
            1,
            clsx2(index2 === 0 ? "kmp-step-detail" : "kmp-step-hint"),
          );
          var text_5 = only_child(p_2, true);
          template_effect(() => set_text(text_5, get(line)));
          append($$anchor3, p_2);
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
          set_text(text_1, $0);
          set_text(text_2, $1);
        },
        [() => label(get(item)), () => $$props.t(`phase_${get(item).phase}`)],
      );
      append($$anchor2, li);
    },
  );
  reset(ol);
  reset(section);
  template_effect(
    ($0) => set_text(text2, $0),
    [() => $$props.t("checklist_title")],
  );
  append($$anchor, section);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/learning.ts
var CHECKS_PER_HOUR = 4;
function clamp(value) {
  return Math.min(Math.max(value, 0), 1);
}
function learningSteps(learning) {
  const progress = learning.progress;
  const swing = progress.swing ?? 0;
  const error = progress.error ?? null;
  const steps = [
    {
      step: "history",
      done: progress.history_hours >= progress.history_needed,
      share: progress.history_hours / progress.history_needed,
    },
    {
      step: "variation",
      // A confident fit has seen enough variation, wherever it was.
      done:
        swing >= progress.swing_needed || learning.fit?.confidence === "high",
      share: swing / progress.swing_needed,
    },
    { step: "fit", done: learning.fitted, share: null },
    {
      step: "forecasts",
      done: progress.forecasts >= progress.forecasts_needed,
      share: progress.forecasts / progress.forecasts_needed,
    },
    {
      step: "error",
      done: error !== null && error <= progress.error_needed,
      // As trust earns it: full at error_needed, nothing at twice that.
      share: error === null ? 0 : 2 - error / progress.error_needed,
    },
  ];
  let first = true;
  return steps.map(({ step, done: done3, share }) => {
    let phase = "done";
    if (!done3) {
      phase = first || (share ?? 0) > 0 ? "current" : "pending";
      first = false;
    }
    return { step, phase, share: share === null ? null : clamp(share) };
  });
}
function checksHoursLeft(learning) {
  const { forecasts, forecasts_needed: needed } = learning.progress;
  return Math.ceil(Math.max(needed - forecasts, 0) / CHECKS_PER_HOUR);
}
function historyHoursLeft(learning) {
  const { history_hours: hours, history_needed: needed } = learning.progress;
  return Math.ceil(Math.max(needed - hours, 0));
}

// custom_components/kompromiss/frontend/src/lib/components/ForecastView.svelte
var root8 = from_html(`<span> </span>`);
var root_114 = from_html(`<div><dt> </dt> <dd> </dd></div>`);
var root_212 = from_html(`<span class="kmp-next"> </span>`);
var root_37 = from_html(`<p class="kmp-check" role="status"> </p>`);
var root_45 = from_html(`<button type="button"> </button>`);
var root_55 = from_html(
  `<div class="kmp-history"><div class="kmp-history-choice"><span id="kmp-past-label"> </span> <div class="kmp-segmented" role="group" aria-labelledby="kmp-past-label"></div></div> <div class="kmp-history-choice"><span aria-hidden="true"> </span> <div class="kmp-segmented" role="group"></div> <span aria-hidden="true"> </span></div></div>`,
);
var root_65 = from_html(`<p class="kmp-accuracy"> </p>`);
var root_74 = from_html(
  `<section class="kmp-hero" aria-live="polite"><p><!></p></section> <dl class="kmp-facts"><div><dt> </dt> <dd> </dd></div> <div><dt> </dt> <dd> </dd></div> <div><dt> </dt> <dd> </dd></div> <!> <!> <div><dt> </dt> <dd> </dd></div> <!> <!> <p class="kmp-solved"><!> <!></p></dl> <!> <!> <!> <!> <!> <!> <!> <!>`,
  1,
);
var root_84 = from_html(`<!> <div class="kmp-footnote"><!></div>`, 1);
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
          var span = root8();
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
  const HISTORY_HOURS = 24;
  const PAST_CHOICES = [0, 6, 24];
  const LEAD_CHOICES = [1, 3, 6];
  const ENOUGH = 4;
  const REFRESH = 6e4;
  function remembered(key2, choices, fallback2) {
    try {
      const stored = globalThis.localStorage.getItem(key2);
      return stored !== null && choices.includes(Number(stored))
        ? Number(stored)
        : fallback2;
    } catch {
      return fallback2;
    }
  }
  function remember(key2, value) {
    try {
      globalThis.localStorage.setItem(key2, String(value));
    } catch {}
  }
  let pastHours = state(proxy(remembered("kompromiss.past", PAST_CHOICES, 6)));
  let lead = state(proxy(remembered("kompromiss.lead", LEAD_CHOICES, 3)));
  let history = state(null);
  let historyError = state(null);
  let recorded = state(null);
  function choosePast(hours) {
    set(pastHours, hours, true);
    remember("kompromiss.past", hours);
  }
  function chooseLead(hours) {
    set(lead, hours, true);
    remember("kompromiss.lead", hours);
  }
  let loadedEntry = "";
  let loadedAt = 0;
  user_effect(() => {
    const entryId = $$props.snapshot.entry_id;
    void $$props.snapshot.solved_at;
    if (entryId !== loadedEntry) {
      set(history, null);
      set(historyError, null);
      set(recorded, null);
      loadedAt = 0;
    }
    const wait2 = Math.max(0, loadedAt + REFRESH - Date.now());
    const timer = setTimeout(() => {
      loadedEntry = entryId;
      loadedAt = Date.now();
      void loadHistory(entryId);
    }, wait2);
    return () => clearTimeout(timer);
  });
  async function loadRecorded(entryId, entityIds) {
    try {
      const reply =
        entityIds.length > 0
          ? await $$props.session.recorded(
              entityIds,
              new Date(Date.now() - HISTORY_HOURS * 36e5),
            )
          : null;
      if (loadedEntry === entryId) {
        set(recorded, reply, true);
      }
    } catch {
      if (loadedEntry === entryId) {
        set(recorded, null);
      }
    }
  }
  async function loadHistory(entryId) {
    void loadRecorded(
      entryId,
      [get(supply).entity_id, get(supply).setpoint_entity_id ?? null].filter(
        (entityId) => entityId !== null,
      ),
    );
    try {
      const reply = await $$props.session.history(entryId, HISTORY_HOURS);
      if (loadedEntry !== entryId) {
        return;
      }
      set(history, reply, true);
      set(historyError, null);
    } catch (cause) {
      if (loadedEntry !== entryId) {
        return;
      }
      set(
        historyError,
        cause instanceof Error ? cause.message : String(cause),
        true,
      );
    }
  }
  const accuracy = user_derived(() =>
    get(history)?.accuracy.find((item) => item.lead === get(lead)),
  );
  const accuracyText = user_derived(() => {
    if (!get(history) || !get(accuracy)) {
      return null;
    }
    if (
      get(accuracy).count < ENOUGH ||
      get(accuracy).mean_abs === null ||
      get(accuracy).bias === null
    ) {
      return $$props.t("accuracy_collecting", { lead: get(lead) });
    }
    const measured = $$props.t("accuracy", {
      hours: HISTORY_HOURS,
      lead: get(lead),
      error: formatTemperature(get(accuracy).mean_abs, $$props.locale),
    });
    const still = get(accuracy).no_change_mean_abs;
    const sentence2 =
      still === null || still === void 0
        ? measured
        : `${measured} ${$$props.t("accuracy_no_change", { still: formatTemperature(still, $$props.locale) })}`;
    if (Math.abs(get(accuracy).bias) < 0.05) {
      return sentence2;
    }
    const lean = $$props.t(
      get(accuracy).bias > 0 ? "accuracy_warmer" : "accuracy_colder",
      {
        bias: formatTemperature(Math.abs(get(accuracy).bias), $$props.locale),
      },
    );
    return `${sentence2} ${lean}`;
  });
  const THRESHOLD = 0.2;
  const now = user_derived(() => $$props.snapshot.now);
  const target = user_derived(() =>
    Number($$props.snapshot.settings.target_temperature),
  );
  const minimum = user_derived(() =>
    Number($$props.snapshot.settings.minimum_indoor_temperature),
  );
  const maximum = user_derived(() =>
    Number($$props.snapshot.settings.maximum_indoor_temperature),
  );
  const paused = user_derived(() => $$props.snapshot.enabled === false);
  const hasPlan = user_derived(
    () =>
      $$props.snapshot.plan.length > 0 && get(now).simulated_outdoor !== null,
  );
  const heroKey = user_derived(() => {
    if (get(paused)) {
      return "hero_paused";
    }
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
  const supply = user_derived(() => $$props.snapshot.supply);
  const disturbance = user_derived(
    () => $$props.snapshot.learning.filter.disturbance,
  );
  const supplyNotes = {
    catching_up: "supply_note_catching_up",
    real_outdoor: "supply_note_real_outdoor",
    warmer: "supply_note_warmer",
    colder: "supply_note_colder",
  };
  const supplyNote = user_derived(() => {
    const key2 = supplyNotes[get(supply).status];
    return key2
      ? $$props.t(key2, {
          measured: formatTemperature(get(supply).measured, $$props.locale),
          expected: formatTemperature(get(supply).expected, $$props.locale),
          real: formatTemperature(get(supply).expected_real, $$props.locale),
        })
      : null;
  });
  let clock = state(proxy(Date.now()));
  user_effect(() => {
    const timer = setInterval(() => {
      set(clock, Date.now(), true);
    }, 1e3);
    return () => clearInterval(timer);
  });
  const nextPlan = user_derived(() => {
    if ($$props.snapshot.next_plan_at === null) {
      return null;
    }
    const left = $$props.snapshot.next_plan_at * 1e3 - get(clock);
    return left > 0
      ? $$props.t("fact_next", { countdown: formatCountdown(left) })
      : $$props.t("fact_next_due");
  });
  const output = user_derived(() => $$props.snapshot.output);
  const outputFact = user_derived(() => {
    if (!get(output).entity_id) {
      return $$props.t("output_none");
    }
    if (get(output).error === "unavailable") {
      return $$props.t("output_unavailable");
    }
    return get(output).error
      ? $$props.t("output_failed")
      : formatTemperature(get(output).value, $$props.locale);
  });
  const outputNote = user_derived(() => {
    if (!get(output).entity_id || get(paused)) {
      return null;
    }
    if (get(output).error === "unavailable") {
      return $$props.t("output_note_unavailable", {
        entity: get(output).entity_id,
      });
    }
    if (get(output).error) {
      return $$props.t("output_note_failed", {
        entity: get(output).entity_id,
        error: get(output).error,
      });
    }
    return get(output).source === "fallback"
      ? $$props.t("output_note_fallback", {
          value: formatTemperature(get(output).value, $$props.locale),
        })
      : null;
  });
  const reported = user_derived(() => $$props.snapshot.reported);
  const reportedNote = user_derived(() =>
    get(reported).status === "differs"
      ? $$props.t("reported_note_differs", {
          value: formatTemperature(get(reported).value, $$props.locale),
          expected: formatTemperature(get(reported).expected, $$props.locale),
        })
      : null,
  );
  const heroParts = user_derived(() => parts($$props.t(get(heroKey))));
  const learningFact = user_derived(() => {
    const learning = $$props.snapshot.learning;
    if (learning.authority === null) {
      return null;
    }
    const waiting = learningSteps(learning).find(
      (item) => item.phase !== "done",
    );
    switch (waiting?.step) {
      case "history": {
        return $$props.t("learning_short_history", {
          left: formatNumber(historyHoursLeft(learning), $$props.locale, 0),
        });
      }
      case "variation": {
        return $$props.t("learning_short_variation");
      }
      case "fit": {
        const at = learning.progress.next_fit_at;
        if (at !== null) {
          return $$props.t("learning_short_fit", {
            time: formatClock(at * 1e3, $$props.locale, $$props.hour12),
          });
        }
        break;
      }
      case "forecasts": {
        return $$props.t("learning_short_forecasts", {
          left: formatNumber(checksHoursLeft(learning), $$props.locale, 0),
        });
      }
      default: {
        break;
      }
    }
    return $$props.t("learning_short_trust", {
      trust: formatNumber(learning.trust * 100, $$props.locale, 0),
    });
  });
  const values = user_derived(() => ({
    "{offset}": {
      text: formatTemperature(Math.abs(get(now).offset ?? 0), $$props.locale),
      mark: get(sentMark),
    },
  }));
  var fragment_3 = root_84();
  var node_2 = first_child(fragment_3);
  {
    var consequent_15 = ($$anchor2) => {
      var fragment_4 = root_74();
      var section = first_child(fragment_4);
      var p = child(section);
      var node_3 = child(p);
      sentence(node_3, () => get(heroParts));
      reset(p);
      reset(section);
      var dl = sibling(section, 2);
      var div = child(dl);
      var dt = child(div);
      var text_2 = only_child(dt, true);
      var dd = sibling(dt, 2);
      var text_3 = only_child(dd, true);
      reset(div);
      var div_1 = sibling(div, 2);
      var dt_1 = child(div_1);
      var text_4 = only_child(dt_1, true);
      var dd_1 = sibling(dt_1, 2);
      var text_5 = only_child(dd_1, true);
      reset(div_1);
      var div_2 = sibling(div_1, 2);
      var dt_2 = child(div_2);
      var text_6 = only_child(dt_2, true);
      var dd_2 = sibling(dt_2, 2);
      let classes_1;
      var text_7 = only_child(dd_2, true);
      reset(div_2);
      var node_4 = sibling(div_2, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var div_3 = root_114();
          var dt_3 = child(div_3);
          var text_8 = only_child(dt_3, true);
          var dd_3 = sibling(dt_3, 2);
          let classes_2;
          var text_9 = only_child(dd_3, true);
          reset(div_3);
          template_effect(
            ($0, $1) => {
              set_text(text_8, $0);
              classes_2 = set_class(dd_3, 1, "", null, classes_2, {
                muted: get(reported).status === "unavailable",
              });
              set_text(text_9, $1);
            },
            [
              () => $$props.t("fact_reported"),
              () =>
                get(reported).status === "unavailable"
                  ? $$props.t("output_unavailable")
                  : formatTemperature(get(reported).value, $$props.locale),
            ],
          );
          append($$anchor3, div_3);
        };
        if_block(node_4, ($$render) => {
          if (get(reported).status !== "no_sensor") $$render(consequent_1);
        });
      }
      var node_5 = sibling(node_4, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var div_4 = root_114();
          var dt_4 = child(div_4);
          var text_10 = only_child(dt_4, true);
          var dd_4 = sibling(dt_4, 2);
          var text_11 = only_child(dd_4, true);
          reset(div_4);
          template_effect(
            ($0, $1) => {
              set_text(text_10, $0);
              set_text(text_11, $1);
            },
            [
              () => $$props.t("fact_heat_pump"),
              () => $$props.t(`supply_${get(supply).status}`),
            ],
          );
          append($$anchor3, div_4);
        };
        if_block(node_5, ($$render) => {
          if (get(supply).status !== "no_sensor") $$render(consequent_2);
        });
      }
      var div_5 = sibling(node_5, 2);
      var dt_5 = child(div_5);
      var text_12 = only_child(dt_5, true);
      var dd_5 = sibling(dt_5, 2);
      var text_13 = only_child(dd_5);
      reset(div_5);
      var node_6 = sibling(div_5, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var div_6 = root_114();
          var dt_6 = child(div_6);
          var text_14 = only_child(dt_6, true);
          var dd_6 = sibling(dt_6, 2);
          var text_15 = only_child(dd_6, true);
          reset(div_6);
          template_effect(
            ($0, $1) => {
              set_attribute2(dt_6, "title", $0);
              set_text(text_14, $1);
              set_text(text_15, get(learningFact));
            },
            [
              () => $$props.t("fact_learning_help"),
              () => $$props.t("fact_learning"),
            ],
          );
          append($$anchor3, div_6);
        };
        if_block(node_6, ($$render) => {
          if (get(learningFact)) $$render(consequent_3);
        });
      }
      var node_7 = sibling(node_6, 2);
      {
        var consequent_4 = ($$anchor3) => {
          var div_7 = root_114();
          var dt_7 = child(div_7);
          var text_16 = only_child(dt_7, true);
          var dd_7 = sibling(dt_7, 2);
          var text_17 = only_child(dd_7);
          reset(div_7);
          template_effect(
            ($0, $1, $2) => {
              set_attribute2(dt_7, "title", $0);
              set_text(text_16, $1);
              set_text(text_17, `${$2 ?? ""}\xA0%`);
            },
            [
              () => $$props.t("fact_savings_help"),
              () => $$props.t("fact_savings"),
              () =>
                formatNumber($$props.snapshot.savings * 100, $$props.locale, 0),
            ],
          );
          append($$anchor3, div_7);
        };
        if_block(node_7, ($$render) => {
          if (
            $$props.snapshot.savings !== null &&
            $$props.snapshot.savings !== void 0
          )
            $$render(consequent_4);
        });
      }
      var p_1 = sibling(node_7, 2);
      var node_8 = child(p_1);
      {
        var consequent_5 = ($$anchor3) => {
          var text_18 = text();
          template_effect(
            ($0) => set_text(text_18, $0),
            [
              () =>
                $$props.t("fact_solved", {
                  time: formatClock(
                    $$props.snapshot.solved_at * 1e3,
                    $$props.locale,
                    $$props.hour12,
                    true,
                  ),
                  ms: formatNumber(
                    $$props.snapshot.computation_ms,
                    $$props.locale,
                    0,
                  ),
                }),
            ],
          );
          append($$anchor3, text_18);
        };
        var alternate_1 = ($$anchor3) => {
          var text_19 = text();
          template_effect(
            ($0) => set_text(text_19, $0),
            [() => $$props.t("fact_not_solved")],
          );
          append($$anchor3, text_19);
        };
        if_block(node_8, ($$render) => {
          if ($$props.snapshot.solved_at) $$render(consequent_5);
          else $$render(alternate_1, -1);
        });
      }
      var node_9 = sibling(node_8, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var span_1 = root_212();
          var text_20 = only_child(span_1, true);
          template_effect(() => set_text(text_20, get(nextPlan)));
          append($$anchor3, span_1);
        };
        if_block(node_9, ($$render) => {
          if (get(nextPlan)) $$render(consequent_6);
        });
      }
      reset(p_1);
      reset(dl);
      var node_10 = sibling(dl, 2);
      {
        var consequent_7 = ($$anchor3) => {
          var p_2 = root_37();
          var text_21 = only_child(p_2, true);
          template_effect(() => set_text(text_21, get(outputNote)));
          append($$anchor3, p_2);
        };
        if_block(node_10, ($$render) => {
          if (get(outputNote)) $$render(consequent_7);
        });
      }
      var node_11 = sibling(node_10, 2);
      {
        var consequent_8 = ($$anchor3) => {
          var p_3 = root_37();
          var text_22 = only_child(p_3, true);
          template_effect(() => set_text(text_22, get(reportedNote)));
          append($$anchor3, p_3);
        };
        if_block(node_11, ($$render) => {
          if (get(reportedNote)) $$render(consequent_8);
        });
      }
      var node_12 = sibling(node_11, 2);
      {
        var consequent_9 = ($$anchor3) => {
          var p_4 = root_37();
          var text_23 = only_child(p_4, true);
          template_effect(() => set_text(text_23, get(supplyNote)));
          append($$anchor3, p_4);
        };
        if_block(node_12, ($$render) => {
          if (get(supplyNote)) $$render(consequent_9);
        });
      }
      var node_13 = sibling(node_12, 2);
      {
        var consequent_10 = ($$anchor3) => {
          var p_5 = root_37();
          var text_24 = only_child(p_5, true);
          template_effect(
            ($0) => set_text(text_24, $0),
            [() => $$props.t("learning_probing")],
          );
          append($$anchor3, p_5);
        };
        if_block(node_13, ($$render) => {
          if ($$props.snapshot.learning.probing) $$render(consequent_10);
        });
      }
      var node_14 = sibling(node_13, 2);
      {
        var consequent_11 = ($$anchor3) => {
          var p_6 = root_37();
          var text_25 = only_child(p_6, true);
          template_effect(
            ($0) => set_text(text_25, $0),
            [() => $$props.t("prices_missing_plan")],
          );
          append($$anchor3, p_6);
        };
        if_block(node_14, ($$render) => {
          if (
            $$props.snapshot.price.enabled &&
            $$props.snapshot.price.followed === false
          )
            $$render(consequent_11);
        });
      }
      var node_15 = sibling(node_14, 2);
      {
        const tools = ($$anchor3) => {
          var div_8 = root_55();
          var div_9 = child(div_8);
          var span_2 = child(div_9);
          var text_26 = only_child(span_2, true);
          var div_10 = sibling(span_2, 2);
          each(
            div_10,
            20,
            () => PAST_CHOICES,
            (hours) => hours,
            ($$anchor4, hours) => {
              var button = root_45();
              var text_27 = only_child(button, true);
              template_effect(
                ($02) => {
                  set_attribute2(
                    button,
                    "aria-pressed",
                    get(pastHours) === hours,
                  );
                  set_text(text_27, $02);
                },
                [
                  () =>
                    hours === 0
                      ? $$props.t("history_off")
                      : $$props.t("history_hours", { hours }),
                ],
              );
              delegated("click", button, () => choosePast(hours));
              append($$anchor4, button);
            },
          );
          reset(div_10);
          reset(div_9);
          var div_11 = sibling(div_9, 2);
          var span_3 = child(div_11);
          var text_28 = only_child(span_3, true);
          var div_12 = sibling(span_3, 2);
          each(
            div_12,
            20,
            () => LEAD_CHOICES,
            (hours) => hours,
            ($$anchor4, hours) => {
              var button_1 = root_45();
              var text_29 = only_child(button_1, true);
              template_effect(
                ($02) => {
                  set_attribute2(button_1, "aria-pressed", get(lead) === hours);
                  set_text(text_29, $02);
                },
                [() => $$props.t("history_hours", { hours })],
              );
              delegated("click", button_1, () => chooseLead(hours));
              append($$anchor4, button_1);
            },
          );
          reset(div_12);
          var span_4 = sibling(div_12, 2);
          var text_30 = only_child(span_4, true);
          reset(div_11);
          reset(div_8);
          template_effect(
            ($02, $12, $22, $32) => {
              set_text(text_26, $02);
              set_text(text_28, $12);
              set_attribute2(div_12, "aria-label", $22);
              set_text(text_30, $32);
            },
            [
              () => $$props.t("history_past"),
              () => $$props.t("history_lead"),
              () => $$props.t("history_lead_label"),
              () => $$props.t("history_lead_after"),
            ],
          );
          append($$anchor3, div_8);
        };
        const lede = ($$anchor3) => {
          var fragment_7 = comment();
          var node_16 = first_child(fragment_7);
          {
            var consequent_12 = ($$anchor4) => {
              var p_7 = root_37();
              var text_31 = only_child(p_7, true);
              template_effect(
                ($02) => set_text(text_31, $02),
                [
                  () =>
                    $$props.t("history_failed", { error: get(historyError) }),
                ],
              );
              append($$anchor4, p_7);
            };
            var consequent_13 = ($$anchor4) => {
              var p_8 = root_65();
              var text_32 = only_child(p_8, true);
              template_effect(() => set_text(text_32, get(accuracyText)));
              append($$anchor4, p_8);
            };
            if_block(node_16, ($$render) => {
              if (get(historyError)) $$render(consequent_12);
              else if (get(accuracyText)) $$render(consequent_13, 1);
            });
          }
          append($$anchor3, fragment_7);
        };
        let $0 = user_derived(() => get(history)?.rows ?? []);
        let $1 = user_derived(
          () => $$props.snapshot.price.source?.currency ?? null,
        );
        let $2 = user_derived(() =>
          recordedPoints(
            get(supply).entity_id === null
              ? void 0
              : get(recorded)?.[get(supply).entity_id],
          ),
        );
        let $3 = user_derived(() =>
          recordedPoints(
            get(supply).setpoint_entity_id
              ? get(recorded)?.[get(supply).setpoint_entity_id]
              : void 0,
          ),
        );
        ForecastChart(node_15, {
          get plan() {
            return $$props.snapshot.plan;
          },
          get history() {
            return get($0);
          },
          get lead() {
            return get(lead);
          },
          get pastHours() {
            return get(pastHours);
          },
          get prices() {
            return $$props.snapshot.prices;
          },
          get priceEnabled() {
            return $$props.snapshot.price.enabled;
          },
          get currency() {
            return get($1);
          },
          get supplyNow() {
            return get(supply).measured;
          },
          get recordedSupply() {
            return get($2);
          },
          get recordedSetpoint() {
            return get($3);
          },
          get target() {
            return get(target);
          },
          get minimum() {
            return get(minimum);
          },
          get maximum() {
            return get(maximum);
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
          tools,
          lede,
          $$slots: { tools: true, lede: true },
        });
      }
      var node_17 = sibling(node_15, 2);
      {
        var consequent_14 = ($$anchor3) => {
          {
            let $0 = user_derived(() =>
              Number.isFinite(get(minimum)) ? get(minimum) : null,
            );
            let $1 = user_derived(() =>
              Number.isFinite(get(maximum)) ? get(maximum) : null,
            );
            IndoorVote($$anchor3, {
              get readings() {
                return $$props.snapshot.indoor_sensors;
              },
              get middle() {
                return get(now).indoor;
              },
              get minimum() {
                return get($0);
              },
              get maximum() {
                return get($1);
              },
              get t() {
                return $$props.t;
              },
              get locale() {
                return $$props.locale;
              },
            });
          }
        };
        if_block(node_17, ($$render) => {
          if (
            $$props.snapshot.indoor_sensors.length > 1 &&
            get(now).indoor !== null
          )
            $$render(consequent_14);
        });
      }
      var node_18 = sibling(node_17, 2);
      ForecastTable(node_18, {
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
        ($0, $1, $2, $3, $4, $5, $6, $7) => {
          set_text(text_2, $0);
          set_text(text_3, $1);
          set_text(text_4, $2);
          set_text(text_5, $3);
          set_text(text_6, $4);
          classes_1 = set_class(dd_2, 1, "", null, classes_1, {
            muted: !get(output).entity_id || get(output).error !== null,
          });
          set_text(text_7, get(outputFact));
          set_attribute2(dt_5, "title", $5);
          set_text(text_12, $6);
          set_text(text_13, `${$7 ?? ""}\xA0\xB0C/h`);
        },
        [
          () => $$props.t("fact_outdoor"),
          () => formatTemperature(get(now).outdoor, $$props.locale),
          () => $$props.t("fact_heat"),
          () => formatHeat(get(now).heat, $$props.locale),
          () => $$props.t("fact_output"),
          () => $$props.t("fact_unexplained_help"),
          () => $$props.t("fact_unexplained"),
          () => formatSigned(get(disturbance), $$props.locale),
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
      if (get(hasPlan)) $$render(consequent_15);
      else $$render(alternate_2, -1);
    });
  }
  var div_13 = sibling(node_2, 2);
  var node_19 = child(div_13);
  {
    let $0 = user_derived(() => $$props.t("simulation_note"));
    Banner2(node_19, {
      variant: "secondary",
      size: "sm",
      get text() {
        return get($0);
      },
    });
  }
  reset(div_13);
  append($$anchor, fragment_3);
  pop();
}
delegate(["click"]);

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
var constTrue = /* @__PURE__ */ constant(true);
var constFalse = /* @__PURE__ */ constant(false);
var constUndefined = /* @__PURE__ */ constant(void 0);
var constVoid = constUndefined;
function flow(ab, bc, cd, de, ef, fg, gh, hi, ij) {
  switch (arguments.length) {
    case 1:
      return ab;
    case 2:
      return function () {
        return bc(ab.apply(this, arguments));
      };
    case 3:
      return function () {
        return cd(bc(ab.apply(this, arguments)));
      };
    case 4:
      return function () {
        return de(cd(bc(ab.apply(this, arguments))));
      };
    case 5:
      return function () {
        return ef(de(cd(bc(ab.apply(this, arguments)))));
      };
    case 6:
      return function () {
        return fg(ef(de(cd(bc(ab.apply(this, arguments))))));
      };
    case 7:
      return function () {
        return gh(fg(ef(de(cd(bc(ab.apply(this, arguments)))))));
      };
    case 8:
      return function () {
        return hi(gh(fg(ef(de(cd(bc(ab.apply(this, arguments))))))));
      };
    case 9:
      return function () {
        return ij(hi(gh(fg(ef(de(cd(bc(ab.apply(this, arguments)))))))));
      };
  }
  return;
}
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
var isTagged = /* @__PURE__ */ dual(
  2,
  (self2, tag2) => hasProperty2(self2, "_tag") && self2["_tag"] === tag2,
);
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

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Result.js
var succeed2 = succeed;
var fail2 = fail;
var isFailure2 = isFailure;
var isSuccess2 = isSuccess;
var match = /* @__PURE__ */ dual(2, (self2, { onFailure, onSuccess }) =>
  isFailure2(self2) ? onFailure(self2.failure) : onSuccess(self2.success),
);

// custom_components/kompromiss/frontend/src/lib/settings.ts
var GROUPS = [
  "sensors",
  "output",
  "comfort",
  "price",
  "weather",
  "heat_pump",
  "building",
  "optimizer",
];
var OUTDOOR_SENSOR = "outdoor_temperature_sensor";
var INDOOR_SENSOR = "indoor_temperature_sensor";
var SENSOR_DEFINITIONS = [
  [OUTDOOR_SENSOR, "sensor"],
  [INDOOR_SENSOR, "sensors"],
].map(([key2, kind]) => ({
  key: key2,
  group: "sensors",
  kind,
  default: "",
  minimum: null,
  maximum: null,
  step: null,
  unit: null,
}));
function withSensors(settings, sensors) {
  return {
    ...settings,
    [OUTDOOR_SENSOR]: sensors.outdoor ?? "",
    [INDOOR_SENSOR]: joinSensors(sensors.indoor),
  };
}
function splitChanges(changes, saved) {
  const {
    [OUTDOOR_SENSOR]: outdoor,
    [INDOOR_SENSOR]: indoor,
    ...options
  } = changes;
  const sensors =
    outdoor === void 0 && indoor === void 0
      ? null
      : {
          outdoor: String(outdoor ?? saved[OUTDOOR_SENSOR] ?? ""),
          indoor: splitSensors(String(indoor ?? saved[INDOOR_SENSOR] ?? "")),
        };
  return { sensors, options };
}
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
    return succeed2(raw === true);
  }
  const text2 = String(raw).trim();
  if (
    ["text", "sensor", "price_source", "output", "weather"].includes(
      definition.kind,
    )
  ) {
    return succeed2(text2);
  }
  if (definition.kind === "sensors") {
    return succeed2(joinSensors(splitSensors(text2)));
  }
  if (text2 === "") {
    return fail2("required");
  }
  const value = Number(text2.replace(",", ".").replace("\u2212", "-"));
  if (!Number.isFinite(value)) {
    return fail2("not_a_number");
  }
  if (definition.kind === "integer" && !Number.isSafeInteger(value)) {
    return fail2("whole_number");
  }
  if (definition.minimum !== null && value < definition.minimum) {
    return fail2("too_low");
  }
  return definition.maximum !== null && value > definition.maximum
    ? fail2("too_high")
    : succeed2(value);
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
    if (isFailure2(parsed)) {
      errors[definition.key] = parsed.failure;
      continue;
    }
    if (parsed.success !== (saved[definition.key] ?? definition.default)) {
      changes[definition.key] = parsed.success;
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
    Number(values.maximum_indoor_temperature) <
    Number(values.target_temperature)
  ) {
    errors.maximum_indoor_temperature = "maximum_below_target";
  }
  if (
    Number(values.lowest_simulated_temperature) >=
    Number(values.highest_simulated_temperature)
  ) {
    errors.lowest_simulated_temperature = "lowest_above_highest";
  }
  const coldest = coldestForSupply(
    Number(values.heat_curve_slope),
    Number(values.heat_curve_intercept),
    Number(values.maximum_supply_temperature),
  );
  if (
    coldest !== null &&
    coldest >= Number(values.highest_simulated_temperature)
  ) {
    errors.maximum_supply_temperature = "supply_limit_above_highest";
  }
  for (const key2 of [OUTDOOR_SENSOR, INDOOR_SENSOR]) {
    if (values[key2] === "") {
      errors[key2] = "sensor_required";
    }
  }
  const outdoor = String(values[OUTDOOR_SENSOR] ?? "");
  if (
    values[INDOOR_SENSOR] !== void 0 &&
    outdoor !== "" &&
    splitSensors(String(values[INDOOR_SENSOR])).includes(outdoor)
  ) {
    errors[INDOOR_SENSOR] ??= "same_sensor";
  }
  return errors;
}
function coldestForSupply(slope, intercept, maximumSupply) {
  return [slope, intercept, maximumSupply].every((value) =>
    Number.isFinite(value),
  ) && slope < 0
    ? (maximumSupply - intercept) / slope
    : null;
}
function inGroup(definitions, group) {
  return definitions.filter((definition) => definition.group === group);
}

// custom_components/kompromiss/frontend/src/lib/components/HeatCurve.svelte
var root9 = from_svg(
  `<line stroke="var(--kmp-grid)"></line><text dy="0.32em" text-anchor="end"> </text>`,
  1,
);
var root_115 = from_svg(`<text text-anchor="middle"> </text>`);
var root_213 = from_svg(
  `<line stroke="var(--kmp-heat)" stroke-dasharray="4 3" opacity="0.7"></line>`,
);
var root_38 = from_svg(
  `<circle r="4" fill="var(--kmp-sent)"><title> </title></circle>`,
);
var root_46 = from_html(
  `<svg width="100%" role="img"><!><!><rect y="6" fill="var(--kmp-sent)" opacity="0.08"></rect><line stroke="var(--kmp-heat)" stroke-width="2" stroke-linecap="round"></line><!><!></svg> <small class="hint"> <!> <!></small>`,
  1,
);
var root_56 = from_html(`<figure class="kmp-curve"><h3> </h3> <!></figure>`);
function HeatCurve($$anchor, $$props) {
  push($$props, true);
  let sent = prop($$props, "sent", 3, null),
    measured = prop($$props, "measured", 3, null);
  const WIDTH = 440;
  const HEIGHT = 160;
  const LEFT = 36;
  const BOTTOM = 22;
  const valid = user_derived(
    () =>
      [$$props.slope, $$props.intercept, $$props.lowest, $$props.highest].every(
        (value) => Number.isFinite(value),
      ) && $$props.lowest < $$props.highest,
  );
  const outdoor = user_derived(() =>
    niceDomain([$$props.lowest, $$props.highest], 10, 5),
  );
  const supplyLimit = user_derived(() => {
    const coldest = coldestForSupply(
      $$props.slope,
      $$props.intercept,
      $$props.maximumSupply,
    );
    return coldest !== null &&
      coldest > $$props.lowest &&
      coldest < $$props.highest
      ? coldest
      : null;
  });
  const usableLowest = user_derived(() => get(supplyLimit) ?? $$props.lowest);
  const reading2 = user_derived(() =>
    sent() !== null &&
    measured() !== null &&
    Number.isFinite(sent()) &&
    Number.isFinite(measured())
      ? { sent: sent(), measured: measured() }
      : null,
  );
  const water = user_derived(() =>
    niceDomain(
      [
        $$props.slope * get(outdoor).domain[0] + $$props.intercept,
        $$props.slope * get(outdoor).domain[1] + $$props.intercept,
        ...(get(reading2) ? [get(reading2).measured] : []),
      ],
      10,
      3,
    ),
  );
  const x = user_derived(() => linear(get(outdoor).domain, [LEFT, WIDTH - 8]));
  const y = user_derived(() => linear(get(water).domain, [HEIGHT - BOTTOM, 6]));
  var figure = root_56();
  var h3 = child(figure);
  var text2 = only_child(h3, true);
  var node = sibling(h3, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var fragment = root_46();
      var svg = first_child(fragment);
      set_attribute2(svg, "viewBox", "0 0 440 160");
      var node_1 = child(svg);
      each(
        node_1,
        16,
        () => get(water).ticks,
        (tick2) => tick2,
        ($$anchor3, tick2) => {
          var fragment_1 = root9();
          var line = first_child(fragment_1);
          set_attribute2(line, "x1", LEFT);
          set_attribute2(line, "x2", WIDTH - 8);
          var text_1 = sibling(line);
          set_attribute2(text_1, "x", LEFT - 6);
          var text_2 = only_child(text_1, true);
          template_effect(
            ($0, $1, $2, $3) => {
              set_attribute2(line, "y1", $0);
              set_attribute2(line, "y2", $1);
              set_attribute2(text_1, "y", $2);
              set_text(text_2, $3);
            },
            [
              () => get(y)(tick2),
              () => get(y)(tick2),
              () => get(y)(tick2),
              () => formatNumber(tick2, $$props.locale, 0),
            ],
          );
          append($$anchor3, fragment_1);
        },
      );
      var node_2 = sibling(node_1);
      each(
        node_2,
        16,
        () => get(outdoor).ticks,
        (tick2) => tick2,
        ($$anchor3, tick2) => {
          var text_3 = root_115();
          set_attribute2(text_3, "y", HEIGHT - 6);
          var text_4 = only_child(text_3, true);
          template_effect(
            ($0, $1) => {
              set_attribute2(text_3, "x", $0);
              set_text(text_4, $1);
            },
            [() => get(x)(tick2), () => formatNumber(tick2, $$props.locale, 0)],
          );
          append($$anchor3, text_3);
        },
      );
      var rect = sibling(node_2);
      set_attribute2(rect, "height", HEIGHT - BOTTOM - 6);
      var line_1 = sibling(rect);
      var node_3 = sibling(line_1);
      {
        var consequent = ($$anchor3) => {
          var line_2 = root_213();
          set_attribute2(line_2, "x1", LEFT);
          set_attribute2(line_2, "x2", WIDTH - 8);
          template_effect(
            ($0, $1) => {
              set_attribute2(line_2, "y1", $0);
              set_attribute2(line_2, "y2", $1);
            },
            [
              () => get(y)($$props.maximumSupply),
              () => get(y)($$props.maximumSupply),
            ],
          );
          append($$anchor3, line_2);
        };
        if_block(node_3, ($$render) => {
          if (get(supplyLimit) !== null) $$render(consequent);
        });
      }
      var node_4 = sibling(node_3);
      {
        var consequent_1 = ($$anchor3) => {
          var circle = root_38();
          var title = child(circle);
          var text_5 = only_child(title, true);
          reset(circle);
          template_effect(
            ($0, $1, $2) => {
              set_attribute2(circle, "cx", $0);
              set_attribute2(circle, "cy", $1);
              set_text(text_5, $2);
            },
            [
              () =>
                get(x)(
                  Math.min(
                    get(outdoor).domain[1],
                    Math.max(get(outdoor).domain[0], get(reading2).sent),
                  ),
                ),
              () => get(y)(get(reading2).measured),
              () =>
                $$props.t("heat_curve_measured", {
                  supply: formatNumber(get(reading2).measured, $$props.locale),
                  sent: formatNumber(get(reading2).sent, $$props.locale),
                }),
            ],
          );
          append($$anchor3, circle);
        };
        if_block(node_4, ($$render) => {
          if (get(reading2)) $$render(consequent_1);
        });
      }
      reset(svg);
      var small = sibling(svg, 2);
      var text_6 = child(small);
      var node_5 = sibling(text_6);
      {
        var consequent_2 = ($$anchor3) => {
          var text_7 = text();
          template_effect(
            ($0) => set_text(text_7, $0),
            [
              () =>
                $$props.t("heat_curve_supply_limit", {
                  coldest: formatNumber(get(supplyLimit), $$props.locale, 1),
                }),
            ],
          );
          append($$anchor3, text_7);
        };
        if_block(node_5, ($$render) => {
          if (get(supplyLimit) !== null) $$render(consequent_2);
        });
      }
      var node_6 = sibling(node_5, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var text_8 = text();
          template_effect(
            ($0) => set_text(text_8, $0),
            [
              () =>
                $$props.t("heat_curve_measured", {
                  supply: formatNumber(get(reading2).measured, $$props.locale),
                  sent: formatNumber(get(reading2).sent, $$props.locale),
                }),
            ],
          );
          append($$anchor3, text_8);
        };
        if_block(node_6, ($$render) => {
          if (get(reading2)) $$render(consequent_3);
        });
      }
      reset(small);
      template_effect(
        ($0, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) => {
          set_attribute2(
            svg,
            "aria-label",
            `${$0 ?? ""}: ${$1 ?? ""} \xB0C (${$2 ?? ""} \xB0C), ${$3 ?? ""} \xB0C (${$4 ?? ""} \xB0C)`,
          );
          set_attribute2(rect, "x", $5);
          set_attribute2(rect, "width", $6);
          set_attribute2(line_1, "x1", $7);
          set_attribute2(line_1, "x2", $8);
          set_attribute2(line_1, "y1", $9);
          set_attribute2(line_1, "y2", $10);
          set_text(
            text_6,
            `${$11 ?? ""}
      ${$12 ?? ""} `,
          );
        },
        [
          () => $$props.t("heat_curve"),
          () =>
            formatNumber(
              $$props.slope * $$props.lowest + $$props.intercept,
              $$props.locale,
            ),
          () => formatNumber($$props.lowest, $$props.locale, 0),
          () =>
            formatNumber(
              $$props.slope * $$props.highest + $$props.intercept,
              $$props.locale,
            ),
          () => formatNumber($$props.highest, $$props.locale, 0),
          () => get(x)(get(usableLowest)),
          () => get(x)($$props.highest) - get(x)(get(usableLowest)),
          () => get(x)(get(outdoor).domain[0]),
          () => get(x)(get(outdoor).domain[1]),
          () =>
            get(y)($$props.slope * get(outdoor).domain[0] + $$props.intercept),
          () =>
            get(y)($$props.slope * get(outdoor).domain[1] + $$props.intercept),
          () => $$props.t("heat_curve_axes"),
          () => $$props.t("heat_curve_range"),
        ],
      );
      append($$anchor2, fragment);
    };
    if_block(node, ($$render) => {
      if (get(valid)) $$render(consequent_4);
    });
  }
  reset(figure);
  template_effect(($0) => set_text(text2, $0), [() => $$props.t("heat_curve")]);
  append($$anchor, figure);
  pop();
}

// custom_components/kompromiss/frontend/src/lib/components/LearnedModel.svelte
var root10 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"></path></svg>`,
);
var root_116 = from_html(`<p class="kmp-step-hint"> </p>`);
var root_214 = from_html(
  `<span class="kmp-learning-meter" aria-hidden="true"><span></span></span>`,
);
var root_39 = from_html(
  `<li><span class="kmp-marker" aria-hidden="true"><!></span> <div class="kmp-step"><p class="kmp-step-label"><span> </span> <span class="sr-only"> </span></p> <!> <!></div></li>`,
);
var root_47 = from_html(`<ol class="kmp-learning-steps"></ol>`);
var root_57 = from_html(`<p class="error" role="alert"> </p>`);
var root_66 = from_html(
  `<div class="kmp-learned wide"><h3> </h3> <p> </p> <p> </p> <p role="status"> </p> <!> <!> <dialog class="kmp-confirm" role="alertdialog"><h4> </h4> <p> </p> <div class="kmp-confirm-actions"><!> <!></div></dialog> <!></div>`,
);
function LearnedModel($$anchor, $$props) {
  const uid2 = props_id();
  push($$props, true);
  let clearing = state(false);
  let error = state(null);
  let confirmation = state(void 0);
  const model = user_derived(() => $$props.learning.model);
  const progress = user_derived(() => $$props.learning.progress);
  const steps = user_derived(() => learningSteps($$props.learning));
  const curveSource = {
    measured: "learned_curve_measured",
    setpoint: "learned_curve_setpoint",
    settings: "learned_curve_settings",
  };
  function hours(value) {
    return formatNumber(value, $$props.locale, value < 10 ? 1 : 0);
  }
  function percent(share) {
    return formatNumber(share * 100, $$props.locale, 0);
  }
  function detail(step) {
    switch (step) {
      case "history": {
        return $$props.t("learned_history_left", {
          have: formatNumber(
            Math.floor(get(progress).history_hours),
            $$props.locale,
            0,
          ),
          need: formatNumber(get(progress).history_needed, $$props.locale, 0),
          left: formatNumber(
            historyHoursLeft($$props.learning),
            $$props.locale,
            0,
          ),
        });
      }
      case "variation": {
        const text2 = $$props.t("learned_variation_left", {
          have: formatNumber(get(progress).swing ?? 0, $$props.locale, 1),
          need: formatNumber(get(progress).swing_needed, $$props.locale, 1),
        });
        return $$props.learning.probing
          ? `${text2} ${$$props.t("learned_variation_probing")}`
          : text2;
      }
      case "fit": {
        if (get(progress).next_fit_at === null) {
          return null;
        }
        const time = formatClock(
          get(progress).next_fit_at * 1e3,
          $$props.locale,
          $$props.hour12,
        );
        return $$props.t(
          $$props.learning.fit?.status === "ok"
            ? "learned_fit_rejected"
            : "learned_fit_next",
          { time },
        );
      }
      case "forecasts": {
        return $$props.t("learned_forecasts_left", {
          have: formatNumber(get(progress).forecasts, $$props.locale, 0),
          need: formatNumber(get(progress).forecasts_needed, $$props.locale, 0),
          left: formatNumber(
            checksHoursLeft($$props.learning),
            $$props.locale,
            0,
          ),
        });
      }
      case "error": {
        return get(progress).error === null
          ? $$props.t("learned_error_waiting")
          : $$props.t("learned_error_left", {
              have: formatNumber(get(progress).error, $$props.locale, 2),
              need: formatNumber(get(progress).error_needed, $$props.locale, 2),
            });
      }
    }
  }
  function confirmed() {
    get(confirmation)?.close();
    void clear2();
  }
  function backdrop(event2) {
    if (event2.target === get(confirmation)) {
      get(confirmation).close();
    }
  }
  async function clear2() {
    set(clearing, true);
    set(error, null);
    try {
      await $$props.session.clearLearned();
    } catch (cause) {
      set(
        error,
        $$props.t("learned_failed", {
          error: cause instanceof Error ? cause.message : String(cause),
        }),
        true,
      );
    } finally {
      set(clearing, false);
    }
  }
  var div = root_66();
  var h3 = child(div);
  var text_1 = only_child(h3, true);
  var p = sibling(h3, 2);
  var text_2 = only_child(p);
  var p_1 = sibling(p, 2);
  var text_3 = only_child(p_1, true);
  var p_2 = sibling(p_1, 2);
  var text_4 = only_child(p_2, true);
  var node = sibling(p_2, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var ol = root_47();
      each(
        ol,
        21,
        () => get(steps),
        (item) => item.step,
        ($$anchor3, item) => {
          const text2 = user_derived(() =>
            get(item).phase === "done" ? null : detail(get(item).step),
          );
          var li = root_39();
          var span = child(li);
          var node_1 = child(span);
          {
            var consequent = ($$anchor4) => {
              var svg = root10();
              append($$anchor4, svg);
            };
            if_block(node_1, ($$render) => {
              if (get(item).phase === "done") $$render(consequent);
            });
          }
          reset(span);
          var div_1 = sibling(span, 2);
          var p_3 = child(div_1);
          var span_1 = child(p_3);
          var text_5 = only_child(span_1, true);
          var span_2 = sibling(span_1, 2);
          var text_6 = only_child(span_2, true);
          reset(p_3);
          var node_2 = sibling(p_3, 2);
          {
            var consequent_1 = ($$anchor4) => {
              var p_4 = root_116();
              var text_7 = only_child(p_4, true);
              template_effect(() => set_text(text_7, get(text2)));
              append($$anchor4, p_4);
            };
            if_block(node_2, ($$render) => {
              if (get(text2)) $$render(consequent_1);
            });
          }
          var node_3 = sibling(node_2, 2);
          {
            var consequent_2 = ($$anchor4) => {
              var span_3 = root_214();
              var span_4 = child(span_3);
              let styles;
              reset(span_3);
              template_effect(
                () =>
                  (styles = set_style(span_4, "", styles, {
                    "inline-size": `${get(item).share * 100}%`,
                  })),
              );
              append($$anchor4, span_3);
            };
            if_block(node_3, ($$render) => {
              if (get(item).share !== null && get(item).phase !== "done")
                $$render(consequent_2);
            });
          }
          reset(div_1);
          reset(li);
          template_effect(
            ($0, $1) => {
              set_attribute2(li, "data-phase", get(item).phase);
              set_text(text_5, $0);
              set_text(text_6, $1);
            },
            [
              () => $$props.t(`learned_step_${get(item).step}`),
              () => $$props.t(`phase_${get(item).phase}`),
            ],
          );
          append($$anchor3, li);
        },
      );
      reset(ol);
      template_effect(
        ($0) => set_attribute2(ol, "aria-label", $0),
        [() => $$props.t("learned_progress")],
      );
      append($$anchor2, ol);
    };
    if_block(node, ($$render) => {
      if ($$props.learning.authority !== null) $$render(consequent_3);
    });
  }
  var node_4 = sibling(node, 2);
  Button(node_4, {
    variant: "secondary",
    type: "button",
    get loading() {
      return get(clearing);
    },
    get disabled() {
      return get(clearing);
    },
    onclick: () => get(confirmation)?.showModal(),
    children: ($$anchor2, $$slotProps) => {
      next();
      var text_8 = text();
      template_effect(
        ($0) => set_text(text_8, $0),
        [() => $$props.t("learned_clear")],
      );
      append($$anchor2, text_8);
    },
    $$slots: { default: true },
  });
  var dialog = sibling(node_4, 2);
  var h4 = child(dialog);
  var text_9 = only_child(h4, true);
  var p_5 = sibling(h4, 2);
  var text_10 = only_child(p_5, true);
  var div_2 = sibling(p_5, 2);
  var node_5 = child(div_2);
  Button(node_5, {
    variant: "secondary",
    type: "button",
    onclick: () => get(confirmation)?.close(),
    children: ($$anchor2, $$slotProps) => {
      next();
      var text_11 = text();
      template_effect(
        ($0) => set_text(text_11, $0),
        [() => $$props.t("cancel")],
      );
      append($$anchor2, text_11);
    },
    $$slots: { default: true },
  });
  var node_6 = sibling(node_5, 2);
  Button(node_6, {
    variant: "destructive",
    type: "button",
    onclick: confirmed,
    children: ($$anchor2, $$slotProps) => {
      next();
      var text_12 = text();
      template_effect(
        ($0) => set_text(text_12, $0),
        [() => $$props.t("learned_clear_confirm")],
      );
      append($$anchor2, text_12);
    },
    $$slots: { default: true },
  });
  reset(div_2);
  reset(dialog);
  bind_this(
    dialog,
    ($$value) => set(confirmation, $$value),
    () => get(confirmation),
  );
  var node_7 = sibling(dialog, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p_6 = root_57();
      var text_13 = only_child(p_6, true);
      template_effect(() => set_text(text_13, get(error)));
      append($$anchor2, p_6);
    };
    if_block(node_7, ($$render) => {
      if (get(error)) $$render(consequent_4);
    });
  }
  reset(div);
  template_effect(
    ($0, $1, $2, $3, $4, $5, $6, $7) => {
      set_text(text_1, $0);
      set_text(
        text_2,
        `${$1 ?? ""}
    ${$2 ?? ""}
    ${$3 ?? ""}`,
      );
      set_text(text_3, $4);
      set_text(text_4, $5);
      set_attribute2(dialog, "aria-labelledby", `${uid2}-title`);
      set_attribute2(dialog, "aria-describedby", `${uid2}-text`);
      set_attribute2(h4, "id", `${uid2}-title`);
      set_text(text_9, $6);
      set_attribute2(p_5, "id", `${uid2}-text`);
      set_text(text_10, $7);
    },
    [
      () => $$props.t("learned_model"),
      () =>
        $$props.t($$props.learning.fitted ? "learned_fitted" : "learned_prior"),
      () =>
        $$props.t("learned_gain", {
          gain: formatNumber(get(model).supply_gain, $$props.locale, 2),
        }),
      () =>
        $$props.t("learned_times", {
          fast: hours(get(model).fast_hours),
          slow: hours(get(model).slow_hours),
        }),
      () =>
        $$props.t(curveSource[$$props.learning.supply_curve.source], {
          intercept: formatNumber(
            $$props.learning.supply_curve.intercept,
            $$props.locale,
            1,
          ),
          slope: formatNumber(
            $$props.learning.supply_curve.slope,
            $$props.locale,
            2,
          ),
        }),
      () =>
        $$props.learning.authority === null
          ? $$props.t("learned_authority_full")
          : $$props.t("learned_authority", {
              trust: percent($$props.learning.trust),
              authority: formatNumber(
                $$props.learning.authority,
                $$props.locale,
                0,
              ),
            }),
      () => $$props.t("learned_clear_title"),
      () => $$props.t("learned_clear_text"),
    ],
  );
  delegated("click", dialog, backdrop);
  append($$anchor, div);
  pop();
}
delegate(["click"]);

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
var isSome2 = isSome;
var match2 = /* @__PURE__ */ dual(2, (self2, { onNone, onSome }) =>
  isNone2(self2) ? onNone() : onSome(self2.value),
);
var getOrElse = /* @__PURE__ */ dual(2, (self2, onNone) =>
  isNone2(self2) ? onNone() : self2.value,
);
var getOrUndefined = /* @__PURE__ */ getOrElse(constUndefined);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/array.js
var isArrayNonEmpty = (self2) => self2.length > 0;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/count.js
var normalize = (n) => (n > 0 ? Math.floor(n) : 0);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Array.js
var Array2 = globalThis.Array;
var fromIterable = (collection) =>
  Array2.isArray(collection) ? collection : Array2.from(collection);
var isArray = Array2.isArray;
var isArrayNonEmpty2 = isArrayNonEmpty;
var isReadonlyArrayNonEmpty = isArrayNonEmpty;
var empty = () => [];
var of = (a) => [a];
var map = /* @__PURE__ */ dual(2, (self2, f) => self2.map(f));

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
var applyOverlays = (map8, overlay) => {
  if (!overlay) return;
  applyOverlays(map8, overlay.parent);
  map8.set(overlay.key, overlay.value);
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
  const map8 = new Map(self2.base);
  applyOverlays(map8, self2.overlay);
  return (self2._flat = map8);
};
var copyMap = (self2) => {
  const map8 = new Map(self2._flat ?? self2.base);
  if (!self2._flat) applyOverlays(map8, self2.overlay);
  return map8;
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
var empty2 = () => emptyContext2;
var emptyContext2 = /* @__PURE__ */ makeUnsafe(/* @__PURE__ */ new Map());
var make2 = (key2, service3) =>
  makeUnsafe(/* @__PURE__ */ new Map([[key2.key, service3]]));
var add = /* @__PURE__ */ dual(3, (self2, key2, service3) =>
  addUnsafe(self2, key2.key, service3),
);
var addUnsafe = (self2, key2, service3) => {
  const impl = self2;
  const cacheRoot = fiberCachedKeys.has(key2) ? void 0 : impl.cacheRoot;
  const overlay = replaceOverlay(impl.overlay, key2, service3);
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
    const map8 = copyMap(impl);
    map8.set(key2, service3);
    return makeFlat(cacheRoot, map8, impl.maxDepth);
  }
  return makeOverlay(
    cacheRoot,
    impl.base,
    {
      key: key2,
      value: service3,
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
var getUnsafe = /* @__PURE__ */ dual(2, (self2, service3) => {
  const value = lookup(self2, service3.key);
  if (value === notFound) {
    if (isReference(service3)) return getDefaultValue(service3);
    throw serviceNotFoundError(service3);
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
var serviceNotFoundError = (service3) => {
  const error = Object.assign(
    new Error(`Service not found${service3.key ? `: ${service3.key}` : ""}`),
    {
      key: service3.key,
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
  const map8 = copyMap(impl);
  right.forEach((value, key2) => map8.set(key2, value));
  return makeFlat(cacheRoot, map8, impl.maxDepth);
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
  const scale2 = BigInt(divisor);
  return Number(nanos2 / scale2) + Number(nanos2 % scale2) / divisor;
};
var parseNanos = (input, scale2) => {
  const decimalIndex = input.indexOf(".");
  if (decimalIndex === -1) return BigInt(input) * scale2;
  const isNegative = input[0] === "-";
  const fractional = input.slice(decimalIndex + 1);
  const fractionalScale = bigint10 ** BigInt(fractional.length);
  const scaled =
    (BigInt(input.slice(isNegative ? 1 : 0, decimalIndex)) * fractionalScale +
      BigInt(fractional)) *
    scale2;
  return divideTiesAwayFromZero(isNegative ? -scaled : scaled, fractionalScale);
};
var divideTiesAwayFromZero = (numerator, denominator) => {
  const absolute = numerator < bigint0 ? -numerator : numerator;
  const rounded =
    absolute / denominator +
    ((absolute % denominator) * bigint2 >= denominator ? bigint1 : bigint0);
  return numerator < bigint0 ? -rounded : rounded;
};
var fromMillisString = (input, scale2) => {
  const millis2 = Number(input) * scale2;
  if (!Number.isFinite(millis2)) return make3(millis2);
  const nanos2 = parseNanos(input, BigInt(scale2) * bigint1e6);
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
      const match6 = DURATION_REGEXP.exec(input);
      if (!match6) break;
      const [_, valueStr, unit] = match6;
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
  match3(fromInputUnsafe(self2), {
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
var match3 = /* @__PURE__ */ dual(2, (self2, options) => {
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

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/encoding/Hex.js
var random2 = (length) => {
  switch (length) {
    case 16:
      return random16();
    case 32:
      return random32();
    default: {
      let result2 = "";
      for (let i = length >>> 3; i > 0; i--) {
        result2 += random8();
      }
      return result2;
    }
  }
};
var hexCharCodes = /* @__PURE__ */ Uint8Array.from("0123456789abcdef", (c) =>
  c.charCodeAt(0),
);
var randomWord = () => (Math.random() * 4294967296) >>> 0;
var random8 = () => {
  const a = randomWord();
  return String.fromCharCode(
    hexCharCodes[a >>> 28],
    hexCharCodes[(a >>> 24) & 15],
    hexCharCodes[(a >>> 20) & 15],
    hexCharCodes[(a >>> 16) & 15],
    hexCharCodes[(a >>> 12) & 15],
    hexCharCodes[(a >>> 8) & 15],
    hexCharCodes[(a >>> 4) & 15],
    hexCharCodes[a & 15],
  );
};
var random16 = () => {
  const a = randomWord();
  const b = randomWord();
  return String.fromCharCode(
    hexCharCodes[a >>> 28],
    hexCharCodes[(a >>> 24) & 15],
    hexCharCodes[(a >>> 20) & 15],
    hexCharCodes[(a >>> 16) & 15],
    hexCharCodes[(a >>> 12) & 15],
    hexCharCodes[(a >>> 8) & 15],
    hexCharCodes[(a >>> 4) & 15],
    hexCharCodes[a & 15],
    hexCharCodes[b >>> 28],
    hexCharCodes[(b >>> 24) & 15],
    hexCharCodes[(b >>> 20) & 15],
    hexCharCodes[(b >>> 16) & 15],
    hexCharCodes[(b >>> 12) & 15],
    hexCharCodes[(b >>> 8) & 15],
    hexCharCodes[(b >>> 4) & 15],
    hexCharCodes[b & 15],
  );
};
var random32 = () => {
  const a = randomWord();
  const b = randomWord();
  const c = randomWord();
  const d = randomWord();
  return String.fromCharCode(
    hexCharCodes[a >>> 28],
    hexCharCodes[(a >>> 24) & 15],
    hexCharCodes[(a >>> 20) & 15],
    hexCharCodes[(a >>> 16) & 15],
    hexCharCodes[(a >>> 12) & 15],
    hexCharCodes[(a >>> 8) & 15],
    hexCharCodes[(a >>> 4) & 15],
    hexCharCodes[a & 15],
    hexCharCodes[b >>> 28],
    hexCharCodes[(b >>> 24) & 15],
    hexCharCodes[(b >>> 20) & 15],
    hexCharCodes[(b >>> 16) & 15],
    hexCharCodes[(b >>> 12) & 15],
    hexCharCodes[(b >>> 8) & 15],
    hexCharCodes[(b >>> 4) & 15],
    hexCharCodes[b & 15],
    hexCharCodes[c >>> 28],
    hexCharCodes[(c >>> 24) & 15],
    hexCharCodes[(c >>> 20) & 15],
    hexCharCodes[(c >>> 16) & 15],
    hexCharCodes[(c >>> 12) & 15],
    hexCharCodes[(c >>> 8) & 15],
    hexCharCodes[(c >>> 4) & 15],
    hexCharCodes[c & 15],
    hexCharCodes[d >>> 28],
    hexCharCodes[(d >>> 24) & 15],
    hexCharCodes[(d >>> 20) & 15],
    hexCharCodes[(d >>> 16) & 15],
    hexCharCodes[(d >>> 12) & 15],
    hexCharCodes[(d >>> 8) & 15],
    hexCharCodes[(d >>> 4) & 15],
    hexCharCodes[d & 15],
  );
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Tracer.js
var make4 = (options) => options;
var DisablePropagation = /* @__PURE__ */ Reference(
  "effect/Tracer/DisablePropagation",
  {
    defaultValue: constFalse,
  },
);
var CurrentTraceLevel = /* @__PURE__ */ Reference(
  "effect/Tracer/CurrentTraceLevel",
  {
    defaultValue: () => "Info",
  },
);
var MinimumTraceLevel = /* @__PURE__ */ Reference(
  "effect/Tracer/MinimumTraceLevel",
  {
    defaultValue: () => "All",
  },
);
var nativeTracer = /* @__PURE__ */ make4({
  span: (options) => new NativeSpan(options),
});
var NativeSpan = class {
  _tag = "Span";
  sampled;
  name;
  parent;
  annotations;
  links;
  startTime;
  kind;
  status;
  _traceId = void 0;
  _spanId = void 0;
  _attributes = void 0;
  _events = void 0;
  constructor(options) {
    this.name = options.name;
    this.parent = options.parent;
    this.annotations = options.annotations;
    this.links = options.links;
    this.startTime = options.startTime;
    this.kind = options.kind;
    this.sampled = options.sampled;
    this.status = {
      _tag: "Started",
      startTime: options.startTime,
    };
  }
  get traceId() {
    return (this._traceId ??=
      getOrUndefined(this.parent)?.traceId ?? random2(32));
  }
  get spanId() {
    return (this._spanId ??= random2(16));
  }
  get attributes() {
    return (this._attributes ??= /* @__PURE__ */ new Map());
  }
  get events() {
    return (this._events ??= []);
  }
  end(endTime, exit3) {
    if (this.status._tag === "Ended") return;
    this.status = {
      _tag: "Ended",
      endTime,
      exit: exit3,
      startTime: this.status.startTime,
    };
  }
  attribute(key2, value) {
    if (this.status._tag === "Ended") return;
    this.attributes.set(key2, value);
  }
  event(name, startTime, attributes) {
    if (this.status._tag === "Ended") return;
    this.events.push([name, startTime, attributes ?? {}]);
  }
  addLinks(links) {
    if (this.status._tag === "Ended") return;
    this.links.push(...links);
  }
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/references.js
var TracerTimingEnabled = /* @__PURE__ */ Reference(
  "effect/References/TracerTimingEnabled",
  {
    defaultValue: constTrue,
  },
);
var TracerSpanAnnotations = /* @__PURE__ */ Reference(
  "effect/References/TracerSpanAnnotations",
  {
    defaultValue: () => ({}),
  },
);
var TracerSpanLinks = /* @__PURE__ */ Reference(
  "effect/References/TracerSpanLinks",
  {
    defaultValue: () => [],
  },
);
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
var causeSquash = (self2) => {
  let die5;
  for (const reason of self2.reasons) {
    if (reason._tag === "Fail") return reason.error;
    if (reason._tag === "Die") die5 ??= reason;
  }
  if (die5 !== void 0) return die5.defect;
  if (self2.reasons.length > 0)
    return new globalThis.Error("All fibers interrupted without error");
  return new globalThis.Error("Empty cause");
};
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
      let match6 = false;
      for (const [, location] of locationMatchAll) {
        match6 = true;
        out.push(`    at ${current.name} (${location})`);
      }
      if (!match6) {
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
  constructor(context3, interruptible2 = true, parent) {
    this.setContext(context3);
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
    this.context = empty2();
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
  setContext(context3) {
    const previous = this.context;
    this.context = context3;
    if (previous !== void 0 && hasSameCache(previous, context3)) return;
    const root17 = context3.cacheRoot;
    const cache2 = (root17._fiberCache ??=
      deriveFiberContextCache(previous, context3) ??
      makeFiberContextCache(context3));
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
var deriveFiberContextCache = (previous, context3) => {
  const overlay = context3.overlay;
  const cache2 = previous?.cacheRoot._fiberCache;
  if (
    cache2 === void 0 ||
    overlay === void 0 ||
    overlay.parent !== previous.overlay ||
    context3.base !== previous.base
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
var makeFiberContextCache = (context3) => {
  const get4 = (key2) => getOrUndefinedUnsafe(context3, key2);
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
var fiberJoin = (self2) => {
  const impl = self2;
  if (impl._exit) return impl._exit;
  return callbackNoSignal((resume) => {
    if (impl._exit) return resume(impl._exit);
    return sync(self2.addObserver(resume));
  }, impl);
};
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
    let fiberArr = empty();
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
var fromResult = /* @__PURE__ */ match({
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
var succeedNone = /* @__PURE__ */ succeed3(/* @__PURE__ */ none2());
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
var gen = (...args2) => {
  if (args2.length === 1) {
    const body2 = args2[0];
    return suspend(() => fromIteratorUnsafe(body2()));
  }
  const [options, body] = args2;
  return suspend(() => fromIteratorUnsafe(body.call(options.self)));
};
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
  const marker2 = "~effect/Effect/stackProbe";
  const probe = {
    [marker2]: function stackProbe() {
      return new Error();
    },
  };
  setStackTraceLimit(1);
  const error = /* @__PURE__ */ probe[marker2]();
  setStackTraceLimit(limit);
  return error.stack?.includes("[as " + marker2 + "]") === true;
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
var asSome = (self2) => map2(self2, some2);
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
var flatten3 = (self2) => flatMap(self2, identity);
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
var exitInterrupt = (fiberId2) => exitFailCause(causeInterrupt(fiberId2));
var exitIsSuccess = (self2) => self2._tag === "Success";
var exitFilterCause = (self2) =>
  self2._tag === "Failure" ? succeed2(self2.cause) : fail2(self2);
var exitVoid = /* @__PURE__ */ exitSucceed(void 0);
var exitMap = /* @__PURE__ */ dual(2, (self2, f) =>
  self2._tag === "Success" ? exitSucceed(f(self2.value)) : self2,
);
var exitMapError = /* @__PURE__ */ dual(2, (self2, f) => {
  if (self2._tag === "Success") return self2;
  return exitFailCause(causeMap(self2.cause, f));
});
var exitZipRight = /* @__PURE__ */ dual(2, (self2, that) =>
  exitIsSuccess(self2) ? that : self2,
);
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
var context = () => getContext2;
var getContext2 = /* @__PURE__ */ withFiber((fiber2) =>
  succeed3(fiber2.context),
);
var contextWith = (f) => withFiber((fiber2) => f(fiber2.context));
var provideContext = /* @__PURE__ */ dual(2, (self2, context3) => {
  if (effectIsExit(self2)) return self2;
  return updateContext(self2, merge(context3));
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
var provideServiceImpl = (self2, service3, implementation) =>
  updateContext(self2, add(service3, implementation));
var forever = /* @__PURE__ */ dual(
  (args2) => isEffect(args2[0]),
  (self2, options) =>
    whileLoop({
      while: constTrue,
      body: constant(
        options?.disableYield ? self2 : flatMap(self2, (_) => yieldNow),
      ),
      step: constVoid,
    }),
);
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
var catchCauseFilter = /* @__PURE__ */ dual(3, (self2, filter5, f) =>
  catchCauseUnary(self2, (cause) => {
    const eb = filter5(cause);
    return isFailure2(eb) ? failCause(eb.failure) : f(eb.success, cause);
  }),
);
var tapCauseFilter = /* @__PURE__ */ dual(3, (self2, filter5, f) =>
  catchCauseUnary(self2, (cause) => {
    const result2 = filter5(cause);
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
var scopeClose = (self2, exit_) =>
  withFiber((fiber2) => {
    fiberEnterUninterruptibleUnsafe(fiber2);
    return scopeCloseUnsafe(self2, exit_) ?? void_;
  });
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
var scopeForkUnsafe = (scope3, finalizerStrategy) => {
  const child2 = makeScope(finalizerStrategy, scope3);
  if (scope3.state._tag === "Closed") {
    child2.state = scope3.state;
    return child2;
  }
  scopeAddFinalizerUnsafe(scope3, child2, (exit3) => scopeClose(child2, exit3));
  return child2;
};
var scopeAddFinalizerExit = (scope3, finalizer) => {
  return suspend(() => {
    if (scope3.state._tag === "Closed") {
      return finalizer(scope3.state.exit);
    }
    scopeAddFinalizerUnsafe(scope3, {}, finalizer);
    return void_;
  });
};
var scopeAddFinalizer = (scope3, finalizer) =>
  scopeAddFinalizerExit(scope3, constant(finalizer));
var scopeAddFinalizerUnsafe = (scope3, key2, finalizer) => {
  if (scope3.state._tag === "Empty") {
    scope3.state = {
      _tag: "Open",
      finalizerKey: key2,
      finalizer,
      finalizers: void 0,
    };
  } else if (scope3.state._tag === "Open") {
    const state2 = scope3.state;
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
var scopeRemoveFinalizerUnsafe = (scope3, key2) => {
  if (scope3.state._tag !== "Open") return;
  const state2 = scope3.state;
  if (state2.finalizerKey === key2) {
    scope3.state = constScopeEmpty;
  } else if (state2.finalizers !== void 0) {
    state2.finalizers.delete(key2);
    if (state2.finalizers.size === 0) {
      scope3.state = constScopeEmpty;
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
var provideScope = /* @__PURE__ */ provideService(scopeTag);
var acquireRelease = (acquire, release, options) =>
  contextWith((context3) =>
    uninterruptibleMask((restore) =>
      flatMap(scope, (scope3) =>
        tap(options?.interruptible ? restore(acquire) : acquire, (a) =>
          scopeAddFinalizerExit(scope3, (exit3) =>
            provideContext(release(a, exit3), context3),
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
  const OnExitImpl2 = function (effect2, onExit4, interruptible2) {
    this.effect = effect2;
    this.onExit = onExit4;
    this.interruptible = interruptible2;
  };
  OnExitImpl2.prototype = Proto2;
  return OnExitImpl2;
})();
var onExitPrimitive = (effect2, onExit4, interruptible2) =>
  new OnExitImpl(effect2, onExit4, interruptible2);
var onExitUnsafe = (fiber2, f) => {
  fiber2._stack.push(new OnExitImpl(void 0, f, void 0));
};
var onExit = /* @__PURE__ */ dual(2, onExitPrimitive);
var onExitFilter = /* @__PURE__ */ dual(3, (self2, filter5, f) =>
  onExit(self2, (exit3) => {
    const b = filter5(exit3);
    return isFailure2(b) ? void_ : f(b.success, exit3);
  }),
);
var onError = /* @__PURE__ */ dual(2, (self2, f) =>
  onExitFilter(self2, exitFilterCause, f),
);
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
var fiberEnterUninterruptibleUnsafe = (fiber2) => {
  const impl = fiber2;
  if (!impl.interruptible) return;
  impl.interruptible = false;
  impl._stack.push(setInterruptibleTrue);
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
  uninterruptible3 = false,
) => {
  const parentRuntime = parent;
  const interruptible2 =
    uninterruptible3 === "inherit"
      ? parentRuntime.interruptible
      : !uninterruptible3;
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
var fiberScopeFinalizer = (fiber2) => () =>
  withFiber((current) => (current === fiber2 ? void_ : fiberInterrupt(fiber2)));
var forkIn = /* @__PURE__ */ dual(
  (args2) => isEffect(args2[0]),
  (self2, scope3, options) =>
    withFiber((parent) => {
      const fiber2 =
        scope3.state._tag === "Closed"
          ? new FiberImpl(parent.context, true, parent)
          : forkUnsafe(
              parent,
              self2,
              options?.startImmediately,
              true,
              options?.uninterruptible,
            );
      if (!fiber2._exit) {
        if (scope3.state._tag !== "Closed") {
          scopeAddFinalizerUnsafe(scope3, fiber2, fiberScopeFinalizer(fiber2));
          fiber2.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, fiber2));
        } else {
          fiber2.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
        }
      }
      return succeed3(fiber2);
    }),
);
var runFiber = (context3, effect2, options) => {
  const fiber2 = new FiberImpl(context3, options?.uninterruptible !== true);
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
var runForkWith = (context3) => (effect2, options) =>
  runFiber(
    options?.scheduler
      ? addUnsafe(context3, SchedulerKey, options.scheduler)
      : context3,
    effect2,
    options,
  );
var fiberRunIn = /* @__PURE__ */ dual(2, (self2, scope3) => {
  if (self2._exit) {
    return self2;
  } else if (scope3.state._tag === "Closed") {
    self2.interruptUnsafe(self2.id);
    return self2;
  }
  scopeRemoveFinalizerUnsafe(scope3, self2);
  scopeAddFinalizerUnsafe(scope3, self2, fiberScopeFinalizer(self2));
  self2.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, self2));
  return self2;
});
var runFork = (effect2, options) =>
  runFiber(
    options?.scheduler
      ? makeUnsafe(/* @__PURE__ */ new Map([[SchedulerKey, options.scheduler]]))
      : empty2(),
    effect2,
    options,
  );
var runPromiseExitWith = (context3) => {
  const runFork3 = runForkWith(context3);
  return (effect2, options) => {
    const fiber2 = runFork3(effect2, options);
    return new Promise((resolve3) => {
      fiber2.addObserver((exit3) => resolve3(exit3));
    });
  };
};
var runPromiseWith = (context3) => {
  const runPromiseExit3 = runPromiseExitWith(context3);
  return (effect2, options) =>
    runPromiseExit3(effect2, options).then((exit3) => {
      if (exit3._tag === "Failure") {
        throw causeSquash(exit3.cause);
      }
      return exit3.value;
    });
};
var runPromise = /* @__PURE__ */ runPromiseWith(/* @__PURE__ */ empty2());
var runSyncExitWith = (context3) => {
  const runFork3 = runForkWith(context3);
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
var runSyncExit = /* @__PURE__ */ runSyncExitWith(/* @__PURE__ */ empty2());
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
var bigint02 = /* @__PURE__ */ BigInt(0);
var NoopSpanProto = {
  _tag: "Span",
  spanId: "noop",
  traceId: "noop",
  sampled: false,
  status: {
    _tag: "Ended",
    startTime: bigint02,
    endTime: bigint02,
    exit: exitVoid,
  },
  attributes: /* @__PURE__ */ new Map(),
  links: [],
  kind: "internal",
  attribute() {},
  event() {},
  end() {},
  addLinks() {},
};
var noopSpan = (options) =>
  Object.assign(Object.create(NoopSpanProto), options);
var filterDisablePropagation = (span) => {
  if (!span) return none2();
  return get3(span.annotations, DisablePropagation)
    ? span._tag === "Span"
      ? filterDisablePropagation(getOrUndefined(span.parent))
      : none2()
    : some2(span);
};
var makeSpanUnsafe = (fiber2, name, options) => {
  const disablePropagation =
    !fiber2.cache.tracerEnabled ||
    (options?.annotations && get3(options.annotations, DisablePropagation));
  const parent =
    options?.parent !== void 0
      ? some2(options.parent)
      : options?.root
        ? none2()
        : filterDisablePropagation(fiber2.cache.span);
  let span;
  if (disablePropagation) {
    span = noopSpan({
      name,
      parent,
      annotations: add(
        options?.annotations ?? empty2(),
        DisablePropagation,
        true,
      ),
    });
  } else {
    const tracer2 = fiber2.cache.tracer ?? nativeTracer;
    const clock = fiber2.getRef(ClockRef);
    const timingEnabled = fiber2.getRef(TracerTimingEnabled);
    const annotationsFromEnv = fiber2.getRef(TracerSpanAnnotations);
    const linksFromEnv = fiber2.getRef(TracerSpanLinks);
    const level = options?.level ?? fiber2.getRef(CurrentTraceLevel);
    const links =
      options?.links !== void 0
        ? [...linksFromEnv, ...options.links]
        : linksFromEnv.length === 0
          ? []
          : linksFromEnv.slice();
    span = tracer2.span({
      name,
      parent,
      annotations: options?.annotations ?? empty2(),
      links,
      startTime: timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02,
      kind: options?.kind ?? "internal",
      root: options?.root ?? false,
      sampled:
        options?.sampled ??
        (isSome2(parent) && parent.value.sampled === false
          ? false
          : !isLogLevelGreaterThan(fiber2.getRef(MinimumTraceLevel), level)),
    });
    for (const key2 in annotationsFromEnv) {
      span.attribute(key2, annotationsFromEnv[key2]);
    }
    if (options?.attributes !== void 0) {
      for (const key2 in options.attributes) {
        span.attribute(key2, options.attributes[key2]);
      }
    }
  }
  return span;
};
var endSpanUnsafe = (span, exit3, clock, timingEnabled) => {
  if (span.status._tag === "Ended") return;
  span.end(timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02, exit3);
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

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Cause.js
var isFailReason2 = isFailReason;
var fromReasons = causeFromReasons;
var die2 = causeDie;
var map3 = causeMap;
var isDone2 = isDone;
var done2 = done;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Exit.js
var succeed4 = exitSucceed;
var failCause2 = exitFailCause;
var fail4 = exitFail;
var void_2 = exitVoid;
var isSuccess3 = exitIsSuccess;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Scope.js
var makeUnsafe2 = scopeMakeUnsafe;
var provide = provideScope;
var addFinalizer = scopeAddFinalizer;
var forkUnsafe2 = scopeForkUnsafe;
var close = scopeClose;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/String.js
var String2 = globalThis.String;
var loneSurrogate = /[\uD800-\uDFFF]/u;
var isWellFormed = (self2) =>
  self2.isWellFormed?.() ?? !loneSurrogate.test(self2);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Pull.js
var catchDone = /* @__PURE__ */ dual(2, (effect2, f) =>
  catchCauseFilter(effect2, filterDoneLeftover, (l) => f(l)),
);
var isDoneCause = (cause) => cause.reasons.some(isDoneFailure);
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
var doneExitFromCause = (cause) => {
  const halt = filterDone(cause);
  return !isFailure2(halt)
    ? succeed4(halt.success.value)
    : failCause2(halt.failure);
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
var toStep = (schedule2) =>
  catchCause(schedule2.step, (cause) => succeed3(() => failCause(cause)));
var toStepWithMetadata = (schedule2) =>
  clockWith((clock) =>
    map2(toStep(schedule2), (step) => {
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
var forever2 = /* @__PURE__ */ spaced(zero);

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
  const schedule2 =
    typeof options === "function"
      ? options(identity)
      : isSchedule(options)
        ? options
        : buildFromOptions(options);
  return retryOrElse(self2, schedule2, fail3);
});
var passthroughForever = /* @__PURE__ */ passthrough(forever2);
var buildFromOptions = (options) => {
  let schedule2 = options.schedule
    ? passthrough(options.schedule)
    : passthroughForever;
  if (options.while) {
    schedule2 = while_(schedule2, ({ input }) => {
      const applied = options.while(input);
      return isEffect(applied) ? applied : succeed3(applied);
    });
  }
  if (options.until) {
    schedule2 = while_(schedule2, ({ input }) => {
      const applied = options.until(input);
      return isEffect(applied) ? map2(applied, (b) => !b) : succeed3(!applied);
    });
  }
  if (options.times !== void 0) {
    schedule2 = while_(schedule2, ({ attempt }) =>
      succeed3(attempt <= options.times),
    );
  }
  return schedule2;
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Effect.js
var whileLoop2 = whileLoop;
var tryPromise2 = tryPromise;
var succeed5 = succeed3;
var suspend2 = suspend;
var sync2 = sync;
var void_3 = void_;
var gen2 = gen;
var fail5 = fail3;
var failCause3 = failCause;
var failCauseSync2 = failCauseSync;
var die3 = die;
var try_2 = try_;
var fromResult2 = fromResult;
var flatMap2 = flatMap;
var flatten4 = flatten3;
var andThen2 = andThen;
var tap2 = tap;
var exit2 = exit;
var map4 = map2;
var catchCause2 = catchCause;
var mapError2 = mapError;
var tapError2 = tapError;
var retry2 = retry;
var ignore2 = ignore;
var matchCauseEffect2 = matchCauseEffect;
var context2 = context;
var acquireRelease2 = acquireRelease;
var onError2 = onError;
var onExit2 = onExit;
var forever3 = forever;
var forkIn2 = forkIn;
var runFork2 = runFork;
var runForkWith2 = runForkWith;
var runPromise2 = runPromise;
var runSyncExit2 = runSyncExit;
var fnUntraced2 = fnUntraced;
var mapEager2 = mapEager;
var mapErrorEager2 = mapErrorEager;
var flatMapEager2 = flatMapEager;
var fnUntracedEager2 = fnUntracedEager;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/base64.js
var decodeNative = (str, decodedLength, options) => {
  if (str.length < 128) return void 0;
  const NativeUint8Array = Uint8Array;
  if (typeof NativeUint8Array.fromBase64 !== "function") {
    const Buffer = getBuffer();
    if (Buffer === void 0) return void 0;
    const encoding = options?.alphabet ?? "base64";
    const bytes = new Uint8Array(decodedLength);
    const buffer2 = Buffer.from(bytes.buffer);
    const canonical =
      options !== void 0 && str.endsWith("=")
        ? str.slice(0, str.indexOf("="))
        : str;
    return buffer2.write(str, encoding) === decodedLength &&
      buffer2.toString(encoding) === canonical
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
      const buffer2 =
        (getCode(stripped.charCodeAt(i)) << 18) |
        (getCode(stripped.charCodeAt(i + 1)) << 12) |
        (getCode(stripped.charCodeAt(i + 2)) << 6) |
        getCode(stripped.charCodeAt(i + 3));
      result2[j] = buffer2 >> 16;
      result2[j + 1] = (buffer2 >> 8) & 255;
      result2[j + 2] = buffer2 & 255;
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
  constructor(filter5, issue, input, options) {
    super(input, options);
    this.filter = filter5;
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
    context3 = void 0,
  ) {
    this.annotations = annotations;
    this.checks = checks;
    this.encoding = encoding;
    this.context = context3;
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
    context3,
    encodingChecks,
    encodingRun,
  ) {
    super(annotations, checks, encoding, context3);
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
  constructor(literal, annotations, checks, encoding, context3) {
    super(annotations, checks, encoding, context3);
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
    context3,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context3);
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
    context3,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context3);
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
          const keyPairs = empty();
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
    const candidates2 = /* @__PURE__ */ new Map();
    for (const [literal, indexes] of byValue) {
      candidates2.set(literal, Object.freeze(Array.from(indexes)));
    }
    const all2 = Object.freeze(types2.map((_, i) => i));
    index2 = (input, isConstructor) => {
      if (isObjectKeyword(input)) {
        const value = hasPropertySignature(input, key2) ? input[key2] : void 0;
        if (value !== void 0) return candidates2.get(value) ?? emptyCandidates;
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
          const match6 = byValue.get(value);
          if (!match6) return getFallback(runtimeType);
          for (const i of match6) selected.add(i);
          directKey = key2;
        }
      }
      if (directKey === void 0) {
        for (const [key2, [byValue, all2]] of bySentinel) {
          const hasKey = hasPropertySignature(input, key2);
          const value = hasKey ? input[key2] : void 0;
          if (hasKey && (!isConstructor || value !== void 0)) {
            const match6 = byValue.get(value);
            if (match6) {
              for (const i of match6) selected.add(i);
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
          const match6 = byValue.get(value);
          for (const i of selected) {
            if (all2.has(i) && !match6?.has(i)) selected.delete(i);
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
    context3,
    encodingChecks,
  ) {
    super(annotations, checks, encoding, context3);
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
      const candidates2 = (index2 ??= getCandidateIndex(ast.types))(
        input,
        isConstructor,
      );
      if (candidates2.length === 0) {
        return fail5(new AnyOf(ast, [], input, options));
      }
      if (candidates2.length === 1) {
        const result2 = parser(candidates2[0])(input, options);
        if (result2._tag === "Success") return result2;
        return effectIsExit(result2)
          ? failSingleUnionCandidate(ast, result2.cause, input, options)
          : catchSingleUnionCandidate(ast, result2, input, options);
      }
      return parseUnionCandidates(ast, parser, candidates2, input, options);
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
function parseUnionCandidates(ast, parser, candidates2, input, options) {
  const state2 = {
    ast,
    parser,
    input,
    out: void 0,
    successes: ast.options?.mode === "oneOf" ? [] : void 0,
    issues: void 0,
    options,
  };
  const eff = parseUnion(state2, candidates2);
  if (!eff) {
    if (state2.out) return state2.out;
    return fail5(new AnyOf(ast, state2.issues ?? [], input, options));
  }
  if (effectIsExit(eff)) return resumeUnion(eff, state2);
  let first = true;
  return suspend2(() => {
    if (!first)
      return parseUnionCandidates(ast, parser, candidates2, input, options);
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
function makeFilter(filter5, annotations, aborted2 = false) {
  return new Filter2(
    (input, ast, options) =>
      normalizeFilterOutput(ast, filter5(input, ast, options), input, options),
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
function replaceContext(ast, context3) {
  if (ast.context === context3) {
    return ast;
  }
  const owner = getContextOwner(ast);
  if (owner.context === context3 && owner.encoding === ast.encoding) {
    return owner;
  }
  return copyBody(ast, {
    context: context3,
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
function mapOrSame(as3, f) {
  let out;
  for (let i = 0; i < as3.length; i++) {
    const a = as3[i];
    const fa = f(a);
    if (out) {
      out[i] = fa;
    } else if (fa !== a) {
      out = new Array(as3.length);
      for (let j = 0; j < i; j++) {
        out[j] = as3[j];
      }
      out[i] = fa;
    }
  }
  return out ?? as3;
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
function everyNode(root17, predicate, proven) {
  const nodes = /* @__PURE__ */ new Set([root17]);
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
function canReuse(root17, edge) {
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
  return everyNode(root17, same);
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
  const succeed8 = value === 0 ? sameExit : succeed6(value);
  return (input, options) => {
    if (input === missing) return missingExit;
    if (input === value) return succeed8;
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
        const filter5 = new Filter(check, issue, value, options);
        if (issues) issues.push(filter5);
        else issues = [filter5];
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
function make5(schema) {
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
  const make10 = compilerAdaptersEnabled ? entry.make : void 0;
  if (make10 !== void 0 && input !== missing) {
    let output;
    try {
      output = make10(input, parseOptions);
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
    const value = make5(this);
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
    return make6(ast, this[RebuildOptions]);
  },
};
function make6(ast, options) {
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
    return make7(
      new Declaration(
        typeParameters.map(getAST),
        (typeParameters2) => run4(typeParameters2.map((ast) => make7(ast))),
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
function fromIssueEffect(self2) {
  if (effectIsExit(self2)) {
    return fromIssueExit(self2);
  }
  return catchCause2(self2, (cause) =>
    failCauseSync2(() => map3(cause, (issue) => new SchemaError(issue))),
  );
}
function fromIssueExit(exit3) {
  return isSuccess3(exit3)
    ? exit3
    : failCause2(map3(exit3.cause, (issue) => new SchemaError(issue)));
}
function decodeUnknownEffect2(schema, options) {
  const parser = decodeUnknownEffect(schema, options);
  return (input, options2) => {
    return fromIssueEffect(parser(input, options2));
  };
}
var decodeUnknownOption2 = decodeUnknownOption;
var make7 = make6;
var optional2 = /* @__PURE__ */ lambda((self2) => {
  const schema = UndefinedOr(self2);
  return make7(optional(self2.ast), {
    schema,
  });
});
function Literal2(literal) {
  const out = make7(new Literal(literal), {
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
var Null2 = /* @__PURE__ */ make7(null_);
var Undefined2 = /* @__PURE__ */ make7(undefined_2);
var String5 = /* @__PURE__ */ make7(string2);
var Number5 = /* @__PURE__ */ make7(number2);
var Boolean3 = /* @__PURE__ */ make7(boolean);
function makeStruct(ast, fields) {
  return make7(ast, {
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
  return make7(record(key2.ast, value.ast), {
    key: key2,
    value,
  });
}
var ArraySchema = /* @__PURE__ */ lambda((schema) =>
  make7(new Arrays(false, [], [schema.ast]), {
    value: schema,
  }),
);
function makeUnion(ast, members) {
  return make7(ast, {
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
  return make7(union(members, void 0, void 0), {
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
    return make7(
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
          match(decode(e.data), {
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
              const buffer2 = new globalThis.Uint8Array(bytes);
              return succeed5(
                new globalThis.File([buffer2], e.name, {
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

// custom_components/kompromiss/frontend/src/lib/ha-components.ts
var PICKER = "ha-entity-picker";
var loading;
function definedWithin(milliseconds) {
  return Promise.race([
    customElements.whenDefined(PICKER).then(() => true),
    new Promise((resolve3) => {
      setTimeout(() => resolve3(false), milliseconds);
    }),
  ]);
}
async function load() {
  if (customElements.get(PICKER)) {
    return true;
  }
  try {
    const helpers = await globalThis.loadCardHelpers?.();
    if (!helpers) {
      return false;
    }
    const card = helpers.createCardElement({ type: "entities", entities: [] });
    await card.constructor.getConfigElement?.();
  } catch {
    return false;
  }
  return definedWithin(1e4);
}
function loadEntityPicker() {
  loading ??= load();
  return loading;
}
var ValueChanged = Struct({
  value: optional2(String5),
});
var decodeValueChanged = decodeUnknownOption2(ValueChanged);
function pickedEntity(event2) {
  return match2(decodeValueChanged("detail" in event2 ? event2.detail : null), {
    onNone: () => "",
    onSome: ({ value = "" }) => value,
  });
}

// custom_components/kompromiss/frontend/src/lib/components/EntityPicker.svelte
var root11 = from_html(`<ha-entity-picker></ha-entity-picker>`, 2);
function EntityPicker($$anchor, $$props) {
  push($$props, true);
  let entities = prop($$props, "entities", 3, null);
  function changed(event2) {
    $$props.onchange(pickedEntity(event2));
  }
  function picker(element2) {
    element2.addEventListener("value-changed", changed);
    user_effect(() => {
      Object.assign(element2, {
        hass: $$props.hass,
        value: $$props.value,
        label: $$props.label,
        helper: $$props.helper,
        includeDomains: [...$$props.domains],
        includeDeviceClasses: $$props.deviceClasses
          ? [...$$props.deviceClasses]
          : void 0,
        includeEntities: entities() ? [...entities()] : void 0,
        entityFilter: $$props.filter,
      });
    });
    return () => element2.removeEventListener("value-changed", changed);
  }
  var ha_entity_picker = root11();
  template_effect(() =>
    set_custom_element_data(ha_entity_picker, "id", $$props.id),
  );
  attach(ha_entity_picker, () => picker);
  append($$anchor, ha_entity_picker);
  pop();
}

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

// custom_components/kompromiss/frontend/src/lib/components/IndoorSensorsField.svelte
var root12 = from_html(
  `<li><span class="kmp-option-text"><span> </span> <small> </small></span> <span> </span> <!></li>`,
);
var root_117 = from_html(`<ul class="kmp-indoor-list"></ul>`);
var root_215 = from_html(`<option> </option>`);
var root_310 = from_html(
  `<select class="kmp-indoor-add"><option> </option><!></select>`,
);
var root_48 = from_html(`<small class="error"> </small>`);
var root_58 = from_html(
  `<div role="group"><span class="kmp-indoor-label"> </span> <!> <!> <!> <small class="hint"> </small></div>`,
);
function IndoorSensorsField($$anchor, $$props) {
  push($$props, true);
  const chosen = user_derived(() => splitSensors($$props.value));
  const addable = user_derived(() =>
    ($$props.sensors ?? []).filter(
      (sensor) => !get(chosen).includes(sensor.entity_id),
    ),
  );
  function find(entityId) {
    return $$props.sensors?.find((sensor) => sensor.entity_id === entityId);
  }
  function shown(entityId) {
    const sensor = find(entityId);
    const number3 = sensor ? reading(sensor) : null;
    return number3 === null
      ? $$props.t("vote_missing")
      : `${formatNumber(number3, $$props.locale)}\xA0${sensor?.unit ?? "\xB0C"}`;
  }
  function missing2(entityId) {
    const sensor = find(entityId);
    return !sensor || reading(sensor) === null;
  }
  function add2(entityId) {
    if (entityId !== "") {
      $$props.onchange(joinSensors([...get(chosen), entityId]));
    }
  }
  function remove(entityId) {
    $$props.onchange(
      joinSensors(get(chosen).filter((item) => item !== entityId)),
    );
  }
  var div = root_58();
  let classes;
  var span = child(div);
  var text2 = only_child(span, true);
  var node = sibling(span, 2);
  {
    var consequent = ($$anchor2) => {
      var ul = root_117();
      each(
        ul,
        20,
        () => get(chosen),
        (entityId) => entityId,
        ($$anchor3, entityId) => {
          const name = user_derived(() => find(entityId)?.name ?? entityId);
          var li = root12();
          var span_1 = child(li);
          var span_2 = child(span_1);
          var text_1 = only_child(span_2, true);
          var small = sibling(span_2, 2);
          var text_2 = only_child(small, true);
          reset(span_1);
          var span_3 = sibling(span_1, 2);
          let classes_1;
          var text_3 = only_child(span_3, true);
          var node_1 = sibling(span_3, 2);
          {
            let $0 = user_derived(() =>
              $$props.t("indoor_remove", { name: get(name) }),
            );
            Button(node_1, {
              variant: "ghost",
              type: "button",
              get "aria-label"() {
                return get($0);
              },
              onclick: () => remove(entityId),
              children: ($$anchor4, $$slotProps) => {
                next();
                var text_4 = text();
                template_effect(
                  ($02) => set_text(text_4, $02),
                  [() => $$props.t("indoor_remove_short")],
                );
                append($$anchor4, text_4);
              },
              $$slots: { default: true },
            });
          }
          reset(li);
          template_effect(
            ($0, $1) => {
              set_text(text_1, get(name));
              set_text(text_2, entityId);
              classes_1 = set_class(span_3, 1, "kmp-value", null, classes_1, {
                missing: $0,
              });
              set_text(text_3, $1);
            },
            [() => missing2(entityId), () => shown(entityId)],
          );
          append($$anchor3, li);
        },
      );
      reset(ul);
      append($$anchor2, ul);
    };
    if_block(node, ($$render) => {
      if (get(chosen).length > 0) $$render(consequent);
    });
  }
  var node_2 = sibling(node, 2);
  key(
    node_2,
    () => $$props.value,
    ($$anchor2) => {
      var fragment_1 = comment();
      var node_3 = first_child(fragment_1);
      {
        var consequent_1 = ($$anchor3) => {
          {
            let $0 = user_derived(() => $$props.t("indoor_add"));
            let $1 = user_derived(() =>
              $$props.sensors ? void 0 : ["temperature"],
            );
            let $2 = user_derived(() =>
              $$props.sensors
                ? get(addable).map((sensor) => sensor.entity_id)
                : null,
            );
            EntityPicker($$anchor3, {
              get id() {
                return $$props.id;
              },
              get hass() {
                return $$props.hass;
              },
              value: "",
              get label() {
                return get($0);
              },
              helper: "",
              domains: ["sensor"],
              get deviceClasses() {
                return get($1);
              },
              get entities() {
                return get($2);
              },
              onchange: add2,
            });
          }
        };
        var alternate = ($$anchor3) => {
          var select = root_310();
          var option2 = child(select);
          var text_5 = only_child(option2, true);
          option2.value = option2.__value = "";
          var node_4 = sibling(option2);
          each(
            node_4,
            17,
            () => get(addable),
            (sensor) => sensor.entity_id,
            ($$anchor4, sensor) => {
              var option_1 = root_215();
              var text_6 = only_child(option_1);
              var option_1_value = {};
              template_effect(
                ($0) => {
                  set_text(text_6, `${get(sensor).name ?? ""} (${$0 ?? ""})`);
                  if (
                    option_1_value !== (option_1_value = get(sensor).entity_id)
                  ) {
                    option_1.value = (option_1.__value = option_1_value) ?? "";
                  }
                },
                [() => shown(get(sensor).entity_id)],
              );
              append($$anchor4, option_1);
            },
          );
          reset(select);
          select.value = select.__value = "";
          template_effect(
            ($0, $1) => {
              set_attribute2(select, "id", $$props.id);
              set_attribute2(select, "aria-label", $0);
              set_text(text_5, $1);
            },
            [() => $$props.t("indoor_add"), () => $$props.t("indoor_add")],
          );
          delegated("change", select, (event2) =>
            add2(event2.currentTarget.value),
          );
          append($$anchor3, select);
        };
        if_block(node_3, ($$render) => {
          if ($$props.hass) $$render(consequent_1);
          else $$render(alternate, -1);
        });
      }
      append($$anchor2, fragment_1);
    },
  );
  var node_5 = sibling(node_2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var small_1 = root_48();
      var text_7 = only_child(small_1, true);
      template_effect(() => {
        set_attribute2(small_1, "id", `${$$props.id ?? ""}-error`);
        set_text(text_7, $$props.error);
      });
      append($$anchor2, small_1);
    };
    if_block(node_5, ($$render) => {
      if ($$props.error !== null) $$render(consequent_2);
    });
  }
  var small_2 = sibling(node_5, 2);
  var text_8 = only_child(small_2, true);
  reset(div);
  template_effect(() => {
    classes = set_class(
      div,
      1,
      "kmp-field wide kmp-indoor-field",
      null,
      classes,
      { changed: $$props.changed, invalid: $$props.error !== null },
    );
    set_attribute2(div, "aria-labelledby", `${$$props.id ?? ""}-label`);
    set_attribute2(
      div,
      "aria-describedby",
      `${$$props.id ?? ""}-help${$$props.error === null ? "" : ` ${$$props.id}-error`}`,
    );
    set_attribute2(span, "id", `${$$props.id ?? ""}-label`);
    set_text(text2, $$props.label);
    set_attribute2(small_2, "id", `${$$props.id ?? ""}-help`);
    set_text(text_8, $$props.help);
  });
  append($$anchor, div);
  pop();
}
delegate(["change"]);

// custom_components/kompromiss/frontend/src/lib/i18n/en.json
var en_default = {
  title: "Kompromiss",
  back: "Back",
  view_forecast: "Forecast",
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
  vote_middle: "Planning from the middle reading, {value}.",
  vote_minimum: "Lowest allowed",
  vote_maximum: "Highest allowed",
  vote_below: "Below the lowest allowed",
  vote_cold_rooms:
    "Below the lowest allowed for over 30 minutes: {rooms}. No holding back until every room is above {recovered}.",
  vote_two:
    "With two sensors this is their average. A third stops one warm room from pulling it up.",
  vote_missing: "No reading",
  setup_title: "Choose your temperature sensors",
  setup_outdoor_question: "Outdoor sensor",
  setup_outdoor_help:
    "In the shade, away from sunny walls. The heat pump's own sensor works if Home Assistant can read it.",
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
  setup_error_same_sensor:
    "The outdoor sensor cannot also be an indoor sensor.",
  setup_error_not_a_sensor: "That sensor no longer reports a temperature.",
  setup_error_sensor_required: "Choose at least one indoor sensor.",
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
  fact_heat: "Heat",
  fact_solved: "Planned at {time} in {ms} ms",
  fact_not_solved: "Not planned yet",
  fact_next: "Next plan in {countdown}",
  fact_next_due: "Next plan any moment",
  fact_heat_pump: "Heat pump",
  fact_output: "On the device",
  output_none: "None chosen",
  output_unavailable: "Unavailable",
  output_failed: "Not set",
  output_note_fallback:
    "No new plan, so the device has the real outdoor temperature, {value}.",
  output_note_unavailable: "{entity} is unavailable.",
  output_note_failed: "Could not set {entity}: {error}",
  fact_reported: "Heat pump reads",
  reported_note_differs:
    "The heat pump has read {value} instead of {expected} for over 10 minutes. Check the wiring to the heat pump.",
  fact_unexplained: "Unexplained warming",
  fact_unexplained_help:
    "Warming or cooling the model does not explain, such as sun, people or an open window.",
  supply_no_sensor: "No supply water sensor",
  supply_waiting: "Checking\u2026",
  supply_following: "Follows Kompromiss",
  supply_catching_up: "Catching up",
  supply_real_outdoor: "Not connected",
  supply_warmer: "Heats more than asked",
  supply_colder: "Heats less than asked",
  supply_note_catching_up:
    "The supply water is {measured}, on its way to {expected}.",
  supply_note_real_outdoor:
    "The supply water is {measured}. That fits the real outdoor temperature ({real}), not the one sent ({expected}).",
  supply_note_warmer:
    "The supply water is {measured}, warmer than the {expected} the heat curve gives. Hot water, or a heat curve that differs from Settings.",
  supply_note_colder:
    "The supply water is {measured}, colder than the {expected} the heat curve gives. Defrosting, at its limit or in summer mode.",
  prices_missing_plan:
    "No electricity prices, so the plan aims for comfort until they return.",
  chart_label: "Plan for the next {hours} hours",
  chart_hint: "Use the arrow keys to read values.",
  panel_indoor: "Indoor temperature",
  panel_projected_indoor: "Projected indoor temperature",
  panel_projected_supply: "Projected supply water temperature",
  panel_change: "Heating adjustment",
  panel_heat: "Heat",
  panel_price: "Electricity price",
  panel_price_unit: "Electricity price, {currency}/kWh",
  series_planned: "Planned",
  series_target: "Target",
  series_minimum: "Lowest allowed",
  series_maximum: "Highest allowed",
  series_sent: "Sent to heat pump",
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
  series_heat_pump_setpoint: "Heat pump setpoint",
  chart_label_history:
    "The last {past} hours and the plan for the next {hours}",
  history_past: "Look back",
  history_off: "Off",
  history_hours: "{hours} h",
  history_lead: "Forecast made",
  history_lead_after: "earlier",
  history_lead_label: "When the forecast was made",
  history_failed: "Could not load the history: {error}",
  series_measured: "Measured",
  series_indoor_forecast: "Forecast from {lead} h earlier",
  series_miss: "Measured minus forecast",
  series_miss_area: "Difference",
  series_assumed: "Assumed by the plan",
  series_told: "Told the heat pump",
  series_told_paused: "Told the heat pump while paused",
  series_heat_estimated: "Estimated heat",
  accuracy:
    "Over the last {hours} hours, forecasts from {lead} h earlier missed by {error} on average.",
  accuracy_warmer: "The house ended up {bias} warmer.",
  accuracy_colder: "The house ended up {bias} colder.",
  accuracy_collecting:
    "Not enough history yet to check forecasts from {lead} h earlier.",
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
  error_lowest_above_highest: "Must be below the warmest temperature to send.",
  error_supply_limit_above_highest:
    "The heat curve needs warmer water than this even at the warmest temperature to send. Raise it or check the heat curve.",
  error_not_a_sensor: "That sensor does not report a temperature.",
  error_no_such_entity: "No such entity.",
  group_sensors: "Temperature sensors",
  group_output: "Heat pump input",
  group_output_help:
    "The device standing in for the heat pump's outdoor sensor, such as an Ohmigo Ohm on WiFi.",
  output_entity: "Device",
  output_entity_help:
    "Set after every plan. Without a plan, or when Home Assistant stops, it gets the real outdoor temperature. Leave empty to send nothing.",
  reported_temperature_sensor: "Heat pump's outdoor reading",
  reported_temperature_sensor_help:
    "Optional. Kompromiss warns if it differs from the sent temperature by more than 1 \xB0C for 10 minutes.",
  outdoor_temperature_sensor: "Outdoor sensor",
  outdoor_temperature_sensor_help: "In the shade, away from sunny walls.",
  indoor_temperature_sensor: "Indoor sensors",
  indoor_temperature_sensor_help:
    "The plan keeps their middle reading near the target. With three or more, one warm room cannot pull it up.",
  indoor_add: "Add an indoor sensor",
  indoor_remove: "Remove {name}",
  indoor_remove_short: "Remove",
  error_sensor_required:
    "Planning needs one sensor outside and at least one indoors.",
  error_same_sensor: "The outdoor sensor is in this list.",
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
    "Recommended. On the water out to the radiators or floor. Kompromiss learns the heat pump's real curve from it.",
  heating_setpoint_sensor: "Heat pump's heating setpoint",
  heating_setpoint_sensor_help:
    "Optional. The supply temperature the heat pump aims for, often called heating setpoint or calculated supply temperature. Tells a heat pump at its limit from one that ignores the sent temperature.",
  heat_curve: "Heat curve",
  heat_curve_axes: "Supply water against outdoor temperature, \xB0C.",
  heat_curve_range: "Shaded: the range Kompromiss can send.",
  heat_curve_supply_limit:
    "Dashed: the warmest supply water. Nothing colder than {coldest} \xB0C is sent unless the real outdoor temperature is colder.",
  heat_curve_measured:
    "Dot: the measured supply water, {supply} \xB0C, at {sent} \xB0C sent.",
  heat_curve_slope: "Heat curve slope",
  heat_curve_slope_help:
    "Degrees warmer water per degree colder outside, as a negative number.",
  heat_curve_intercept: "Heat curve at 0 \xB0C",
  maximum_supply_temperature: "Warmest supply water",
  maximum_supply_temperature_help:
    "The warmest the heat pump makes without its electric add-on heater. The plan never counts on heat beyond it.",
  lowest_simulated_temperature: "Coldest temperature to send",
  highest_simulated_temperature: "Warmest temperature to send",
  highest_simulated_temperature_help:
    "Below the heat pump's summer mode limit, so the circulation pump keeps running.",
  floor_heating: "Floor heating",
  floor_heating_help:
    "Until it has learned the house, Kompromiss assumes a slower one.",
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
  card_sent: "sent to the heat pump",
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
  panel_outdoor_sent: "Outdoor forecast and sent temperature",
  panel_outdoor_and_sent: "Outdoor and sent temperature",
  accuracy_no_change: "Assuming no change missed by {still}.",
  fact_savings: "Expected saving",
  fact_savings_help:
    "Electricity cost saved against a plan that only holds the target.",
  learning_probing:
    "Learning: nudging the heat up and down to see how the house responds.",
  savings: "Comfort or savings",
  savings_help:
    "Towards savings, the house may drift within the allowed range to heat when electricity is cheap.",
  savings_low: "Comfort",
  savings_high: "Savings",
  learning_gate: "Grow into control",
  learning_gate_help:
    "Start near the heat pump's own curve and widen the range as the forecasts prove right. Off gives full control at once.",
  learned_model: "What Kompromiss has learned",
  learned_fitted: "Fitted to this house's history.",
  learned_prior: "Still a typical house. Not enough history to fit this one.",
  learned_gain:
    "Each degree warmer supply water holds the rooms {gain} \xB0C warmer.",
  learned_times:
    "Radiators or floor settle in about {fast} h, the rooms in about {slow} h.",
  learned_curve_measured:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the supply sensor.",
  learned_curve_setpoint:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the heat pump's setpoint.",
  learned_curve_settings:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the heat curve settings.",
  learned_authority:
    "Trust {trust} %: up to {authority} \xB0C from the real outdoor temperature.",
  learned_authority_full: "Full trust: any temperature in the allowed range.",
  learned_clear: "Forget and start over",
  learned_failed: "Could not clear: {error}",
  savings_value: "{value} % towards savings",
  fact_outdoor: "Outdoors",
  fact_learning: "Learning",
  fact_learning_help:
    "What Kompromiss still needs before it fully trusts its plan. Details under Settings, House model.",
  learning_short_history: "{left} h of history left",
  learning_short_variation: "Varying the heat",
  learning_short_fit: "Fitting at {time}",
  learning_short_forecasts: "{left} h of checks left",
  learning_short_trust: "Trust {trust} %",
  learned_progress: "Still to learn",
  learned_step_history: "History",
  learned_step_variation: "Varied heating",
  learned_step_fit: "Fitted to this house",
  learned_step_forecasts: "Forecasts checked",
  learned_step_error: "Forecasts close enough",
  learned_history_left: "{have} of {need} h, about {left} h left.",
  learned_variation_left:
    "The sent temperature varied {have} of {need} \xB0C over the last two days.",
  learned_variation_probing: "Nudging the heat up and down to get there.",
  learned_fit_next: "Next fit at {time}.",
  learned_fit_rejected:
    "The typical house still forecasts better. Next try at {time}.",
  learned_forecasts_left: "{have} of {need}, about {left} h left.",
  learned_error_left:
    "Off by {have} \xB0C on average six hours ahead. {need} \xB0C earns full trust.",
  learned_error_waiting: "Not checked yet.",
  learned_clear_title: "Forget what was learned?",
  learned_clear_text:
    "Kompromiss drops the fitted house model and supply curve and plans from a typical house. The history stays, and the next fit learns from it again.",
  learned_clear_confirm: "Forget",
  cancel: "Cancel",
};

// custom_components/kompromiss/frontend/src/lib/i18n/sv.json
var sv_default = {
  title: "Kompromiss",
  back: "Tillbaka",
  view_forecast: "Prognos",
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
  vote_middle: "Planerar efter mittv\xE4rdet, {value}.",
  vote_minimum: "L\xE4gsta till\xE5tna",
  vote_maximum: "H\xF6gsta till\xE5tna",
  vote_below: "Under l\xE4gsta till\xE5tna",
  vote_cold_rooms:
    "Under l\xE4gsta till\xE5tna i mer \xE4n 30 minuter: {rooms}. Ingen \xE5terh\xE5llning f\xF6rr\xE4n alla rum \xE4r \xF6ver {recovered}.",
  vote_two:
    "Med tv\xE5 givare \xE4r detta deras medelv\xE4rde. En tredje hindrar ett varmt rum fr\xE5n att dra upp det.",
  vote_missing: "Inget v\xE4rde",
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_outdoor_question: "Utegivare",
  setup_outdoor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. V\xE4rmepumpens egen givare fungerar om Home Assistant kan l\xE4sa den.",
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
  setup_error_same_sensor: "Utegivaren kan inte ocks\xE5 vara innegivare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur.",
  setup_error_sensor_required: "V\xE4lj minst en innegivare.",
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
  fact_heat: "V\xE4rme",
  fact_solved: "Planerat {time} p\xE5 {ms} ms",
  fact_not_solved: "Inte planerat \xE4n",
  fact_next: "N\xE4sta plan om {countdown}",
  fact_next_due: "N\xE4sta plan n\xE4r som helst",
  fact_heat_pump: "V\xE4rmepump",
  fact_output: "P\xE5 enheten",
  output_none: "Ingen vald",
  output_unavailable: "Inte tillg\xE4nglig",
  output_failed: "Inte inst\xE4lld",
  output_note_fallback:
    "Ingen ny plan, s\xE5 enheten har den verkliga utetemperaturen, {value}.",
  output_note_unavailable: "{entity} \xE4r inte tillg\xE4nglig.",
  output_note_failed: "Kunde inte st\xE4lla in {entity}: {error}",
  fact_reported: "V\xE4rmepumpen l\xE4ser",
  reported_note_differs:
    "V\xE4rmepumpen har l\xE4st {value} i st\xE4llet f\xF6r {expected} i mer \xE4n 10 minuter. Kontrollera kablarna till v\xE4rmepumpen.",
  fact_unexplained: "Of\xF6rklarad uppv\xE4rmning",
  fact_unexplained_help:
    "Uppv\xE4rmning eller avsvalning som modellen inte f\xF6rklarar, till exempel sol, m\xE4nniskor eller ett \xF6ppet f\xF6nster.",
  supply_no_sensor: "Ingen framledningsgivare",
  supply_waiting: "Kontrollerar\u2026",
  supply_following: "F\xF6ljer Kompromiss",
  supply_catching_up: "Kommer ikapp",
  supply_real_outdoor: "Inte ansluten",
  supply_warmer: "V\xE4rmer mer \xE4n beg\xE4rt",
  supply_colder: "V\xE4rmer mindre \xE4n beg\xE4rt",
  supply_note_catching_up:
    "Framledningen \xE4r {measured}, p\xE5 v\xE4g mot {expected}.",
  supply_note_real_outdoor:
    "Framledningen \xE4r {measured}. Det passar den verkliga utetemperaturen ({real}), inte den skickade ({expected}).",
  supply_note_warmer:
    "Framledningen \xE4r {measured}, varmare \xE4n de {expected} som v\xE4rmekurvan ger. Varmvatten, eller en v\xE4rmekurva som skiljer sig fr\xE5n Inst\xE4llningar.",
  supply_note_colder:
    "Framledningen \xE4r {measured}, kallare \xE4n de {expected} som v\xE4rmekurvan ger. Avfrostning, max eller sommarl\xE4ge.",
  prices_missing_plan:
    "Inga elpriser, s\xE5 planen siktar p\xE5 komfort tills de \xE4r tillbaka.",
  chart_label: "Plan f\xF6r de kommande {hours} timmarna",
  chart_hint: "Anv\xE4nd piltangenterna f\xF6r att l\xE4sa v\xE4rden.",
  panel_indoor: "Innetemperatur",
  panel_projected_indoor: "Ber\xE4knad innetemperatur",
  panel_projected_supply: "Ber\xE4knad framledningstemperatur",
  panel_change: "V\xE4rmejustering",
  panel_heat: "V\xE4rme",
  panel_price: "Elpris",
  panel_price_unit: "Elpris, {currency}/kWh",
  series_planned: "Planerad",
  series_target: "M\xE5l",
  series_minimum: "L\xE4gsta till\xE5tna",
  series_maximum: "H\xF6gsta till\xE5tna",
  series_sent: "Skickas till v\xE4rmepumpen",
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
  series_heat_pump_setpoint: "V\xE4rmepumpens b\xF6rv\xE4rde",
  chart_label_history:
    "De senaste {past} timmarna och planen f\xF6r de kommande {hours}",
  history_past: "Bak\xE5t",
  history_off: "Av",
  history_hours: "{hours} h",
  history_lead: "Prognos gjord",
  history_lead_after: "tidigare",
  history_lead_label: "N\xE4r prognosen gjordes",
  history_failed: "Kunde inte l\xE4sa in historiken: {error}",
  series_measured: "Uppm\xE4tt",
  series_indoor_forecast: "Prognos fr\xE5n {lead} h tidigare",
  series_miss: "Uppm\xE4tt minus prognos",
  series_miss_area: "Skillnad",
  series_assumed: "Planen r\xE4knar med",
  series_told: "Skickat till v\xE4rmepumpen",
  series_told_paused: "Skickat till v\xE4rmepumpen under paus",
  series_heat_estimated: "Uppskattad v\xE4rme",
  accuracy:
    "De senaste {hours} timmarna missade prognoserna fr\xE5n {lead} h tidigare med {error} i snitt.",
  accuracy_warmer: "Huset blev {bias} varmare.",
  accuracy_colder: "Huset blev {bias} kallare.",
  accuracy_collecting:
    "F\xF6r lite historik \xE4n f\xF6r att pr\xF6va prognoser fr\xE5n {lead} h tidigare.",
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
    "M\xE5ste vara l\xE4gre \xE4n den varmaste temperaturen att skicka.",
  error_supply_limit_above_highest:
    "V\xE4rmekurvan beh\xF6ver varmare vatten \xE4n s\xE5 h\xE4r \xE4ven vid den varmaste temperaturen att skicka. H\xF6j v\xE4rdet eller kontrollera v\xE4rmekurvan.",
  error_not_a_sensor: "Den givaren rapporterar ingen temperatur.",
  error_no_such_entity: "Ingen s\xE5dan entitet.",
  group_sensors: "Temperaturgivare",
  group_output: "V\xE4rmepumpens givaring\xE5ng",
  group_output_help:
    "Enheten som ers\xE4tter v\xE4rmepumpens utegivare, till exempel en Ohmigo Ohm on WiFi.",
  output_entity: "Enhet",
  output_entity_help:
    "St\xE4lls in efter varje plan. Utan plan, eller n\xE4r Home Assistant st\xE4ngs av, f\xE5r den den verkliga utetemperaturen. L\xE4mna tomt f\xF6r att inte skicka n\xE5got.",
  reported_temperature_sensor: "V\xE4rmepumpens utetemperatur",
  reported_temperature_sensor_help:
    "Valfri. Kompromiss varnar om den skiljer sig mer \xE4n 1 \xB0C fr\xE5n den skickade temperaturen i 10 minuter.",
  outdoor_temperature_sensor: "Utegivare",
  outdoor_temperature_sensor_help: "I skugga, en bit fr\xE5n soliga v\xE4ggar.",
  indoor_temperature_sensor: "Innegivare",
  indoor_temperature_sensor_help:
    "Planen h\xE5ller deras mittv\xE4rde n\xE4ra m\xE5let. Med tre eller fler kan inte ett varmt rum dra upp det.",
  indoor_add: "L\xE4gg till en innegivare",
  indoor_remove: "Ta bort {name}",
  indoor_remove_short: "Ta bort",
  error_sensor_required:
    "Planeringen beh\xF6ver en givare ute och minst en inne.",
  error_same_sensor: "Utegivaren finns i listan.",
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
    "Rekommenderas. P\xE5 vattnet ut till radiatorerna eller golvet. Kompromiss l\xE4r sig v\xE4rmepumpens verkliga kurva fr\xE5n den.",
  heating_setpoint_sensor: "V\xE4rmepumpens b\xF6rv\xE4rde f\xF6r v\xE4rme",
  heating_setpoint_sensor_help:
    "Valfri. Framledningstemperaturen som v\xE4rmepumpen siktar p\xE5, ofta kallad b\xF6rv\xE4rde eller ber\xE4knad framledning. Skiljer en v\xE4rmepump som g\xE5r p\xE5 max fr\xE5n en som struntar i den skickade temperaturen.",
  heat_curve: "V\xE4rmekurva",
  heat_curve_axes: "Framledning mot utetemperatur, \xB0C.",
  heat_curve_range: "Skuggat: intervallet Kompromiss kan skicka.",
  heat_curve_supply_limit:
    "Streckat: den varmaste framledningen. Inget kallare \xE4n {coldest} \xB0C skickas, utom n\xE4r den verkliga utetemperaturen \xE4r kallare.",
  heat_curve_measured:
    "Punkt: den uppm\xE4tta framledningen, {supply} \xB0C, vid {sent} \xB0C skickat.",
  heat_curve_slope: "V\xE4rmekurvans lutning",
  heat_curve_slope_help:
    "Grader varmare vatten per grad kallare ute, som ett negativt tal.",
  heat_curve_intercept: "V\xE4rmekurvan vid 0 \xB0C",
  maximum_supply_temperature: "Varmaste framledning",
  maximum_supply_temperature_help:
    "Det varmaste v\xE4rmepumpen g\xF6r utan sin elpatron. Planen r\xE4knar aldrig med v\xE4rme ut\xF6ver det.",
  lowest_simulated_temperature: "Kallaste temperatur att skicka",
  highest_simulated_temperature: "Varmaste temperatur att skicka",
  highest_simulated_temperature_help:
    "Under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge, s\xE5 att cirkulationspumpen forts\xE4tter g\xE5.",
  floor_heating: "Golvv\xE4rme",
  floor_heating_help:
    "Tills Kompromiss har l\xE4rt sig huset antar den ett tr\xF6gare.",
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
  card_sent: "till v\xE4rmepumpen",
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
  panel_outdoor_sent: "Utomhusprognos och skickad temperatur",
  panel_outdoor_and_sent: "Utetemperatur och skickad temperatur",
  accuracy_no_change: "Att anta att inget \xE4ndras missade med {still}.",
  fact_savings: "F\xF6rv\xE4ntad besparing",
  fact_savings_help:
    "Elkostnad som sparas j\xE4mf\xF6rt med en plan som bara h\xE5ller m\xE5let.",
  learning_probing:
    "L\xE4r sig: h\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att se hur huset svarar.",
  savings: "Komfort eller besparing",
  savings_help:
    "Mot besparing f\xE5r huset glida inom det till\xE5tna intervallet f\xF6r att v\xE4rma n\xE4r elen \xE4r billig.",
  savings_low: "Komfort",
  savings_high: "Besparing",
  learning_gate: "V\xE4x in i styrningen",
  learning_gate_help:
    "B\xF6rja n\xE4ra v\xE4rmepumpens egen kurva och vidga utrymmet n\xE4r prognoserna visar sig st\xE4mma. Av ger full styrning direkt.",
  learned_model: "Vad Kompromiss har l\xE4rt sig",
  learned_fitted: "Anpassad till husets historik.",
  learned_prior:
    "Fortfarande ett typiskt hus. F\xF6r lite historik f\xF6r att anpassa till det h\xE4r.",
  learned_gain:
    "Varje grad varmare framledning h\xE5ller rummen {gain} \xB0C varmare.",
  learned_times:
    "Element eller golv st\xE4ller in sig p\xE5 ungef\xE4r {fast} h, rummen p\xE5 ungef\xE4r {slow} h.",
  learned_curve_measured:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n framledningsgivaren.",
  learned_curve_setpoint:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n v\xE4rmepumpens b\xF6rv\xE4rde.",
  learned_curve_settings:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n inst\xE4llningarna f\xF6r v\xE4rmekurvan.",
  learned_authority:
    "F\xF6rtroende {trust} %: upp till {authority} \xB0C fr\xE5n den verkliga utetemperaturen.",
  learned_authority_full:
    "Fullt f\xF6rtroende: vilken temperatur som helst inom det till\xE5tna.",
  learned_clear: "Gl\xF6m och b\xF6rja om",
  learned_failed: "Kunde inte nollst\xE4lla: {error}",
  savings_value: "{value} % mot besparing",
  fact_outdoor: "Ute",
  fact_learning: "Inl\xE4rning",
  fact_learning_help:
    "Vad Kompromiss beh\xF6ver innan den litar fullt p\xE5 sin plan. Detaljer under Inst\xE4llningar, Husmodell.",
  learning_short_history: "{left} h historik kvar",
  learning_short_variation: "Varierar v\xE4rmen",
  learning_short_fit: "Anpassar {time}",
  learning_short_forecasts: "{left} h kontroller kvar",
  learning_short_trust: "F\xF6rtroende {trust} %",
  learned_progress: "Kvar att l\xE4ra",
  learned_step_history: "Historik",
  learned_step_variation: "Varierad v\xE4rme",
  learned_step_fit: "Anpassad till huset",
  learned_step_forecasts: "Kontrollerade prognoser",
  learned_step_error: "Prognoserna tr\xE4ffar n\xE4ra nog",
  learned_history_left: "{have} av {need} h, ungef\xE4r {left} h kvar.",
  learned_variation_left:
    "Den skickade temperaturen har varierat {have} av {need} \xB0C de senaste tv\xE5 dygnen.",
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
      (match6, name) =>
        values && name in values ? String(values[name]) : match6,
    );
}
function isMessageKey(key2) {
  return key2 in en_default;
}

// custom_components/kompromiss/frontend/src/lib/weather.ts
var FORECAST_HOURLY = 2;
function hasHourlyForecast(state2) {
  const features = state2.attributes.supported_features ?? 0;
  return Number.isSafeInteger(features) && (features & FORECAST_HOURLY) !== 0;
}

// custom_components/kompromiss/frontend/src/lib/components/SettingField.svelte
var root13 = from_html(`<small class="hint"> </small>`);
var root_118 = from_html(
  `<div><label class="kmp-toggle"><input class="switch" type="checkbox"/> <span> <!></span></label></div>`,
);
var root_216 = from_html(`<small class="error"> </small>`);
var root_311 = from_html(
  `<div><div class="kmp-slider-head"><label> </label> <output> </output></div> <div class="kmp-slider-ends" aria-hidden="true"><span> </span> <span> </span></div> <input type="range"/> <!> <!></div>`,
);
var root_49 = from_html(`<div><!> <!></div>`);
var root_59 = from_html(`<option> </option>`);
var root_67 = from_html(`<optgroup></optgroup>`);
var root_75 = from_html(
  `<label> </label> <select><option> </option><!><!></select> <!> <small class="hint"> </small>`,
  1,
);
var root_85 = from_html(`<p class="hint"> </p>`);
var root_94 = from_html(`<div><!></div>`);
var root_103 = from_html(
  `<div><label> </label> <select><!><!><!></select> <!> <!></div>`,
);
var root_119 = from_html(`<span> </span>`);
var root_123 = from_html(
  `<div><label> </label> <div class="kmp-input"><input type="text" autocomplete="off" spellcheck="false"/> <!></div> <!> <small class="hint"> <!></small></div>`,
);
function SettingField($$anchor, $$props) {
  push($$props, true);
  let sensors = prop($$props, "sensors", 3, null),
    hass = prop($$props, "hass", 3, null),
    price = prop($$props, "price", 3, null);
  const id = user_derived(() => `kmp-${$$props.definition.key}`);
  const providers = ["nordpool", "tibber", "sensor"];
  const chosenSource = user_derived(
    () =>
      price()?.sources.find(
        (source2) => source2.id === String($$props.value),
      ) ?? null,
  );
  const missingSource = user_derived(
    () => String($$props.value) !== "" && get(chosenSource) === null,
  );
  const required = user_derived(() => $$props.definition.group === "sensors");
  const label = user_derived(() =>
    isMessageKey($$props.definition.key)
      ? $$props.t($$props.definition.key)
      : $$props.definition.key,
  );
  const help = user_derived(() => {
    const key2 = `${$$props.definition.key}_help`;
    return isMessageKey(key2) ? $$props.t(key2) : "";
  });
  const ends = user_derived(() => {
    const low = `${$$props.definition.key}_low`;
    const high = `${$$props.definition.key}_high`;
    return [
      isMessageKey(low) ? $$props.t(low) : "",
      isMessageKey(high) ? $$props.t(high) : "",
    ];
  });
  const share = user_derived(() => {
    const low = $$props.definition.minimum ?? 0;
    const high = $$props.definition.maximum ?? 100;
    const position = (Number($$props.value) - low) / (high - low);
    return Number.isFinite(position)
      ? Math.min(Math.max(position, 0), 1) * 100
      : 0;
  });
  const sliderText = user_derived(() => {
    const key2 = `${$$props.definition.key}_value`;
    const number3 = formatNumber(Number($$props.value), $$props.locale, 0);
    return isMessageKey(key2) ? $$props.t(key2, { value: number3 }) : number3;
  });
  const fallback2 = user_derived(() => {
    if (
      $$props.definition.kind !== "number" &&
      $$props.definition.kind !== "integer"
    ) {
      return "";
    }
    const digits =
      String($$props.definition.default).split(".", 2)[1]?.length ?? 0;
    return $$props.t("default_value", {
      value: `${formatNumber(Number($$props.definition.default), $$props.locale, Math.min(digits, 4))}${$$props.definition.unit ? `\xA0${$$props.definition.unit}` : ""}`,
    });
  });
  const missing2 = user_derived(
    () =>
      $$props.definition.kind === "sensor" &&
      String($$props.value) !== "" &&
      (sensors() ?? []).every(
        (sensor) => sensor.entity_id !== String($$props.value),
      ),
  );
  function sensorLabel(sensor) {
    const number3 = reading(sensor);
    return number3 === null
      ? sensor.name
      : `${sensor.name} (${formatNumber(number3, $$props.locale)}\xA0${sensor.unit ?? "\xB0C"})`;
  }
  var fragment = comment();
  var node = first_child(fragment);
  {
    var consequent_1 = ($$anchor2) => {
      var div = root_118();
      let classes;
      var label_1 = child(div);
      var input = child(label_1);
      remove_input_defaults(input);
      var span = sibling(input, 2);
      var text2 = child(span);
      var node_1 = sibling(text2);
      {
        var consequent = ($$anchor3) => {
          var small = root13();
          var text_1 = only_child(small, true);
          template_effect(() => {
            set_attribute2(small, "id", `${get(id) ?? ""}-help`);
            set_text(text_1, get(help));
          });
          append($$anchor3, small);
        };
        if_block(node_1, ($$render) => {
          if (get(help)) $$render(consequent);
        });
      }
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
      });
      delegated("change", input, (event2) =>
        $$props.onchange(event2.currentTarget.checked),
      );
      append($$anchor2, div);
    };
    var consequent_4 = ($$anchor2) => {
      var div_1 = root_311();
      let classes_1;
      var div_2 = child(div_1);
      var label_2 = child(div_2);
      var text_2 = only_child(label_2, true);
      var output = sibling(label_2, 2);
      var text_3 = only_child(output, true);
      reset(div_2);
      var div_3 = sibling(div_2, 2);
      var span_1 = child(div_3);
      let classes_2;
      var text_4 = only_child(span_1, true);
      var span_2 = sibling(span_1, 2);
      let classes_3;
      var text_5 = only_child(span_2, true);
      reset(div_3);
      var input_1 = sibling(div_3, 2);
      remove_input_defaults(input_1);
      let styles;
      var node_2 = sibling(input_1, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var small_1 = root_216();
          var text_6 = only_child(small_1, true);
          template_effect(() => {
            set_attribute2(small_1, "id", `${get(id) ?? ""}-error`);
            set_text(text_6, $$props.error);
          });
          append($$anchor3, small_1);
        };
        if_block(node_2, ($$render) => {
          if ($$props.error !== null) $$render(consequent_2);
        });
      }
      var node_3 = sibling(node_2, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var small_2 = root13();
          var text_7 = only_child(small_2, true);
          template_effect(() => {
            set_attribute2(small_2, "id", `${get(id) ?? ""}-help`);
            set_text(text_7, get(help));
          });
          append($$anchor3, small_2);
        };
        if_block(node_3, ($$render) => {
          if (get(help)) $$render(consequent_3);
        });
      }
      reset(div_1);
      template_effect(
        ($0) => {
          classes_1 = set_class(
            div_1,
            1,
            "kmp-field wide kmp-slider",
            null,
            classes_1,
            { changed: $$props.changed, invalid: $$props.error !== null },
          );
          set_attribute2(label_2, "for", get(id));
          set_text(text_2, get(label));
          set_attribute2(output, "for", get(id));
          set_text(text_3, get(sliderText));
          classes_2 = set_class(span_1, 1, "", null, classes_2, {
            leaning: get(share) < 50,
          });
          set_text(text_4, get(ends)[0]);
          classes_3 = set_class(span_2, 1, "", null, classes_3, {
            leaning: get(share) > 50,
          });
          set_text(text_5, get(ends)[1]);
          set_attribute2(input_1, "id", get(id));
          set_attribute2(input_1, "min", $$props.definition.minimum ?? 0);
          set_attribute2(input_1, "max", $$props.definition.maximum ?? 100);
          set_attribute2(input_1, "step", $$props.definition.step ?? 1);
          set_value(input_1, $0);
          set_attribute2(input_1, "aria-describedby", `${get(id) ?? ""}-help`);
          set_attribute2(input_1, "aria-valuetext", get(sliderText));
          styles = set_style(input_1, "", styles, {
            "--kmp-slider-share": `${get(share) ?? ""}%`,
          });
        },
        [() => Number($$props.value)],
      );
      delegated("input", input_1, (event2) =>
        $$props.onchange(event2.currentTarget.value),
      );
      append($$anchor2, div_1);
    };
    var consequent_5 = ($$anchor2) => {
      {
        let $0 = user_derived(() => String($$props.value));
        IndoorSensorsField($$anchor2, {
          get id() {
            return get(id);
          },
          get label() {
            return get(label);
          },
          get help() {
            return get(help);
          },
          get value() {
            return get($0);
          },
          get changed() {
            return $$props.changed;
          },
          get error() {
            return $$props.error;
          },
          get t() {
            return $$props.t;
          },
          get locale() {
            return $$props.locale;
          },
          get sensors() {
            return sensors();
          },
          get hass() {
            return hass();
          },
          onchange: (entities) => $$props.onchange(entities),
        });
      }
    };
    var consequent_7 = ($$anchor2) => {
      var div_4 = root_49();
      let classes_4;
      var node_4 = child(div_4);
      {
        let $0 = user_derived(() => String($$props.value));
        let $1 = user_derived(() => (sensors() ? void 0 : ["temperature"]));
        let $2 = user_derived(
          () => sensors()?.map((sensor) => sensor.entity_id) ?? null,
        );
        EntityPicker(node_4, {
          get id() {
            return get(id);
          },
          get hass() {
            return hass();
          },
          get value() {
            return get($0);
          },
          get label() {
            return get(label);
          },
          get helper() {
            return get(help);
          },
          domains: ["sensor"],
          get deviceClasses() {
            return get($1);
          },
          get entities() {
            return get($2);
          },
          onchange: (entity) => $$props.onchange(entity),
        });
      }
      var node_5 = sibling(node_4, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var small_3 = root_216();
          var text_8 = only_child(small_3, true);
          template_effect(() => {
            set_attribute2(small_3, "id", `${get(id) ?? ""}-error`);
            set_text(text_8, $$props.error);
          });
          append($$anchor3, small_3);
        };
        if_block(node_5, ($$render) => {
          if ($$props.error !== null) $$render(consequent_6);
        });
      }
      reset(div_4);
      template_effect(
        () =>
          (classes_4 = set_class(div_4, 1, "kmp-field wide", null, classes_4, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          })),
      );
      append($$anchor2, div_4);
    };
    var consequent_9 = ($$anchor2) => {
      var div_5 = root_49();
      let classes_5;
      var node_6 = child(div_5);
      {
        let $0 = user_derived(() => String($$props.value));
        EntityPicker(node_6, {
          get id() {
            return get(id);
          },
          get hass() {
            return hass();
          },
          get value() {
            return get($0);
          },
          get label() {
            return get(label);
          },
          get helper() {
            return get(help);
          },
          domains: ["number", "input_number"],
          onchange: (entity) => $$props.onchange(entity),
        });
      }
      var node_7 = sibling(node_6, 2);
      {
        var consequent_8 = ($$anchor3) => {
          var small_4 = root_216();
          var text_9 = only_child(small_4, true);
          template_effect(() => {
            set_attribute2(small_4, "id", `${get(id) ?? ""}-error`);
            set_text(text_9, $$props.error);
          });
          append($$anchor3, small_4);
        };
        if_block(node_7, ($$render) => {
          if ($$props.error !== null) $$render(consequent_8);
        });
      }
      reset(div_5);
      template_effect(
        () =>
          (classes_5 = set_class(div_5, 1, "kmp-field wide", null, classes_5, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          })),
      );
      append($$anchor2, div_5);
    };
    var consequent_11 = ($$anchor2) => {
      var div_6 = root_49();
      let classes_6;
      var node_8 = child(div_6);
      {
        let $0 = user_derived(() => String($$props.value));
        EntityPicker(node_8, {
          get id() {
            return get(id);
          },
          get hass() {
            return hass();
          },
          get value() {
            return get($0);
          },
          get label() {
            return get(label);
          },
          get helper() {
            return get(help);
          },
          domains: ["weather"],
          get filter() {
            return hasHourlyForecast;
          },
          onchange: (entity) => $$props.onchange(entity),
        });
      }
      var node_9 = sibling(node_8, 2);
      {
        var consequent_10 = ($$anchor3) => {
          var small_5 = root_216();
          var text_10 = only_child(small_5, true);
          template_effect(() => {
            set_attribute2(small_5, "id", `${get(id) ?? ""}-error`);
            set_text(text_10, $$props.error);
          });
          append($$anchor3, small_5);
        };
        if_block(node_9, ($$render) => {
          if ($$props.error !== null) $$render(consequent_10);
        });
      }
      reset(div_6);
      template_effect(
        () =>
          (classes_6 = set_class(div_6, 1, "kmp-field wide", null, classes_6, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          })),
      );
      append($$anchor2, div_6);
    };
    var consequent_16 = ($$anchor2) => {
      var div_7 = root_94();
      let classes_7;
      var node_10 = child(div_7);
      {
        var consequent_15 = ($$anchor3) => {
          var fragment_2 = root_75();
          var label_3 = first_child(fragment_2);
          var text_11 = only_child(label_3, true);
          var select = sibling(label_3, 2);
          var option2 = child(select);
          var text_12 = only_child(option2, true);
          option2.value = option2.__value = "";
          var node_11 = sibling(option2);
          {
            var consequent_12 = ($$anchor4) => {
              var option_1 = root_59();
              var text_13 = only_child(option_1, true);
              var option_1_value = {};
              template_effect(
                ($0, $1) => {
                  set_text(text_13, $0);
                  if (option_1_value !== (option_1_value = $1)) {
                    option_1.value = (option_1.__value = option_1_value) ?? "";
                  }
                },
                [() => String($$props.value), () => String($$props.value)],
              );
              append($$anchor4, option_1);
            };
            if_block(node_11, ($$render) => {
              if (get(missingSource)) $$render(consequent_12);
            });
          }
          var node_12 = sibling(node_11);
          each(
            node_12,
            16,
            () => providers,
            (provider) => provider,
            ($$anchor4, provider) => {
              const choices = user_derived(() =>
                (price()?.sources ?? []).filter(
                  (source2) => source2.provider === provider,
                ),
              );
              var fragment_3 = comment();
              var node_13 = first_child(fragment_3);
              {
                var consequent_13 = ($$anchor5) => {
                  var optgroup = root_67();
                  each(
                    optgroup,
                    21,
                    () => get(choices),
                    (source2) => source2.id,
                    ($$anchor6, source2) => {
                      var option_2 = root_59();
                      var text_14 = only_child(option_2, true);
                      var option_2_value = {};
                      template_effect(() => {
                        set_text(text_14, get(source2).name);
                        if (
                          option_2_value !== (option_2_value = get(source2).id)
                        ) {
                          option_2.value =
                            (option_2.__value = option_2_value) ?? "";
                        }
                      });
                      append($$anchor6, option_2);
                    },
                  );
                  reset(optgroup);
                  template_effect(
                    ($0) => set_attribute2(optgroup, "label", $0),
                    [() => $$props.t(`price_provider_${provider}`)],
                  );
                  append($$anchor5, optgroup);
                };
                if_block(node_13, ($$render) => {
                  if (get(choices).length > 0) $$render(consequent_13);
                });
              }
              append($$anchor4, fragment_3);
            },
          );
          reset(select);
          var select_value;
          init_select(select);
          var node_14 = sibling(select, 2);
          {
            var consequent_14 = ($$anchor4) => {
              var small_6 = root_216();
              var text_15 = only_child(small_6, true);
              template_effect(() => {
                set_attribute2(small_6, "id", `${get(id) ?? ""}-error`);
                set_text(text_15, $$props.error);
              });
              append($$anchor4, small_6);
            };
            if_block(node_14, ($$render) => {
              if ($$props.error !== null) $$render(consequent_14);
            });
          }
          var small_7 = sibling(node_14, 2);
          var text_16 = only_child(small_7, true);
          template_effect(
            ($0, $1, $2, $3) => {
              set_attribute2(label_3, "for", get(id));
              set_text(text_11, get(label));
              set_attribute2(select, "id", get(id));
              set_attribute2(
                select,
                "aria-invalid",
                $$props.error === null ? void 0 : "true",
              );
              set_attribute2(
                select,
                "aria-describedby",
                `${get(id) ?? ""}-help${$$props.error === null ? "" : ` ${get(id)}-error`}`,
              );
              option2.disabled = $0;
              set_text(text_12, $1);
              if (select_value !== (select_value = $2)) {
                ((select.value = (select.__value = select_value) ?? ""),
                  select_option(select, select_value));
              }
              set_attribute2(small_7, "id", `${get(id) ?? ""}-help`);
              set_text(text_16, $3);
            },
            [
              () => String($$props.value) !== "",
              () => $$props.t("price_source_choose"),
              () => String($$props.value),
              () =>
                get(chosenSource)?.currency
                  ? $$props.t("price_source", {
                      currency: get(chosenSource).currency,
                    })
                  : "",
            ],
          );
          delegated("change", select, (event2) =>
            $$props.onchange(event2.currentTarget.value),
          );
          append($$anchor3, fragment_2);
        };
        var d = user_derived(
          () => (price()?.sources.length ?? 0) > 0 || String($$props.value),
        );
        var alternate = ($$anchor3) => {
          var p = root_85();
          var text_17 = only_child(p, true);
          template_effect(
            ($0) => set_text(text_17, $0),
            [() => $$props.t("price_source_missing")],
          );
          append($$anchor3, p);
        };
        if_block(node_10, ($$render) => {
          if (get(d)) $$render(consequent_15);
          else $$render(alternate, -1);
        });
      }
      reset(div_7);
      template_effect(
        () =>
          (classes_7 = set_class(div_7, 1, "kmp-field wide", null, classes_7, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          })),
      );
      append($$anchor2, div_7);
    };
    var consequent_21 = ($$anchor2) => {
      var div_8 = root_103();
      let classes_8;
      var label_4 = child(div_8);
      var text_18 = only_child(label_4, true);
      var select_1 = sibling(label_4, 2);
      var node_15 = child(select_1);
      {
        var consequent_17 = ($$anchor3) => {
          var option_3 = root_59();
          var text_19 = only_child(option_3, true);
          option_3.value = option_3.__value = "";
          template_effect(
            ($0) => set_text(text_19, $0),
            [() => $$props.t("sensor_none")],
          );
          append($$anchor3, option_3);
        };
        if_block(node_15, ($$render) => {
          if (!get(required)) $$render(consequent_17);
        });
      }
      var node_16 = sibling(node_15);
      {
        var consequent_18 = ($$anchor3) => {
          var option_4 = root_59();
          var text_20 = only_child(option_4, true);
          var option_4_value = {};
          template_effect(
            ($0, $1) => {
              set_text(text_20, $0);
              if (option_4_value !== (option_4_value = $1)) {
                option_4.value = (option_4.__value = option_4_value) ?? "";
              }
            },
            [() => String($$props.value), () => String($$props.value)],
          );
          append($$anchor3, option_4);
        };
        if_block(node_16, ($$render) => {
          if (get(missing2)) $$render(consequent_18);
        });
      }
      var node_17 = sibling(node_16);
      each(
        node_17,
        17,
        () => sensors() ?? [],
        (sensor) => sensor.entity_id,
        ($$anchor3, sensor) => {
          var option_5 = root_59();
          var text_21 = only_child(option_5, true);
          var option_5_value = {};
          template_effect(
            ($0) => {
              set_text(text_21, $0);
              if (option_5_value !== (option_5_value = get(sensor).entity_id)) {
                option_5.value = (option_5.__value = option_5_value) ?? "";
              }
            },
            [() => sensorLabel(get(sensor))],
          );
          append($$anchor3, option_5);
        },
      );
      reset(select_1);
      var select_1_value;
      init_select(select_1);
      var node_18 = sibling(select_1, 2);
      {
        var consequent_19 = ($$anchor3) => {
          var small_8 = root_216();
          var text_22 = only_child(small_8, true);
          template_effect(() => {
            set_attribute2(small_8, "id", `${get(id) ?? ""}-error`);
            set_text(text_22, $$props.error);
          });
          append($$anchor3, small_8);
        };
        if_block(node_18, ($$render) => {
          if ($$props.error !== null) $$render(consequent_19);
        });
      }
      var node_19 = sibling(node_18, 2);
      {
        var consequent_20 = ($$anchor3) => {
          var small_9 = root13();
          var text_23 = only_child(small_9, true);
          template_effect(() => {
            set_attribute2(small_9, "id", `${get(id) ?? ""}-help`);
            set_text(text_23, get(help));
          });
          append($$anchor3, small_9);
        };
        if_block(node_19, ($$render) => {
          if (get(help)) $$render(consequent_20);
        });
      }
      reset(div_8);
      template_effect(
        ($0) => {
          classes_8 = set_class(div_8, 1, "kmp-field wide", null, classes_8, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          });
          set_attribute2(label_4, "for", get(id));
          set_text(text_18, get(label));
          set_attribute2(select_1, "id", get(id));
          set_attribute2(
            select_1,
            "aria-invalid",
            $$props.error === null ? void 0 : "true",
          );
          set_attribute2(
            select_1,
            "aria-describedby",
            `${get(id) ?? ""}-help${$$props.error === null ? "" : ` ${get(id)}-error`}`,
          );
          if (select_1_value !== (select_1_value = $0)) {
            ((select_1.value = (select_1.__value = select_1_value) ?? ""),
              select_option(select_1, select_1_value));
          }
        },
        [() => String($$props.value)],
      );
      delegated("change", select_1, (event2) =>
        $$props.onchange(event2.currentTarget.value),
      );
      append($$anchor2, div_8);
    };
    var alternate_1 = ($$anchor2) => {
      var div_9 = root_123();
      let classes_9;
      var label_5 = child(div_9);
      var text_24 = only_child(label_5, true);
      var div_10 = sibling(label_5, 2);
      var input_2 = child(div_10);
      remove_input_defaults(input_2);
      var node_20 = sibling(input_2, 2);
      {
        var consequent_22 = ($$anchor3) => {
          var span_3 = root_119();
          var text_25 = only_child(span_3, true);
          template_effect(() => set_text(text_25, $$props.definition.unit));
          append($$anchor3, span_3);
        };
        if_block(node_20, ($$render) => {
          if ($$props.definition.unit) $$render(consequent_22);
        });
      }
      reset(div_10);
      var node_21 = sibling(div_10, 2);
      {
        var consequent_23 = ($$anchor3) => {
          var small_10 = root_216();
          var text_26 = only_child(small_10, true);
          template_effect(() => {
            set_attribute2(small_10, "id", `${get(id) ?? ""}-error`);
            set_text(text_26, $$props.error);
          });
          append($$anchor3, small_10);
        };
        if_block(node_21, ($$render) => {
          if ($$props.error !== null) $$render(consequent_23);
        });
      }
      var small_11 = sibling(node_21, 2);
      var text_27 = child(small_11);
      var node_22 = sibling(text_27);
      {
        var consequent_24 = ($$anchor3) => {
          var text_28 = text();
          template_effect(() => set_text(text_28, `${get(fallback2) ?? ""}.`));
          append($$anchor3, text_28);
        };
        if_block(node_22, ($$render) => {
          if (get(fallback2)) $$render(consequent_24);
        });
      }
      reset(small_11);
      reset(div_9);
      template_effect(
        ($0, $1) => {
          classes_9 = set_class(div_9, 1, "kmp-field", null, classes_9, {
            changed: $$props.changed,
            invalid: $$props.error !== null,
          });
          set_attribute2(label_5, "for", get(id));
          set_text(text_24, get(label));
          set_attribute2(input_2, "id", get(id));
          set_attribute2(input_2, "inputmode", $0);
          set_value(input_2, $1);
          set_attribute2(
            input_2,
            "aria-invalid",
            $$props.error === null ? void 0 : "true",
          );
          set_attribute2(
            input_2,
            "aria-describedby",
            `${get(id) ?? ""}-help${$$props.error === null ? "" : ` ${get(id)}-error`}`,
          );
          set_attribute2(small_11, "id", `${get(id) ?? ""}-help`);
          set_text(text_27, `${get(help) ?? ""} `);
        },
        [
          () =>
            ["text", "output", "weather"].includes($$props.definition.kind)
              ? "text"
              : "decimal",
          () => String($$props.value),
        ],
      );
      delegated("input", input_2, (event2) =>
        $$props.onchange(event2.currentTarget.value),
      );
      append($$anchor2, div_9);
    };
    if_block(node, ($$render) => {
      if ($$props.definition.kind === "boolean") $$render(consequent_1);
      else if ($$props.definition.kind === "slider") $$render(consequent_4, 1);
      else if ($$props.definition.kind === "sensors") $$render(consequent_5, 2);
      else if ($$props.definition.kind === "sensor" && hass())
        $$render(consequent_7, 3);
      else if ($$props.definition.kind === "output" && hass())
        $$render(consequent_9, 4);
      else if ($$props.definition.kind === "weather" && hass())
        $$render(consequent_11, 5);
      else if ($$props.definition.kind === "price_source")
        $$render(consequent_16, 6);
      else if ($$props.definition.kind === "sensor") $$render(consequent_21, 7);
      else $$render(alternate_1, -1);
    });
  }
  append($$anchor, fragment);
  pop();
}
delegate(["change", "input"]);

// custom_components/kompromiss/frontend/src/lib/components/SettingsView.svelte
var root14 = from_html(`<li><button type="button"> </button></li>`);
var root_120 = from_html(`<p> </p>`);
var root_217 = from_html(
  `<section class="kmp-group"><header><h2> </h2> <!></header> <div class="kmp-fields"><!> <!> <!> <!></div></section>`,
);
var root_312 = from_html(`<p> </p> <!> <!>`, 1);
var root_410 = from_html(`<p class="error"> </p>`);
var root_510 = from_html(
  `<div class="kmp-savebar" role="status"><!> <!></div>`,
);
var root_68 = from_html(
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
  let sensors = state(null);
  let picker = state(false);
  onMount(async () => {
    void loadEntityPicker().then((loaded) => {
      set(picker, loaded, true);
    });
    try {
      set(sensors, await $$props.session.temperatureSensors(), true);
    } catch {
      set(sensors, [], true);
    }
  });
  function draftNumber(key2) {
    const definition = get(definitions).find((item) => item.key === key2);
    const raw = get(draft)[key2];
    if (!definition || raw === void 0) {
      return NaN;
    }
    const parsed = parseField(definition, raw);
    return isSuccess2(parsed) ? Number(parsed.success) : NaN;
  }
  const definitions = user_derived(() => [
    ...SENSOR_DEFINITIONS,
    ...$$props.snapshot.definitions,
  ]);
  const saved = user_derived(() =>
    withSensors($$props.snapshot.settings, $$props.snapshot.sensors),
  );
  const review = user_derived(() =>
    reviewDraft(get(draft), get(saved), get(definitions)),
  );
  const changeCount = user_derived(
    () => Object.keys(get(review).changes).length,
  );
  const dirty = user_derived(
    () => get(changeCount) > 0 || Object.keys(get(review).errors).length > 0,
  );
  user_pre_effect(() => {
    const incoming = get(saved);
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
  function update3(key2, value) {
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
    set(draft, toDraft(get(saved), get(definitions)), true);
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
      const { sensors: chosen, options } = splitChanges(
        get(review).changes,
        get(saved),
      );
      let settings = $$props.snapshot.settings;
      if (chosen) {
        const result2 = await $$props.session.saveSensors(
          chosen.outdoor,
          chosen.indoor,
        );
        if (!result2.saved) {
          rejected2(
            result2.field === "outdoor" ? OUTDOOR_SENSOR : INDOOR_SENSOR,
            result2.error,
          );
          return;
        }
      }
      if (Object.keys(options).length > 0) {
        const result2 = await $$props.session.save(options);
        if (!result2.saved) {
          rejected2(result2.field, result2.error);
          return;
        }
        settings = result2.settings;
      }
      set(
        baseline,
        withSensors(settings, chosen ?? $$props.snapshot.sensors),
        true,
      );
      set(draft, toDraft(get(baseline), get(definitions)), true);
      set(savedNotice, true);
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
  function rejected2(field, error) {
    const key2 = `error_${error}`;
    const text2 = isMessageKey(key2) ? $$props.t(key2) : error;
    if (!field) {
      set(saveError, $$props.t("save_failed", { error: text2 }), true);
      return;
    }
    set(serverErrors, { ...get(serverErrors), [field]: text2 }, true);
    get(form)?.querySelector(`#kmp-${field}`)?.focus();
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
  function weatherNote(weather) {
    if (!weather.entity_id) {
      return "";
    }
    if (weather.error !== null) {
      return $$props.t("weather_failed", { error: weather.error });
    }
    return weather.updated_at === null
      ? $$props.t("weather_waiting")
      : $$props.t("weather_updated", {
          time: formatClock(
            weather.updated_at * 1e3,
            $$props.locale,
            hour12Preference($$props.hass?.locale?.time_format),
          ),
        });
  }
  function groupHelp(group) {
    const key2 = `group_${group}_help`;
    return isMessageKey(key2) ? $$props.t(key2) : "";
  }
  var div = root_68();
  var ul = child(div);
  each(
    ul,
    20,
    () => GROUPS,
    (group) => group,
    ($$anchor2, group) => {
      var li = root14();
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
      var section_1 = root_217();
      var header = child(section_1);
      var h2 = child(header);
      var text_2 = only_child(h2, true);
      var node_1 = sibling(h2, 2);
      {
        var consequent = ($$anchor3) => {
          var p = root_120();
          var text_3 = only_child(p, true);
          template_effect(
            ($0) => set_text(text_3, $0),
            [() => groupHelp(group)],
          );
          append($$anchor3, p);
        };
        var d = user_derived(() => groupHelp(group));
        if_block(node_1, ($$render) => {
          if (get(d)) $$render(consequent);
        });
      }
      reset(header);
      var div_1 = sibling(header, 2);
      var node_2 = child(div_1);
      each(
        node_2,
        17,
        () => inGroup(get(definitions), group),
        (definition) => definition.key,
        ($$anchor3, definition) => {
          {
            let $0 = user_derived(() => get(draft)[get(definition).key] ?? "");
            let $1 = user_derived(() => changed(get(definition)));
            let $2 = user_derived(() => fieldError(get(definition)));
            let $3 = user_derived(() => (get(picker) ? $$props.hass : null));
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
              get sensors() {
                return get(sensors);
              },
              get hass() {
                return get($3);
              },
              get price() {
                return $$props.snapshot.price;
              },
              onchange: (value) => update3(get(definition).key, value),
            });
          }
        },
      );
      var node_3 = sibling(node_2, 2);
      {
        var consequent_2 = ($$anchor3) => {
          const note = user_derived(() =>
            weatherNote($$props.snapshot.weather),
          );
          var fragment_1 = comment();
          var node_4 = first_child(fragment_1);
          {
            var consequent_1 = ($$anchor4) => {
              var p_1 = root_120();
              let classes;
              var text_4 = only_child(p_1, true);
              template_effect(() => {
                classes = set_class(p_1, 1, "hint wide", null, classes, {
                  error: $$props.snapshot.weather.error !== null,
                });
                set_text(text_4, get(note));
              });
              append($$anchor4, p_1);
            };
            if_block(node_4, ($$render) => {
              if (get(note)) $$render(consequent_1);
            });
          }
          append($$anchor3, fragment_1);
        };
        if_block(node_3, ($$render) => {
          if (group === "weather") $$render(consequent_2);
        });
      }
      var node_5 = sibling(node_3, 2);
      {
        var consequent_3 = ($$anchor3) => {
          {
            let $0 = user_derived(() => draftNumber("heat_curve_slope"));
            let $1 = user_derived(() => draftNumber("heat_curve_intercept"));
            let $2 = user_derived(() =>
              draftNumber("maximum_supply_temperature"),
            );
            let $3 = user_derived(() =>
              draftNumber("lowest_simulated_temperature"),
            );
            let $4 = user_derived(() =>
              draftNumber("highest_simulated_temperature"),
            );
            HeatCurve($$anchor3, {
              get slope() {
                return get($0);
              },
              get intercept() {
                return get($1);
              },
              get maximumSupply() {
                return get($2);
              },
              get lowest() {
                return get($3);
              },
              get highest() {
                return get($4);
              },
              get sent() {
                return $$props.snapshot.now.simulated_outdoor;
              },
              get measured() {
                return $$props.snapshot.supply.measured;
              },
              get t() {
                return $$props.t;
              },
              get locale() {
                return $$props.locale;
              },
            });
          }
        };
        if_block(node_5, ($$render) => {
          if (group === "heat_pump") $$render(consequent_3);
        });
      }
      var node_6 = sibling(node_5, 2);
      {
        var consequent_4 = ($$anchor3) => {
          {
            let $0 = user_derived(() =>
              hour12Preference($$props.hass?.locale?.time_format),
            );
            LearnedModel($$anchor3, {
              get learning() {
                return $$props.snapshot.learning;
              },
              get session() {
                return $$props.session;
              },
              get t() {
                return $$props.t;
              },
              get locale() {
                return $$props.locale;
              },
              get hour12() {
                return get($0);
              },
            });
          }
        };
        if_block(node_6, ($$render) => {
          if (group === "building") $$render(consequent_4);
        });
      }
      reset(div_1);
      reset(section_1);
      template_effect(
        ($0) => {
          set_attribute2(section_1, "id", `kmp-group-${group ?? ""}`);
          set_attribute2(
            section_1,
            "aria-labelledby",
            `kmp-group-${group ?? ""}-title`,
          );
          set_attribute2(h2, "id", `kmp-group-${group ?? ""}-title`);
          set_text(text_2, $0);
        },
        [() => groupTitle(group)],
      );
      append($$anchor2, section_1);
    },
  );
  var node_7 = sibling(node, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var div_2 = root_510();
      var node_8 = child(div_2);
      {
        var consequent_5 = ($$anchor3) => {
          var fragment_4 = root_312();
          var p_2 = first_child(fragment_4);
          var text_5 = only_child(p_2, true);
          var node_9 = sibling(p_2, 2);
          Button(node_9, {
            variant: "ghost",
            type: "button",
            get disabled() {
              return get(saving);
            },
            onclick: discard,
            children: ($$anchor4, $$slotProps) => {
              next();
              var text_6 = text();
              template_effect(
                ($0) => set_text(text_6, $0),
                [() => $$props.t("discard")],
              );
              append($$anchor4, text_6);
            },
            $$slots: { default: true },
          });
          var node_10 = sibling(node_9, 2);
          {
            let $0 = user_derived(
              () =>
                get(saving) ||
                Object.keys(get(review).errors).length > 0 ||
                get(changeCount) === 0,
            );
            Button(node_10, {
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
                var text_7 = text();
                template_effect(
                  ($02) => set_text(text_7, $02),
                  [() => $$props.t(get(saving) ? "saving" : "save")],
                );
                append($$anchor4, text_7);
              },
              $$slots: { default: true },
            });
          }
          template_effect(
            ($0) => set_text(text_5, $0),
            [
              () =>
                get(changeCount) === 1
                  ? $$props.t("unsaved_one")
                  : $$props.t("unsaved", { count: get(changeCount) }),
            ],
          );
          append($$anchor3, fragment_4);
        };
        var consequent_6 = ($$anchor3) => {
          var p_3 = root_120();
          var text_8 = only_child(p_3, true);
          template_effect(
            ($0) => set_text(text_8, $0),
            [() => $$props.t("saved")],
          );
          append($$anchor3, p_3);
        };
        if_block(node_8, ($$render) => {
          if (get(dirty)) $$render(consequent_5);
          else if (get(savedNotice)) $$render(consequent_6, 1);
        });
      }
      var node_11 = sibling(node_8, 2);
      {
        var consequent_7 = ($$anchor3) => {
          var p_4 = root_410();
          var text_9 = only_child(p_4, true);
          template_effect(() => set_text(text_9, get(saveError)));
          append($$anchor3, p_4);
        };
        if_block(node_11, ($$render) => {
          if (get(saveError)) $$render(consequent_7);
        });
      }
      reset(div_2);
      append($$anchor2, div_2);
    };
    if_block(node_7, ($$render) => {
      if (get(dirty) || get(savedNotice) || get(saveError))
        $$render(consequent_8);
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

// custom_components/kompromiss/frontend/src/lib/components/SetupView.svelte
var marker = ($$anchor, done3 = noop) => {
  var span = root_121();
  var node = child(span);
  {
    var consequent = ($$anchor2) => {
      var svg = root15();
      append($$anchor2, svg);
    };
    if_block(node, ($$render) => {
      if (done3()) $$render(consequent);
    });
  }
  reset(span);
  append($$anchor, span);
};
var root15 = from_svg(
  `<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"></path></svg>`,
);
var root_121 = from_html(
  `<span class="kmp-marker" aria-hidden="true"><!></span>`,
);
var root_218 = from_html(
  `<input class="kmp-setup-search" type="search" autocomplete="off"/>`,
);
var root_313 = from_html(
  `<span class="kmp-option-text"><span> </span> <small> </small></span> <span> </span>`,
  1,
);
var root_411 = from_html(`<p class="error"> </p>`);
var root_511 = from_html(`<div class="kmp-setup-loading"><!></div>`);
var root_69 = from_html(`<p> </p>`);
var root_76 = from_html(`<div class="kmp-choice"><!> <!></div>`);
var root_86 = from_html(
  `<label class="kmp-option"><input type="radio" name="kmp-outdoor"/> <!></label>`,
);
var root_95 = from_html(`<p class="kmp-picker-empty"> </p>`);
var root_104 = from_html(
  `<p class="kmp-step-hint"> </p> <!> <div class="kmp-picker"></div>`,
  1,
);
var root_1110 = from_html(
  `<label class="kmp-option"><input type="checkbox"/> <!></label>`,
);
var root_124 = from_html(
  `<p class="kmp-step-hint"> </p> <!> <div class="kmp-picker"></div> <!>`,
  1,
);
var root_133 = from_html(`<p class="kmp-step-sensor"> </p>`);
var root_142 = from_html(`<p class="error" role="alert"> </p>`);
var root_152 = from_html(
  `<form><ol><li><!> <fieldset class="kmp-step"><legend class="kmp-step-label"> </legend> <!></fieldset></li> <li><!> <fieldset class="kmp-step"><legend class="kmp-step-label"> </legend> <!></fieldset></li></ol> <div class="kmp-setup-actions"><!> <!></div></form>`,
);
var root_162 = from_html(
  `<section class="kmp-checklist kmp-setup" aria-labelledby="kmp-setup-title"><h2 id="kmp-setup-title"> </h2> <!></section>`,
);
function SetupView($$anchor, $$props) {
  push($$props, true);
  const searchBox = ($$anchor2, role = noop) => {
    var fragment = comment();
    var node_1 = first_child(fragment);
    {
      var consequent_1 = ($$anchor3) => {
        var input = root_218();
        remove_input_defaults(input);
        template_effect(
          ($0, $1) => {
            set_attribute2(input, "placeholder", $0);
            set_attribute2(input, "aria-label", $1);
          },
          [() => $$props.t("setup_search"), () => $$props.t("setup_search")],
        );
        bind_value(
          input,
          () => search[role()],
          ($$value) => (search[role()] = $$value),
        );
        append($$anchor3, input);
      };
      if_block(node_1, ($$render) => {
        if ((get(sensors)?.length ?? 0) >= SEARCH_FROM) $$render(consequent_1);
      });
    }
    append($$anchor2, fragment);
  };
  const optionText = (
    $$anchor2,
    sensor = noop,
    selected = noop,
    series = noop,
  ) => {
    var fragment_1 = root_313();
    var span_1 = first_child(fragment_1);
    var span_2 = child(span_1);
    var text2 = only_child(span_2, true);
    var small = sibling(span_2, 2);
    var text_1 = only_child(small, true);
    reset(span_1);
    var span_3 = sibling(span_1, 2);
    let classes;
    var text_2 = only_child(span_3, true);
    template_effect(
      ($0, $1, $2, $3) => {
        set_text(text2, sensor().name);
        set_text(text_1, $0);
        classes = set_class(span_3, 1, "kmp-value", null, classes, {
          mark: $1,
          missing: $2,
        });
        set_attribute2(span_3, "data-series", series());
        set_text(text_2, $3);
      },
      [
        () => place(sensor()),
        () => selected() && reading(sensor()) !== null,
        () => reading(sensor()) === null,
        () => value(sensor()),
      ],
    );
    append($$anchor2, fragment_1);
  };
  const SEARCH_FROM = 7;
  let sensors = state(null);
  let loadError = state(null);
  let outdoor = state(null);
  let indoor = state(proxy([]));
  let search = proxy({ outdoor: "", indoor: "" });
  let editingOutdoor = state(false);
  let saving = state(false);
  let saveError = state(null);
  const ready = user_derived(
    () => get(outdoor) !== null && get(indoor).length > 0,
  );
  const outdoorOpen = user_derived(
    () => get(outdoor) === null || get(editingOutdoor),
  );
  const indoorOpen = user_derived(
    () => get(outdoor) !== null && !get(editingOutdoor),
  );
  const preview = user_derived(() =>
    vote(
      get(indoor).map((entityId) => {
        const sensor = find(entityId);
        return {
          entity_id: entityId,
          name: sensor?.name ?? null,
          value: sensor ? reading(sensor) : null,
        };
      }),
    ),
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
  function find(entityId) {
    return get(sensors)?.find((sensor) => sensor.entity_id === entityId);
  }
  function chooseOutdoor(entityId) {
    set(outdoor, entityId, true);
    set(
      indoor,
      get(indoor).filter((item) => item !== entityId),
      true,
    );
    set(editingOutdoor, false);
    set(saveError, null);
  }
  function toggleIndoor(entityId, checked) {
    set(
      indoor,
      checked
        ? [...get(indoor).filter((item) => item !== entityId), entityId]
        : get(indoor).filter((item) => item !== entityId),
      true,
    );
    set(saveError, null);
  }
  function phase(role) {
    if (role === "outdoor") {
      return get(outdoor) === null ? "current" : "done";
    }
    if (get(indoor).length > 0) {
      return "done";
    }
    return get(outdoor) === null ? "pending" : "current";
  }
  function value(sensor) {
    const number3 = reading(sensor);
    return number3 === null
      ? sensor.state
      : `${formatNumber(number3, $$props.locale)}\xA0${sensor.unit ?? "\xB0C"}`;
  }
  function place(sensor) {
    return sensor.area
      ? `${sensor.area}, ${sensor.entity_id}`
      : sensor.entity_id;
  }
  async function save2(event2) {
    event2.preventDefault();
    if (!get(outdoor) || get(indoor).length === 0) {
      return;
    }
    set(saving, true);
    set(saveError, null);
    try {
      const result2 = await $$props.session.saveSensors(
        get(outdoor),
        get(indoor),
      );
      if (!result2.saved) {
        const key2 = `setup_error_${result2.error}`;
        set(
          saveError,
          isMessageKey(key2) ? $$props.t(key2) : result2.error,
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
  var section = root_162();
  var h2 = child(section);
  var text_3 = only_child(h2, true);
  var node_2 = sibling(h2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var p = root_411();
      var text_4 = only_child(p, true);
      template_effect(
        ($0) => set_text(text_4, $0),
        [() => $$props.t("setup_load_failed", { error: get(loadError) })],
      );
      append($$anchor2, p);
    };
    var consequent_3 = ($$anchor2) => {
      var div = root_511();
      var node_3 = child(div);
      Loader(node_3, {});
      reset(div);
      append($$anchor2, div);
    };
    var consequent_4 = ($$anchor2) => {
      var p_1 = root_69();
      var text_5 = only_child(p_1, true);
      template_effect(
        ($0) => set_text(text_5, $0),
        [() => $$props.t("setup_no_sensors")],
      );
      append($$anchor2, p_1);
    };
    var alternate_1 = ($$anchor2) => {
      var form = root_152();
      var ol = child(form);
      var li = child(ol);
      var node_4 = child(li);
      marker(node_4, () => get(outdoor) !== null);
      var fieldset = sibling(node_4, 2);
      var legend = child(fieldset);
      var text_6 = only_child(legend, true);
      var node_5 = sibling(legend, 2);
      {
        var consequent_6 = ($$anchor3) => {
          const sensor = user_derived(() => find(get(outdoor)));
          var fragment_2 = comment();
          var node_6 = first_child(fragment_2);
          {
            var consequent_5 = ($$anchor4) => {
              var div_1 = root_76();
              var node_7 = child(div_1);
              optionText(
                node_7,
                () => get(sensor),
                () => true,
                () => "measured",
              );
              var node_8 = sibling(node_7, 2);
              Button(node_8, {
                variant: "ghost",
                type: "button",
                onclick: () => set(editingOutdoor, true),
                children: ($$anchor5, $$slotProps) => {
                  next();
                  var text_7 = text();
                  template_effect(
                    ($0) => set_text(text_7, $0),
                    [() => $$props.t("setup_change")],
                  );
                  append($$anchor5, text_7);
                },
                $$slots: { default: true },
              });
              reset(div_1);
              append($$anchor4, div_1);
            };
            if_block(node_6, ($$render) => {
              if (get(sensor)) $$render(consequent_5);
            });
          }
          append($$anchor3, fragment_2);
        };
        var alternate = ($$anchor3) => {
          var fragment_4 = root_104();
          var p_2 = first_child(fragment_4);
          var text_8 = only_child(p_2, true);
          var node_9 = sibling(p_2, 2);
          searchBox(node_9, () => "outdoor");
          var div_2 = sibling(node_9, 2);
          each(
            div_2,
            21,
            () => candidates(get(sensors), "outdoor", search.outdoor, null),
            (sensor) => sensor.entity_id,
            ($$anchor4, sensor) => {
              const selected = user_derived(
                () => get(outdoor) === get(sensor).entity_id,
              );
              var label = root_86();
              var input_1 = child(label);
              remove_input_defaults(input_1);
              var node_10 = sibling(input_1, 2);
              optionText(
                node_10,
                () => get(sensor),
                () => get(selected),
                () => "measured",
              );
              reset(label);
              template_effect(() => {
                set_value(input_1, get(sensor).entity_id);
                set_checked(input_1, get(selected));
              });
              delegated("change", input_1, () =>
                chooseOutdoor(get(sensor).entity_id),
              );
              append($$anchor4, label);
            },
            ($$anchor4) => {
              var p_3 = root_95();
              var text_9 = only_child(p_3, true);
              template_effect(
                ($0) => set_text(text_9, $0),
                [() => $$props.t("setup_no_match")],
              );
              append($$anchor4, p_3);
            },
          );
          reset(div_2);
          template_effect(
            ($0) => set_text(text_8, $0),
            [() => $$props.t("setup_outdoor_help")],
          );
          append($$anchor3, fragment_4);
        };
        if_block(node_5, ($$render) => {
          if (!get(outdoorOpen)) $$render(consequent_6);
          else $$render(alternate, -1);
        });
      }
      reset(fieldset);
      reset(li);
      var li_1 = sibling(li, 2);
      var node_11 = child(li_1);
      marker(node_11, () => get(indoor).length > 0);
      var fieldset_1 = sibling(node_11, 2);
      var legend_1 = child(fieldset_1);
      var text_10 = only_child(legend_1, true);
      var node_12 = sibling(legend_1, 2);
      {
        var consequent_8 = ($$anchor3) => {
          var fragment_5 = root_124();
          var p_4 = first_child(fragment_5);
          var text_11 = only_child(p_4, true);
          var node_13 = sibling(p_4, 2);
          searchBox(node_13, () => "indoor");
          var div_3 = sibling(node_13, 2);
          each(
            div_3,
            21,
            () =>
              candidates(get(sensors), "indoor", search.indoor, get(outdoor)),
            (sensor) => sensor.entity_id,
            ($$anchor4, sensor) => {
              const selected = user_derived(() =>
                get(indoor).includes(get(sensor).entity_id),
              );
              var label_1 = root_1110();
              var input_2 = child(label_1);
              remove_input_defaults(input_2);
              var node_14 = sibling(input_2, 2);
              optionText(
                node_14,
                () => get(sensor),
                () => get(selected),
                () => "indoor",
              );
              reset(label_1);
              template_effect(() => {
                set_value(input_2, get(sensor).entity_id);
                set_checked(input_2, get(selected));
              });
              delegated("change", input_2, (event2) =>
                toggleIndoor(
                  get(sensor).entity_id,
                  event2.currentTarget.checked,
                ),
              );
              append($$anchor4, label_1);
            },
            ($$anchor4) => {
              var p_5 = root_95();
              var text_12 = only_child(p_5, true);
              template_effect(
                ($0) => set_text(text_12, $0),
                [() => $$props.t("setup_no_match")],
              );
              append($$anchor4, p_5);
            },
          );
          reset(div_3);
          var node_15 = sibling(div_3, 2);
          {
            var consequent_7 = ($$anchor4) => {
              IndoorVote($$anchor4, {
                get readings() {
                  return get(preview).readings;
                },
                get middle() {
                  return get(preview).middle;
                },
                get t() {
                  return $$props.t;
                },
                get locale() {
                  return $$props.locale;
                },
              });
            };
            if_block(node_15, ($$render) => {
              if (get(indoor).length > 1 && get(preview).middle !== null)
                $$render(consequent_7);
            });
          }
          template_effect(
            ($0) => set_text(text_11, $0),
            [() => $$props.t("setup_indoor_help")],
          );
          append($$anchor3, fragment_5);
        };
        var consequent_9 = ($$anchor3) => {
          var p_6 = root_133();
          var text_13 = only_child(p_6, true);
          template_effect(
            ($0) => set_text(text_13, $0),
            [
              () =>
                get(indoor)
                  .map((entityId) => find(entityId)?.name ?? entityId)
                  .join(", "),
            ],
          );
          append($$anchor3, p_6);
        };
        if_block(node_12, ($$render) => {
          if (get(indoorOpen)) $$render(consequent_8);
          else if (get(indoor).length > 0) $$render(consequent_9, 1);
        });
      }
      reset(fieldset_1);
      reset(li_1);
      reset(ol);
      var div_4 = sibling(ol, 2);
      var node_16 = child(div_4);
      {
        let $0 = user_derived(() => !get(ready) || get(saving));
        Button(node_16, {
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
      var node_17 = sibling(node_16, 2);
      {
        var consequent_10 = ($$anchor3) => {
          var p_7 = root_142();
          var text_15 = only_child(p_7, true);
          template_effect(() => set_text(text_15, get(saveError)));
          append($$anchor3, p_7);
        };
        if_block(node_17, ($$render) => {
          if (get(saveError)) $$render(consequent_10);
        });
      }
      reset(div_4);
      reset(form);
      template_effect(
        ($0, $1, $2, $3) => {
          set_attribute2(li, "data-phase", $0);
          set_text(text_6, $1);
          set_attribute2(li_1, "data-phase", $2);
          set_text(text_10, $3);
        },
        [
          () => phase("outdoor"),
          () => $$props.t("setup_outdoor_question"),
          () => phase("indoor"),
          () => $$props.t("setup_indoor_question"),
        ],
      );
      event("submit", form, save2);
      append($$anchor2, form);
    };
    if_block(node_2, ($$render) => {
      if (get(loadError)) $$render(consequent_2);
      else if (get(sensors) === null) $$render(consequent_3, 1);
      else if (get(sensors).length === 0) $$render(consequent_4, 2);
      else $$render(alternate_1, -1);
    });
  }
  reset(section);
  template_effect(
    ($0) => set_text(text_3, $0),
    [() => $$props.t("setup_title")],
  );
  append($$anchor, section);
  pop();
}
delegate(["change"]);

// custom_components/kompromiss/frontend/src/App.svelte
var root16 = from_html(`<div class="kmp-state"><p> </p> <!></div>`);
var root_125 = from_html(`<div class="kmp-state"><p> </p></div>`);
var root_219 = from_html(`<div class="kmp-state"><!> <p> </p></div>`);
var root_314 = from_html(`<option> </option>`);
var root_412 = from_html(`<label class="kmp-entry"> <select></select></label>`);
var root_512 = from_html(
  `<div class="kmp-bar"><nav><button type="button"> </button> <button type="button"> </button></nav> <!></div> <!>`,
  1,
);
var root_610 = from_html(
  `<div class="kmp-root"><div class="kmp-app"><header class="kmp-toolbar"><button type="button" class="kmp-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"></path></svg></button> <h1> </h1></header> <main><!></main></div></div>`,
);
function App($$anchor, $$props) {
  push($$props, true);
  const hassValue = user_derived(() => fromStore($$props.hass));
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
  function reload() {
    globalThis.location.reload();
  }
  user_effect(() => {
    const served = get(sessionState).outdated;
    if (get(sessionState).status !== "outdated" || !served) {
      return;
    }
    const key2 = `kompromiss-reloaded-${served}`;
    let tried = true;
    try {
      tried = globalThis.sessionStorage.getItem(key2) !== null;
      globalThis.sessionStorage.setItem(key2, "1");
    } catch {}
    if (!tried) {
      reload();
    }
  });
  function back() {
    if (globalThis.history.length > 1) {
      globalThis.history.back();
      return;
    }
    globalThis.history.replaceState(
      null,
      "",
      "/config/integrations/integration/kompromiss",
    );
    globalThis.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: true } }),
    );
  }
  function selectEntry(event2) {
    void $$props.session.select(event2.currentTarget.value);
  }
  var div = root_610();
  var div_1 = child(div);
  var header = child(div_1);
  var button = child(header);
  var h1 = sibling(button, 2);
  var text2 = only_child(h1, true);
  reset(header);
  var main = sibling(header, 2);
  var node = child(main);
  {
    var consequent = ($$anchor2) => {
      var div_2 = root16();
      var p = child(div_2);
      var text_1 = only_child(p, true);
      var node_1 = sibling(p, 2);
      Button(node_1, {
        variant: "primary",
        type: "button",
        onclick: reload,
        children: ($$anchor3, $$slotProps) => {
          next();
          var text_2 = text();
          template_effect(
            ($0) => set_text(text_2, $0),
            [() => get(t)("panel_reload")],
          );
          append($$anchor3, text_2);
        },
        $$slots: { default: true },
      });
      reset(div_2);
      template_effect(
        ($0) => set_text(text_1, $0),
        [() => get(t)("panel_updated")],
      );
      append($$anchor2, div_2);
    };
    var consequent_1 = ($$anchor2) => {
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
    var consequent_2 = ($$anchor2) => {
      var div_3 = root_125();
      var p_1 = child(div_3);
      var text_3 = only_child(p_1, true);
      reset(div_3);
      template_effect(
        ($0) => set_text(text_3, $0),
        [() => get(t)("no_entries")],
      );
      append($$anchor2, div_3);
    };
    var consequent_3 = ($$anchor2) => {
      var div_4 = root_219();
      var node_2 = child(div_4);
      Loader(node_2, {});
      var p_2 = sibling(node_2, 2);
      var text_4 = only_child(p_2, true);
      reset(div_4);
      template_effect(($0) => set_text(text_4, $0), [() => get(t)("loading")]);
      append($$anchor2, div_4);
    };
    var consequent_4 = ($$anchor2) => {
      var fragment_2 = comment();
      var node_3 = first_child(fragment_2);
      key(
        node_3,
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
      append($$anchor2, fragment_2);
    };
    var alternate_1 = ($$anchor2) => {
      var fragment_4 = root_512();
      var div_5 = first_child(fragment_4);
      var nav = child(div_5);
      var button_1 = child(nav);
      var text_5 = only_child(button_1, true);
      var button_2 = sibling(button_1, 2);
      var text_6 = only_child(button_2, true);
      reset(nav);
      var node_4 = sibling(nav, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var label = root_412();
          var text_7 = child(label);
          var select = sibling(text_7);
          each(
            select,
            21,
            () => get(sessionState).entries,
            (entry) => entry.entry_id,
            ($$anchor4, entry) => {
              var option2 = root_314();
              var text_8 = only_child(option2, true);
              var option_value = {};
              template_effect(() => {
                set_text(text_8, get(entry).title);
                if (option_value !== (option_value = get(entry).entry_id)) {
                  option2.value = (option2.__value = option_value) ?? "";
                }
              });
              append($$anchor4, option2);
            },
          );
          reset(select);
          var select_value;
          init_select(select);
          reset(label);
          template_effect(
            ($0) => {
              set_text(text_7, `${$0 ?? ""} `);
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
        if_block(node_4, ($$render) => {
          if (get(sessionState).entries.length > 1) $$render(consequent_5);
        });
      }
      reset(div_5);
      var node_5 = sibling(div_5, 2);
      {
        var consequent_6 = ($$anchor3) => {
          ForecastView($$anchor3, {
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
            get hass() {
              return get(current);
            },
            get t() {
              return get(t);
            },
            get locale() {
              return get(language);
            },
          });
        };
        if_block(node_5, ($$render) => {
          if (get(view) === "forecast") $$render(consequent_6);
          else $$render(alternate, -1);
        });
      }
      template_effect(
        ($0, $1, $2) => {
          set_attribute2(nav, "aria-label", $0);
          set_attribute2(
            button_1,
            "aria-current",
            get(view) === "forecast" ? "page" : void 0,
          );
          set_text(text_5, $1);
          set_attribute2(
            button_2,
            "aria-current",
            get(view) === "settings" ? "page" : void 0,
          );
          set_text(text_6, $2);
        },
        [
          () => get(t)("title"),
          () => get(t)("view_forecast"),
          () => get(t)("view_settings"),
        ],
      );
      delegated("click", button_1, () => set(view, "forecast"));
      delegated("click", button_2, () => set(view, "settings"));
      append($$anchor2, fragment_4);
    };
    if_block(node, ($$render) => {
      if (get(sessionState).status === "outdated") $$render(consequent);
      else if (get(sessionState).status === "error") $$render(consequent_1, 1);
      else if (get(sessionState).status === "empty") $$render(consequent_2, 2);
      else if (!get(snapshot2)) $$render(consequent_3, 3);
      else if (
        !get(snapshot2).sensors.outdoor ||
        get(snapshot2).sensors.indoor.length === 0
      )
        $$render(consequent_4, 4);
      else $$render(alternate_1, -1);
    });
  }
  reset(main);
  reset(div_1);
  reset(div);
  template_effect(
    ($0, $1, $2) => {
      set_attribute2(div, "data-mode", get(dark) ? "dark" : "light");
      set_attribute2(button, "aria-label", $0);
      set_attribute2(button, "title", $1);
      set_text(text2, $2);
    },
    [() => get(t)("back"), () => get(t)("back"), () => get(t)("title")],
  );
  delegated("click", button, back);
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
      --tw-blur: initial;
      --tw-brightness: initial;
      --tw-contrast: initial;
      --tw-grayscale: initial;
      --tw-hue-rotate: initial;
      --tw-invert: initial;
      --tw-opacity: initial;
      --tw-saturate: initial;
      --tw-sepia: initial;
      --tw-drop-shadow: initial;
      --tw-drop-shadow-color: initial;
      --tw-drop-shadow-alpha: 100%;
      --tw-drop-shadow-size: initial;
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
  .visible {
    visibility: visible;
  }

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

  .static {
    position: static;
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

  .rounded {
    border-radius: .25rem;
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

  .filter {
    filter: var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, );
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
  --kmp-cheap: var(--kmp-price);
  --kmp-dear: #9c8a00;
  --kmp-supply: #d93f87;
  --kmp-ink-muted: var(--secondary-text-color, #666);
  --kmp-outdoor: var(--kmp-ink-muted);
  --kmp-measured: var(--primary-text-color, #212121);
  --kmp-setpoint: var(--kmp-measured);
  --kmp-past: var(--primary-text-color, #212121);
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-root {
    --kmp-past: color-mix(in srgb,
    var(--primary-text-color, #212121) 4%,
    transparent);
  }
}

.kmp-root {
  --kmp-sent: var(--primary-text-color, #212121);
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
  --kmp-dear: #b39a10;
  --kmp-supply: #e8609f;
}

@media (forced-colors: active) {
  .kmp-root {
    --kmp-more: CanvasText;
    --kmp-less: Highlight;
    --kmp-indoor: CanvasText;
    --kmp-heat: CanvasText;
    --kmp-price: CanvasText;
    --kmp-cheap: CanvasText;
    --kmp-dear: Highlight;
    --kmp-supply: CanvasText;
    --kmp-measured: CanvasText;
    --kmp-past: transparent;
    --kmp-sent: CanvasText;
    --kmp-outdoor: GrayText;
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

.kmp-back {
  width: 48px;
  height: 48px;
  color: inherit;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 12px;
  display: inline-flex;
}

.kmp-back:hover {
  background: currentColor;
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-back:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
}

.kmp-back:focus-visible {
  outline-offset: -2px;
  outline: 2px solid;
}

.kmp-back svg {
  fill: currentColor;
  width: 24px;
  height: 24px;
}

:host-context([dir="rtl"]) .kmp-back svg {
  transform: scaleX(-1);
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

nav, .kmp-segmented {
  background: var(--color-kumo-recessed);
  box-shadow: inset 0 0 0 1px var(--color-kumo-hairline);
  border-radius: .625rem;
  gap: 2px;
  padding: 3px;
  display: inline-flex;
}

nav button, nav button:not([data-kumo-part]), .kmp-segmented button, .kmp-segmented button:not([data-kumo-part]) {
  min-height: 2rem;
  box-shadow: none;
  color: var(--text-color-kumo-subtle);
  background: none;
  border-radius: .5rem;
  padding: 0 .875rem;
}

nav button:not(:disabled):hover, .kmp-segmented button:not(:disabled):hover {
  color: var(--text-color-kumo-default);
  background: none;
}

nav button[aria-current="page"], nav button[aria-current="page"]:not(:disabled):hover, .kmp-segmented button[aria-pressed="true"], .kmp-segmented button[aria-pressed="true"]:not(:disabled):hover {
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

.kmp-value[data-series="outdoor"] {
  text-decoration-line: underline;
  -webkit-text-decoration-color: var(--kmp-outdoor);
  -webkit-text-decoration-color: var(--kmp-outdoor);
  text-decoration-color: var(--kmp-outdoor);
  text-underline-offset: .22em;
  -webkit-text-decoration-skip-ink: none;
  text-decoration-skip-ink: none;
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

.kmp-solved .kmp-next {
  font-variant-numeric: tabular-nums;
  text-align: right;
  display: block;
}

.kmp-facts dd.muted {
  color: var(--text-color-kumo-subtle);
  font-weight: 400;
}

.kmp-check {
  border-left: 3px solid var(--color-kumo-warning);
  max-width: 48rem;
  color: var(--text-color-kumo-default);
  margin: -.5rem 0 1.25rem;
  padding: .5rem .75rem;
  font-size: .875rem;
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

.kmp-checklist ol {
  margin: 1.5rem 0 0;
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

.kmp-vote {
  max-width: 44rem;
  margin: 2rem 0;
}

.kmp-vote h3 {
  color: var(--text-color-kumo-strong);
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 500;
}

.kmp-vote-intro {
  max-width: 38rem;
  color: var(--text-color-kumo-subtle);
  margin: .25rem 0 1rem;
  font-size: .875rem;
}

.kmp-vote-alert {
  border-left: 3px solid var(--color-kumo-danger);
  background: var(--color-kumo-danger-tint);
  max-width: 38rem;
  color: var(--text-color-kumo-danger);
  margin: 0 0 1rem;
  padding: .5rem .75rem;
  font-size: .875rem;
}

.kmp-vote-plot {
  --kmp-vote-name: 10rem;
  --kmp-vote-value: 9rem;
  --kmp-vote-gap: 1rem;
  --kmp-vote-axis: 2rem;
  position: relative;
}

.kmp-vote-guide {
  top: 0;
  right: calc(var(--kmp-vote-value) + var(--kmp-vote-gap));
  bottom: var(--kmp-vote-axis);
  left: calc(var(--kmp-vote-name) + var(--kmp-vote-gap));
  position: absolute;
}

.kmp-vote-cold {
  width: var(--at);
  border-right: 2px solid var(--color-kumo-danger);
  background: linear-gradient(to right, color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 28%, transparent), color-mix(in srgb, light-dark(var(--color-red-500, oklch(63.7% .237 25.331)), var(--color-red-600, oklch(57.7% .245 27.325))) 8%, transparent));
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-vote-cold {
    background: linear-gradient(to right, color-mix(in srgb, var(--color-kumo-danger) 28%, transparent), color-mix(in srgb, var(--color-kumo-danger) 8%, transparent));
  }
}

.kmp-vote-cold {
  translate: 1px;
}

.kmp-vote-maximum {
  top: 0;
  bottom: 0;
  left: var(--at);
  border-left: 2px dotted var(--kmp-ink-muted);
  margin-left: -1px;
  position: absolute;
}

.kmp-vote-limits {
  height: 1.5rem;
  margin: 0 calc(var(--kmp-vote-value) + var(--kmp-vote-gap)) 0 calc(var(--kmp-vote-name) + var(--kmp-vote-gap));
  white-space: nowrap;
  font-size: .75rem;
  line-height: 1.5rem;
  position: relative;
}

.kmp-vote-limits span {
  position: absolute;
  top: 0;
}

.kmp-vote-limits [data-side="right"] {
  left: var(--at);
  padding-left: .375rem;
}

.kmp-vote-limits [data-limit="minimum"], .kmp-vote-limits [data-side="left"] {
  right: calc(100% - var(--at));
  padding-right: .375rem;
}

.kmp-vote-limits [data-limit="maximum"] {
  color: var(--text-color-kumo-subtle);
}

.kmp-vote-limits [data-limit="minimum"] {
  color: var(--text-color-kumo-danger);
  font-weight: 500;
}

.kmp-vote-guide:after {
  top: 0;
  bottom: -.375rem;
  left: var(--middle);
  background: var(--kmp-indoor);
  content: "";
  border-radius: 1px;
  width: 2px;
  margin-left: -1px;
  position: absolute;
}

.kmp-vote ul {
  margin: 0;
  padding: 0;
  list-style: none;
  position: relative;
}

.kmp-vote li {
  grid-template-columns: var(--kmp-vote-name) minmax(0, 1fr) var(--kmp-vote-value);
  align-items: center;
  column-gap: var(--kmp-vote-gap);
  min-height: 2.75rem;
  display: grid;
}

.kmp-vote-name {
  color: var(--text-color-kumo-default);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}

.kmp-vote-track {
  align-self: stretch;
  position: relative;
}

.kmp-vote-track:before {
  background: var(--kmp-grid);
  content: "";
  height: 1px;
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
}

.kmp-vote-dot {
  top: 50%;
  left: var(--at);
  box-sizing: border-box;
  background: var(--text-color-kumo-strong);
  border-radius: 50%;
  width: .875rem;
  height: .875rem;
  transition: left .4s cubic-bezier(.2, .7, .2, 1);
  position: absolute;
  translate: -50% -50%;
}

.kmp-vote li[data-middle] .kmp-vote-dot {
  background: var(--kmp-indoor);
}

.kmp-vote li[data-below] .kmp-vote-dot {
  background: var(--color-kumo-danger);
}

.kmp-vote li[data-missing] .kmp-vote-name {
  color: var(--text-color-kumo-subtle);
}

.kmp-vote-value {
  color: var(--text-color-kumo-strong);
  font-variant-numeric: tabular-nums;
  text-align: right;
  flex-direction: column;
  font-weight: 500;
  display: flex;
}

.kmp-vote-value small {
  color: var(--text-color-kumo-subtle);
  font-size: .75rem;
  font-weight: 400;
  line-height: 1.25;
}

.kmp-vote li[data-below] .kmp-vote-value, .kmp-vote li[data-below] .kmp-vote-value small {
  color: var(--text-color-kumo-danger);
}

.kmp-vote-axis {
  height: var(--kmp-vote-axis);
  margin: 0 calc(var(--kmp-vote-value) + var(--kmp-vote-gap)) 0 calc(var(--kmp-vote-name) + var(--kmp-vote-gap));
  position: relative;
}

.kmp-vote-axis .kmp-value {
  top: .5rem;
  left: var(--middle);
  color: var(--text-color-kumo-strong);
  font-size: .875rem;
  position: absolute;
  translate: -50%;
}

@media (max-width: 32rem) {
  .kmp-vote-plot {
    --kmp-vote-name: 6.5rem;
    --kmp-vote-value: 5.75rem;
    --kmp-vote-gap: .625rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kmp-vote-dot {
    transition: none;
  }
}

@media (forced-colors: active) {
  .kmp-vote-guide:after, .kmp-vote-dot, .kmp-vote li[data-middle] .kmp-vote-dot {
    background: canvastext;
  }

  .kmp-vote-cold {
    background: none;
    border-color: mark;
  }

  .kmp-vote-maximum {
    border-color: canvastext;
  }

  .kmp-vote li[data-below] .kmp-vote-dot {
    background: mark;
  }

  .kmp-vote-alert {
    border-color: mark;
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

.kmp-plot:focus-visible {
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

.kmp-key.miss {
  background: var(--kmp-indoor);
  border: 0;
  border-radius: 2px;
  height: .625rem;
}

@supports (color: color-mix(in lab, red, red)) {
  .kmp-key.miss {
    background: color-mix(in srgb, var(--kmp-indoor) 22%, transparent);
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

.kmp-indoor-label {
  color: var(--text-color-kumo-default);
}

.kmp-indoor-list {
  border: 1px solid var(--color-kumo-line);
  background: var(--color-kumo-base);
  border-radius: .5rem;
  max-width: 36rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.kmp-indoor-list li {
  border-bottom: 1px solid var(--color-kumo-hairline);
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: .75rem;
  padding: .375rem .375rem .375rem .875rem;
  display: grid;
}

.kmp-indoor-list li:last-child {
  border-bottom: 0;
}

.kmp-indoor-list .kmp-value.missing {
  color: var(--text-color-kumo-subtle);
  font-weight: 400;
}

.kmp-indoor-field ha-entity-picker, .kmp-indoor-add {
  max-width: 36rem;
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

.kmp-slider {
  max-width: 36rem;
}

.kmp-slider-head {
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  display: flex;
}

.kmp-slider-head output {
  color: var(--text-color-kumo-subtle);
  font-variant-numeric: tabular-nums;
}

.kmp-slider-ends {
  color: var(--text-color-kumo-subtle);
  justify-content: space-between;
  font-size: .8125rem;
  display: flex;
}

.kmp-slider-ends .leaning {
  color: var(--text-color-kumo-default);
  font-weight: 600;
}

.kmp-slider input[type="range"] {
  appearance: none;
  width: 100%;
  height: 1.5rem;
  box-shadow: none;
  cursor: pointer;
  background: none;
  border: 0;
  margin: 0;
  padding: 0;
}

.kmp-slider input[type="range"]:focus-visible {
  outline: 2px solid var(--color-kumo-focus);
  outline-offset: 2px;
  border-radius: .75rem;
}

.kmp-slider input[type="range"]::-webkit-slider-runnable-track {
  background: linear-gradient(to right, var(--color-kumo-brand) var(--kmp-slider-share, 0%), var(--color-kumo-recessed) var(--kmp-slider-share, 0%));
  border-radius: 999px;
  height: .375rem;
}

.kmp-slider input[type="range"]::-moz-range-track {
  background: var(--color-kumo-recessed);
  border-radius: 999px;
  height: .375rem;
}

.kmp-slider input[type="range"]::-moz-range-progress {
  background: var(--color-kumo-brand);
  border-radius: 999px;
  height: .375rem;
}

.kmp-slider input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  border: 2px solid var(--color-kumo-base);
  background: var(--color-kumo-brand);
  width: 1.25rem;
  height: 1.25rem;
  box-shadow: 0 0 0 1px var(--color-kumo-line);
  border-radius: 50%;
  margin-top: -.4375rem;
}

.kmp-slider input[type="range"]::-moz-range-thumb {
  border: 2px solid var(--color-kumo-base);
  background: var(--color-kumo-brand);
  width: 1.25rem;
  height: 1.25rem;
  box-shadow: 0 0 0 1px var(--color-kumo-line);
  border-radius: 50%;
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

.kmp-learned {
  flex-direction: column;
  grid-column: 1 / -1;
  align-items: flex-start;
  gap: .375rem;
  max-width: 38rem;
  display: flex;
}

.kmp-learned h3 {
  font-size: .8125rem;
}

.kmp-learned p {
  color: var(--text-color-kumo-subtle);
  margin: 0;
}

.kmp-learned p.error {
  color: var(--text-color-kumo-danger);
}

.kmp-learning-steps {
  width: 100%;
  margin: .5rem 0 .75rem;
  padding: 0;
  list-style: none;
}

.kmp-learning-steps li {
  grid-template-columns: 1.125rem minmax(0, 1fr);
  column-gap: .75rem;
  padding-bottom: .875rem;
  display: grid;
  position: relative;
}

.kmp-learning-steps li:last-child {
  padding-bottom: 0;
}

.kmp-learning-steps li:not(:last-child):before {
  background: var(--kmp-grid);
  content: "";
  border-radius: 1px;
  width: 2px;
  position: absolute;
  top: 1.375rem;
  bottom: .25rem;
  left: calc(.5625rem - 1px);
}

.kmp-learning-steps li[data-phase="done"]:not(:last-child):before {
  background: var(--color-kumo-success);
}

.kmp-learning-steps .kmp-marker {
  width: 1.125rem;
  height: 1.125rem;
}

.kmp-learning-steps .kmp-marker svg {
  width: .75rem;
  height: .75rem;
}

.kmp-learning-steps [data-phase="current"] .kmp-marker:after {
  width: .375rem;
  height: .375rem;
  animation: none;
}

.kmp-learning-steps .kmp-step .kmp-step-label {
  min-height: 1.125rem;
  font-size: .875rem;
}

.kmp-learning-meter {
  background: var(--kmp-grid);
  border-radius: 2px;
  block-size: 4px;
  inline-size: min(100%, 12rem);
  margin-top: .375rem;
  display: block;
  overflow: hidden;
}

.kmp-learning-meter > span {
  border-radius: inherit;
  background: var(--color-kumo-brand);
  block-size: 100%;
  display: block;
}

[data-phase="pending"] .kmp-learning-meter > span {
  background: var(--kmp-axis);
}

@media (forced-colors: active) {
  .kmp-learning-meter {
    border: 1px solid canvastext;
  }

  .kmp-learning-meter > span {
    background: canvastext;
  }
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

.kmp-history {
  flex-wrap: wrap;
  align-items: center;
  gap: .5rem 1.25rem;
  display: flex;
}

.kmp-history-choice {
  color: var(--text-color-kumo-subtle);
  align-items: center;
  gap: .5rem;
  font-size: .8125rem;
  display: flex;
}

.kmp-segmented button, .kmp-segmented button:not([data-kumo-part]) {
  white-space: nowrap;
  min-height: 1.75rem;
  padding: 0 .625rem;
  font-size: .8125rem;
}

.kmp-accuracy {
  max-width: 44rem;
  color: var(--text-color-kumo-default);
  margin: 0 0 1.25rem;
  font-size: .875rem;
  line-height: 1.45;
}

.kmp-accuracy small {
  color: var(--text-color-kumo-subtle);
  margin-top: .25rem;
  font-size: .8125rem;
  display: block;
}

.kmp-confirm {
  box-sizing: border-box;
  border: 1px solid var(--color-kumo-line);
  background: var(--color-kumo-base);
  inline-size: min(26rem, 100vw - 2rem);
  color: var(--text-color-kumo-default);
  border-radius: .75rem;
  margin: auto;
  padding: 1.5rem;
  box-shadow: 0 20px 25px -5px #00000040;
}

.kmp-confirm::backdrop {
  background: #00000080;
}

.kmp-confirm h4 {
  margin: 0 0 .5rem;
  font-size: 1.125rem;
  font-weight: 600;
}

.kmp-confirm p {
  color: var(--text-color-kumo-subtle);
  margin: 0;
  font-size: .875rem;
  line-height: 1.45;
}

.kmp-confirm-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: .5rem;
  margin-top: 1.25rem;
  display: flex;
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

@property --tw-blur {
  syntax: "*";
  inherits: false
}

@property --tw-brightness {
  syntax: "*";
  inherits: false
}

@property --tw-contrast {
  syntax: "*";
  inherits: false
}

@property --tw-grayscale {
  syntax: "*";
  inherits: false
}

@property --tw-hue-rotate {
  syntax: "*";
  inherits: false
}

@property --tw-invert {
  syntax: "*";
  inherits: false
}

@property --tw-opacity {
  syntax: "*";
  inherits: false
}

@property --tw-saturate {
  syntax: "*";
  inherits: false
}

@property --tw-sepia {
  syntax: "*";
  inherits: false
}

@property --tw-drop-shadow {
  syntax: "*";
  inherits: false
}

@property --tw-drop-shadow-color {
  syntax: "*";
  inherits: false
}

@property --tw-drop-shadow-alpha {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 100%;
}

@property --tw-drop-shadow-size {
  syntax: "*";
  inherits: false
}
`;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Fiber.js
var join = fiberJoin;
var interrupt2 = fiberInterrupt;
var runIn = fiberRunIn;

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/MutableList.js
var Empty = /* @__PURE__ */ Symbol.for("effect/MutableList/Empty");
var make8 = () => ({
  head: void 0,
  tail: void 0,
  length: 0,
});
var compactHead = (self2) => {
  const head3 = self2.head;
  if (
    head3.offset >= 1024 &&
    head3 === self2.tail &&
    head3.mutable &&
    (head3.array.length - head3.offset) * 8 <= head3.offset
  ) {
    self2.head = self2.tail = {
      array: head3.array.slice(head3.offset),
      mutable: true,
      offset: 0,
      next: void 0,
    };
  }
};
var emptyBucket = () => ({
  array: [],
  mutable: true,
  offset: 0,
  next: void 0,
});
var append2 = (self2, message) => {
  if (!self2.tail) {
    self2.head = self2.tail = emptyBucket();
  } else if (!self2.tail.mutable) {
    self2.tail.next = emptyBucket();
    self2.tail = self2.tail.next;
  }
  self2.tail.array.push(message);
  self2.length++;
};
var clear = (self2) => {
  self2.head = self2.tail = void 0;
  self2.length = 0;
};
var takeN = (self2, n) => {
  n = normalize(n);
  if (n <= 0 || !self2.head) return [];
  n = Math.min(n, self2.length);
  if (n === self2.length && self2.head?.offset === 0 && !self2.head.next) {
    const array3 = self2.head.array;
    clear(self2);
    return array3;
  }
  const array2 = new Array(n);
  let index2 = 0;
  let chunk = self2.head;
  while (chunk) {
    while (chunk.offset < chunk.array.length) {
      array2[index2++] = chunk.array[chunk.offset];
      if (chunk.mutable) chunk.array[chunk.offset] = void 0;
      chunk.offset++;
      if (index2 === n) {
        self2.head =
          chunk.offset === chunk.array.length && chunk.next
            ? chunk.next
            : chunk;
        self2.length -= n;
        if (self2.length === 0) clear(self2);
        else compactHead(self2);
        return array2;
      }
    }
    chunk = chunk.next;
  }
  clear(self2);
  return array2;
};
var takeNVoid = (self2, n) => {
  n = normalize(n);
  if (n <= 0 || !self2.head) return;
  n = Math.min(n, self2.length);
  if (n === self2.length && self2.head?.offset === 0 && !self2.head.next) {
    clear(self2);
    return;
  }
  let count = 0;
  let chunk = self2.head;
  while (chunk) {
    const size = chunk.array.length - chunk.offset;
    if (count + size > n) {
      chunk.offset += n - count;
      self2.head = chunk;
      self2.length -= n;
      compactHead(self2);
      return;
    }
    count += size;
    chunk = chunk.next;
  }
  clear(self2);
  return;
};
var take = (self2) => {
  if (!self2.head) return Empty;
  const message = self2.head.array[self2.head.offset];
  if (self2.head.mutable) self2.head.array[self2.head.offset] = void 0;
  self2.head.offset++;
  self2.length--;
  if (self2.head.offset === self2.head.array.length) {
    if (self2.head.next) {
      self2.head = self2.head.next;
    } else {
      clear(self2);
    }
  } else {
    compactHead(self2);
  }
  return message;
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Queue.js
var TypeId10 = "~effect/Queue";
var EnqueueTypeId = "~effect/Queue/Enqueue";
var DequeueTypeId = "~effect/Queue/Dequeue";
var variance = {
  _A: identity,
  _E: identity,
};
var QueueProto = {
  [TypeId10]: variance,
  [EnqueueTypeId]: variance,
  [DequeueTypeId]: variance,
  ...PipeInspectableProto,
  toJSON() {
    return {
      _id: "effect/Queue",
      state: this.state._tag,
      size: sizeUnsafe(this),
    };
  },
};
var make9 = (options) =>
  withFiber((fiber2) => {
    const self2 = Object.create(QueueProto);
    self2.dispatcher = fiber2.currentDispatcher;
    self2.capacity = options?.capacity ?? Number.POSITIVE_INFINITY;
    self2.strategy = options?.strategy ?? "suspend";
    self2.messages = make8();
    self2.scheduleRunning = false;
    self2.state = {
      _tag: "Open",
      takers: /* @__PURE__ */ new Set(),
      offers: /* @__PURE__ */ new Set(),
      awaiters: /* @__PURE__ */ new Set(),
    };
    return succeed3(self2);
  });
var bounded = (capacity) =>
  make9({
    capacity,
  });
var offer = /* @__PURE__ */ dual(2, (self2, message) =>
  // A suspending queue goes straight to the wait, whose registration makes
  // the offer: it resumes at once unless the queue is open and full.
  self2.strategy === "suspend"
    ? offerOrWait(self2, message)
    : suspend(() => (offerUnsafe(self2, message) ? exitTrue : exitFalse)),
);
var offerUnsafe = (self2, message) => {
  if (self2.state._tag !== "Open") {
    return false;
  } else if (self2.messages.length >= self2.capacity) {
    if (
      self2.capacity <= 0 &&
      self2.state.takers.size >
        (self2.strategy === "sliding" ? 0 : self2.messages.length)
    ) {
      append2(self2.messages, message);
      if (self2.strategy === "sliding") {
        takeNVoid(
          self2.messages,
          self2.messages.length - self2.state.takers.size,
        );
      }
      releaseTakers(self2);
      return true;
    } else if (self2.strategy === "sliding") {
      if (self2.capacity > 0) {
        take(self2.messages);
        append2(self2.messages, message);
      }
      return true;
    }
    return false;
  }
  append2(self2.messages, message);
  scheduleReleaseTaker(self2);
  return true;
};
var failCause4 = /* @__PURE__ */ dual(2, (self2, cause) =>
  sync(() => failCauseUnsafe(self2, cause)),
);
var failCauseUnsafe = (self2, cause) => {
  if (self2.state._tag !== "Open") {
    return false;
  }
  const exit3 = exitFailCause(cause);
  const fail7 = exitZipRight(exit3, exitFailDone);
  if (self2.state.offers.size === 0 && self2.messages.length === 0) {
    finalize(self2, fail7);
    return true;
  }
  self2.state = {
    ...self2.state,
    _tag: "Closing",
    exit: fail7,
  };
  scheduleReleaseTaker(self2);
  return true;
};
var shutdown = (self2) => sync(() => shutdownUnsafe(self2));
var shutdownUnsafe = (self2) => {
  if (self2.state._tag === "Done") {
    return false;
  }
  clear(self2.messages);
  const offers = self2.state.offers;
  finalize(
    self2,
    self2.state._tag === "Open" ? exitInterrupt2 : self2.state.exit,
  );
  for (const entry of offers) {
    resumeUnoffered(entry);
  }
  return true;
};
var takeAll2 = (self2) => takeBetween(self2, 1, Number.POSITIVE_INFINITY);
var takeBetween = /* @__PURE__ */ dual(3, (self2, min4, max3) => {
  min4 = normalize(min4);
  max3 = normalize(max3);
  return suspendTake(
    () =>
      takeBetweenUnsafe(self2, min4, max3) ??
      andThen(
        awaitTake(self2, () => canTake(self2, min4)),
        takeBetween(self2, min4, max3),
      ),
  );
});
var take2 = /* @__PURE__ */ makePrimitive({
  // Holds the queue itself, so a take allocates no closure. Like
  // `suspendTake`, it delivers an available message in the same fiber step.
  op: "QueueTake",
  [evaluate](fiber2) {
    const self2 = this[args];
    const exit3 = takeUnsafe(self2);
    return exit3 !== void 0
      ? exit3[evaluate](fiber2)
      : andThen(
          awaitTake(self2, () => canTake(self2, 1)),
          take2(self2),
        );
  },
});
var takeUnsafe = (self2) => {
  if (self2.state._tag === "Done") {
    return self2.state.exit;
  }
  if (self2.messages.length > 0) {
    const message = take(self2.messages);
    releaseCapacity(self2);
    return exitSucceed(message);
  } else if (self2.capacity <= 0 && self2.state.offers.size > 0) {
    const message = takeOfferUnsafe(self2.state.offers);
    releaseCapacity(self2);
    return exitSucceed(message);
  }
  return void 0;
};
var sizeUnsafe = (self2) =>
  self2.state._tag === "Done" ? 0 : self2.messages.length;
var exitFalse = /* @__PURE__ */ exitSucceed(false);
var exitTrue = /* @__PURE__ */ exitSucceed(true);
var exitFailDone = /* @__PURE__ */ exitFail(/* @__PURE__ */ Done());
var exitInterrupt2 = /* @__PURE__ */ exitInterrupt();
var releaseTakers = (self2) => {
  if (self2.state._tag === "Done" || self2.state.takers.size === 0) {
    return;
  }
  for (const taker of self2.state.takers) {
    if (!taker.ready()) continue;
    self2.state.takers.delete(taker);
    taker.resume(exitVoid);
    if (self2.messages.length === 0) {
      break;
    }
  }
};
var scheduleReleaseTaker = (self2) => {
  if (
    self2.scheduleRunning ||
    self2.state._tag === "Done" ||
    self2.state.takers.size === 0
  ) {
    return;
  }
  self2.scheduleRunning = true;
  self2.dispatcher.scheduleTask(() => {
    self2.scheduleRunning = false;
    releaseTakers(self2);
  }, 0);
};
var takeBetweenUnsafe = (self2, min4, max3) => {
  if (self2.state._tag === "Done") {
    return self2.state.exit;
  } else if (max3 <= 0 || min4 <= 0) {
    return exitSucceed([]);
  } else if (!canTake(self2, min4)) {
    return void 0;
  }
  const messages =
    self2.messages.length > 0
      ? takeN(self2.messages, max3)
      : [takeOfferUnsafe(self2.state.offers)];
  releaseCapacity(self2);
  return exitSucceed(messages);
};
var suspendTake = /* @__PURE__ */ makePrimitive({
  op: "QueueTake",
  [evaluate](fiber2) {
    const effect2 = this[args]();
    return isExit(effect2) ? effect2[evaluate](fiber2) : effect2;
  },
});
var canTake = (self2, min4) =>
  self2.messages.length >=
    (self2.state._tag === "Closing"
      ? 1
      : Math.min(min4, self2.capacity || 1)) ||
  (self2.capacity <= 0 &&
    self2.state._tag !== "Done" &&
    self2.state.offers.size > 0);
var awaitTake = (self2, ready) =>
  callbackNoSignal((resume) => {
    if (self2.state._tag === "Done") return resume(self2.state.exit);
    if (ready()) return resume(exitVoid);
    const taker = {
      ready,
      resume,
    };
    self2.state.takers.add(taker);
    return sync(() => {
      if (self2.state._tag !== "Done") self2.state.takers.delete(taker);
    });
  }, self2);
var offerOrWait = (self2, message) =>
  callbackNoSignal(
    (resume) =>
      offerUnsafe(self2, message)
        ? resume(exitTrue)
        : waitToOffer(self2, {
            _tag: "Single",
            message,
            resume,
          }),
    self2,
  );
var waitToOffer = (self2, entry) => {
  if (self2.state._tag !== "Open") return resumeUnoffered(entry);
  const offers = self2.state.offers;
  offers.add(entry);
  return sync(() => {
    if (self2.state._tag === "Done") return;
    offers.delete(entry);
    if (
      self2.state._tag === "Closing" &&
      offers.size === 0 &&
      self2.messages.length === 0
    ) {
      finalize(self2, self2.state.exit);
    }
  });
};
var resumeUnoffered = (entry) =>
  entry._tag === "Single"
    ? entry.resume(exitFalse)
    : entry.resume(exitSucceed(entry.remaining.slice(entry.offset)));
var takeOfferUnsafe = (offers) => {
  const entry = offers.values().next().value;
  if (entry._tag === "Single") {
    offers.delete(entry);
    entry.resume(exitTrue);
    return entry.message;
  }
  const message = entry.remaining[entry.offset++];
  if (entry.offset === entry.remaining.length) {
    offers.delete(entry);
    entry.resume(exitSucceed([]));
  }
  return message;
};
var releaseCapacity = (self2) => {
  if (self2.state._tag === "Done") {
    return isDoneCause(self2.state.exit.cause);
  } else if (self2.state.offers.size === 0) {
    if (self2.state._tag === "Closing" && self2.messages.length === 0) {
      finalize(self2, self2.state.exit, true);
      return isDoneCause(self2.state.exit.cause);
    }
    return false;
  }
  for (const entry of self2.state.offers) {
    let n = self2.capacity - self2.messages.length;
    if (n <= 0) break;
    else if (entry._tag === "Single") {
      append2(self2.messages, entry.message);
      self2.state.offers.delete(entry);
      entry.resume(exitTrue);
    } else {
      for (; entry.offset < entry.remaining.length; entry.offset++) {
        if (n === 0) return false;
        append2(self2.messages, entry.remaining[entry.offset]);
        n--;
      }
      self2.state.offers.delete(entry);
      entry.resume(exitSucceed([]));
    }
    const state2 = self2.state;
    if (state2._tag === "Done") {
      return isDoneCause(state2.exit.cause);
    }
  }
  return false;
};
var finalize = (self2, exit3, deferNotify = false) => {
  if (self2.state._tag === "Done") {
    return;
  }
  const openState = self2.state;
  self2.state = {
    _tag: "Done",
    exit: exit3,
  };
  if (openState.takers.size === 0 && openState.awaiters.size === 0) return;
  const notify = () => {
    for (const taker of openState.takers) {
      taker.resume(exit3);
    }
    openState.takers.clear();
    for (const awaiter of openState.awaiters) {
      awaiter(exit3);
    }
    openState.awaiters.clear();
  };
  if (deferNotify) self2.dispatcher.scheduleTask(notify, 0);
  else notify();
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Semaphore.js
var makeUnsafe3 = (permits) => new SemaphoreImpl(permits);
var firstAvailableWaiter = (self2) => {
  if (self2.free < self2.waiterPermitsLowerBound) return void 0;
  for (const waiter of self2.waiters) {
    if (waiter.permits <= self2.free) return waiter;
  }
};
var takePermits = (
  self2,
  n,
  onAcquire,
  restore = identity,
  spanName,
  options,
) =>
  withFiber((fiber2) => {
    if (self2.free >= n && firstAvailableWaiter(self2) === void 0) {
      self2.taken += n;
      return onAcquire(fiber2);
    }
    const span =
      spanName === void 0 ? void 0 : makeSpanUnsafe(fiber2, spanName, options);
    const waiter = {
      permits: n,
      resume: void 0,
    };
    const remove = (exit3) => {
      if (self2.waiters.delete(waiter)) {
        if (self2.waiters.size === 0) self2.waiterPermitsLowerBound = Infinity;
        self2.releaseUnsafe(fiber2, 0);
        if (span) {
          endSpanUnsafe(
            span,
            exit3,
            fiber2.getRef(ClockRef),
            fiber2.getRef(TracerTimingEnabled),
          );
        }
      }
      return void 0;
    };
    self2.waiters.add(waiter);
    if (n < self2.waiterPermitsLowerBound) self2.waiterPermitsLowerBound = n;
    onExitUnsafe(fiber2, remove);
    const wait2 = restore(
      callbackNoSignal((resume) => {
        if (firstAvailableWaiter(self2) === waiter) {
          resume(void_);
        } else {
          waiter.resume = resume;
        }
      }, self2),
    );
    const claim = withFiber(() => {
      if (firstAvailableWaiter(self2) !== waiter) return loop2;
      self2.taken += n;
      const acquired = onAcquire(fiber2);
      remove(exitVoid);
      return acquired;
    });
    const loop2 = flatMap(wait2, () => claim);
    return loop2;
  });
var TypeId11 = "~effect/Semaphore";
var withPermitsImpl = (self2, n, spanName, options) => (effect2) =>
  uninterruptibleMask((restore) =>
    takePermits(
      self2,
      n,
      (fiber2) => {
        onExitUnsafe(fiber2, () => {
          self2.releaseUnsafe(fiber2, n);
          return void 0;
        });
        return restore(effect2);
      },
      restore,
      spanName,
      options,
    ),
  );
var SemaphoreImpl = class {
  [TypeId11] = TypeId11;
  waiters = /* @__PURE__ */ new Set();
  // A lower bound on the permits of queued requests. Removals leave it stale
  // until the queue empties, which only costs extra scanning.
  waiterPermitsLowerBound = Infinity;
  taken = 0;
  permits;
  constructor(permits) {
    this.permits = permits;
  }
  get free() {
    return this.permits - this.taken;
  }
  take(n) {
    return takePermits(this, n, () => succeed3(n));
  }
  takeScoped(n) {
    return uninterruptibleMask((restore) =>
      flatMap(scope, (scope3) =>
        takePermits(
          this,
          n,
          () => scopeAddFinalizer(scope3, this.release(n)),
          restore,
        ),
      ),
    );
  }
  takeIfAvailable(n) {
    return suspend(() => {
      if (this.free < n) return succeed3(false);
      this.taken += n;
      return succeed3(true);
    });
  }
  releaseUnsafe(fiber2, n) {
    this.taken -= n;
    if (this.waiters.size > 0) {
      fiber2.currentDispatcher.scheduleTask(() => {
        let remaining = this.free;
        const woken = [];
        for (const waiter of this.waiters) {
          if (remaining < this.waiterPermitsLowerBound) break;
          if (waiter.permits > remaining) continue;
          remaining -= waiter.permits;
          woken.push(waiter);
        }
        for (const waiter of woken) {
          if (!this.waiters.has(waiter)) continue;
          const resume = waiter.resume;
          waiter.resume = void 0;
          resume?.(void_);
        }
      }, 0);
    }
    return this.free;
  }
  resize(permits) {
    return withFiber((fiber2) => {
      this.permits = permits;
      if (this.free < 0) return void_;
      this.releaseUnsafe(fiber2, 0);
      return void_;
    });
  }
  release(n) {
    return withFiber((fiber2) => succeed3(this.releaseUnsafe(fiber2, n)));
  }
  get releaseAll() {
    return withFiber((fiber2) =>
      succeed3(this.releaseUnsafe(fiber2, this.taken)),
    );
  }
  withPermits(n) {
    return withPermitsImpl(this, n);
  }
  withPermit = /* @__PURE__ */ this.withPermits(1);
  withPermitsIfAvailable(n) {
    return (self2) =>
      uninterruptibleMask((restore) => {
        if (this.free < n) return succeedNone;
        this.taken += n;
        return onExitPrimitive(
          restore(asSome(self2)),
          () => {
            this.releaseUnsafe(getCurrentFiber(), n);
            return void 0;
          },
          true,
        );
      });
  }
};

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Channel.js
var TypeId12 = "~effect/Channel";
var isChannel = (u) => hasProperty2(u, TypeId12);
var ChannelProto = {
  [TypeId12]: {
    _Env: identity,
    _InErr: identity,
    _InElem: identity,
    _OutErr: identity,
    _OutElem: identity,
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var fromTransform = (transform3) => {
  const self2 = Object.create(ChannelProto);
  self2.transform = (upstream, scope3) =>
    catchCause2(transform3(upstream, scope3), (cause) =>
      succeed5(failCause3(cause)),
    );
  return self2;
};
var transformPull = (self2, f) =>
  fromTransform((upstream, scope3) =>
    flatMap2(toTransform(self2)(upstream, scope3), (pull) => f(pull, scope3)),
  );
var fromTransformBracket = (f) =>
  fromTransform(
    fnUntraced2(function* (upstream, scope3) {
      const closableScope = forkUnsafe2(scope3);
      const onCause = (cause) => close(closableScope, doneExitFromCause(cause));
      const pull = yield* onError2(f(upstream, scope3, closableScope), onCause);
      return onError2(pull, onCause);
    }),
  );
var toTransform = (channel) => channel.transform;
var asyncQueue = (scope3, f, options) =>
  make9({
    capacity: options?.bufferSize,
    strategy: options?.strategy,
  }).pipe(
    tap2((queue) => addFinalizer(scope3, shutdown(queue))),
    tap2((queue) =>
      provide(f(queue), scope3).pipe(
        catchCause2((cause) => failCause4(queue, cause)),
        forkIn2(scope3, {
          startImmediately: true,
        }),
      ),
    ),
  );
var callbackArray = (f, options) =>
  fromTransform((_, scope3) => map4(asyncQueue(scope3, f, options), takeAll2));
var map7 = /* @__PURE__ */ dual(2, (self2, f) =>
  transformPull(self2, (pull) =>
    sync2(() => {
      let i = 0;
      return map4(pull, (o) => f(o, i++));
    }),
  ),
);
var concurrencyIsSequential = (concurrency) =>
  concurrency === void 0 || (concurrency !== "unbounded" && concurrency <= 1);
var mapEffect = /* @__PURE__ */ dual(
  (args2) => isChannel(args2[0]),
  (self2, f, options) =>
    concurrencyIsSequential(options?.concurrency)
      ? mapEffectSequential(self2, f)
      : mapEffectConcurrent(self2, f, options),
);
var mapEffectSequential = (self2, f) =>
  fromTransform((upstream, scope3) => {
    let i = 0;
    return map4(
      toTransform(self2)(upstream, scope3),
      flatMap2((o) => f(o, i++)),
    );
  });
var mapEffectConcurrent = (self2, f, options) =>
  fromTransformBracket(
    fnUntraced2(function* (upstream, scope3, forkedScope) {
      let i = 0;
      const pull = yield* toTransform(self2)(upstream, scope3);
      const concurrencyN =
        options.concurrency === "unbounded"
          ? Number.MAX_SAFE_INTEGER
          : Math.min(options.concurrency, Number.MAX_SAFE_INTEGER);
      const queue = yield* bounded(0);
      yield* addFinalizer(forkedScope, shutdown(queue));
      const runFork3 = runForkWith2(yield* context2());
      const trackFiber = runIn(forkedScope);
      if (options.unordered) {
        const semaphore = makeUnsafe3(concurrencyN);
        const release = constant(semaphore.release(1));
        const handle = matchCauseEffect2({
          onFailure: (cause) => flatMap2(failCause4(queue, cause), release),
          onSuccess: (value) => flatMap2(offer(queue, value), release),
        });
        yield* semaphore.take(1).pipe(
          flatMap2(() => pull),
          flatMap2((value) => {
            const index2 = i++;
            trackFiber(runFork3(handle(suspend2(() => f(value, index2)))));
            return void_3;
          }),
          forever3({
            disableYield: true,
          }),
          catchCause2((cause) =>
            semaphore.withPermits(concurrencyN - 1)(failCause4(queue, cause)),
          ),
          forkIn2(forkedScope),
        );
      } else {
        const effects = yield* bounded(concurrencyN - 2);
        yield* addFinalizer(forkedScope, shutdown(effects));
        yield* take2(effects).pipe(
          flatten4,
          flatMap2((value) => offer(queue, value)),
          forever3({
            disableYield: true,
          }),
          catchCause2((cause) => failCause4(queue, cause)),
          forkIn2(forkedScope),
        );
        let errorCause;
        const onExit4 = (exit3) => {
          if (exit3._tag === "Success") return;
          errorCause = exit3.cause;
          failCauseUnsafe(queue, exit3.cause);
        };
        yield* pull.pipe(
          flatMap2((value) => {
            if (errorCause) return failCause3(errorCause);
            const index2 = i++;
            const fiber2 = runFork3(suspend2(() => f(value, index2)));
            trackFiber(fiber2);
            fiber2.addObserver(onExit4);
            return offer(effects, join(fiber2));
          }),
          forever3({
            disableYield: true,
          }),
          catchCause2((cause) =>
            offer(effects, failCause2(cause)).pipe(
              andThen2(failCause4(effects, cause)),
            ),
          ),
          forkIn2(forkedScope),
        );
      }
      return take2(queue);
    }),
  );
var flattenArray = (self2) =>
  transformPull(self2, (pull) => {
    let array2;
    let index2 = 0;
    const pump = suspend2(function loop2() {
      if (array2 === void 0) {
        return flatMap2(pull, (array_) => {
          switch (array_.length) {
            case 0:
              return loop2();
            case 1:
              return succeed5(array_[0]);
            default: {
              array2 = array_;
              return succeed5(array_[index2++]);
            }
          }
        });
      }
      const next2 = array2[index2++];
      if (index2 >= array2.length) {
        array2 = void 0;
        index2 = 0;
      }
      return succeed5(next2);
    });
    return succeed5(pump);
  });
var runWith = (self2, f, onHalt) =>
  suspend2(() => {
    const scope3 = makeUnsafe2();
    const makePull = toTransform(self2)(done2(), scope3);
    return catchDone(flatMap2(makePull, f), onHalt ? onHalt : succeed5).pipe(
      onExit2((exit3) => close(scope3, exit3)),
    );
  });
var runForEach = /* @__PURE__ */ dual(2, (self2, f) =>
  runWith(self2, (pull) =>
    forever3(flatMap2(pull, f), {
      disableYield: true,
    }),
  ),
);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/internal/stream.js
var TypeId13 = "~effect/Stream";
var streamVariance = {
  _R: identity,
  _E: identity,
  _A: identity,
};
var Stream = function (channel) {
  this.channel = channel;
};
Stream.prototype = {
  [TypeId13]: streamVariance,
  pipe() {
    return pipeArguments(this, arguments);
  },
};
var fromChannel = (channel) => new Stream(channel);

// node_modules/.pnpm/effect@4.2.0/node_modules/effect/dist/Stream.js
var TypeId14 = "~effect/Stream";
var isStream = (u) => hasProperty2(u, TypeId14);
var fromChannel2 = fromChannel;
var callback2 = (f, options) => fromChannel2(callbackArray(f, options));
var mapEffect2 = /* @__PURE__ */ dual(
  (args2) => isStream(args2[0]),
  (self2, f, options) =>
    self2.channel.pipe(
      flattenArray,
      mapEffect(f, options),
      map7(of),
      fromChannel2,
    ),
);
var runForEach2 = /* @__PURE__ */ dual(2, (self2, f) =>
  runForEach(self2.channel, (arr) => {
    let i = 0;
    return whileLoop2({
      while: () => i < arr.length,
      body: () => f(arr[i++]),
      step: constVoid,
    });
  }),
);

// custom_components/kompromiss/frontend/src/lib/types.ts
var SettingKind = Literals([
  "number",
  "integer",
  "boolean",
  "text",
  // A sensor entity ID, or an empty string for none.
  "sensor",
  // Several sensor entity IDs. Only the panel's indoor sensors field uses it.
  "sensors",
  // Where prices come from: "nordpool:<area>", "tibber" or a price sensor's
  // entity ID, or an empty string until the user chooses.
  "price_source",
  // A number or input_number entity ID for the device that feeds the heat
  // pump, or an empty string for none.
  "output",
  // A weather entity with an hourly forecast, or an empty string for none.
  "weather",
  // A number shown as a slider between its minimum and maximum.
  "slider",
]);
var SettingGroup = Literals([
  // The outdoor and indoor sensors; the panel adds these fields itself.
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
  // null when the provider does not say.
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
  // Forecast outdoor temperature. Absent unless a weather forecast is set up.
  outdoor: optional2(NullableNumber),
  // The radiators' or the floor slab's temperature, as the filter estimates
  // it. Absent from older versions.
  emitter: optional2(NullableNumber),
  // Supply water the plan expects: the learned supply curve for the
  // temperature sent, or the emitter's temperature while the heat pump idles.
  supply: optional2(NullableNumber),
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
  // Smoothed reading, what the heat pump aims for (its reported setpoint, or
  // the heat curve for the temperature sent) and what the heat curve gives
  // for the real outdoor temperature.
  measured: NullableNumber,
  expected: NullableNumber,
  expected_real: NullableNumber,
  // The heat pump's reported heating setpoint sensor and its latest reading.
  setpoint_entity_id: optional2(NullableString),
  setpoint: optional2(NullableNumber),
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
  // The heat pump's reading, and what it should be.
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
  // How far the room settles per degree of supply water, 0 to 1.
  supply_gain: Number5,
  // The two time constants with the supply held, in hours.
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
});
var LearningProgress = Struct({
  // Hours with indoor and outdoor readings; a fit needs history_needed.
  history_hours: Number5,
  history_needed: Number5,
  // Spread of what the heat pump was told over two days, in K.
  swing: NullableNumber,
  swing_needed: Number5,
  // Six-hour forecasts checked against what was measured, and their mean
  // absolute error in K, which earns full trust at error_needed.
  forecasts: Number5,
  forecasts_needed: Number5,
  error: NullableNumber,
  error_needed: Number5,
  // When the house is fitted next; null before the timers start.
  next_fit_at: NullableNumber,
});
var Learning = Struct({
  // Whether the plan uses rates fitted to this house, or still the prior.
  fitted: Boolean3,
  model: HouseDescription,
  supply_curve: Struct({
    slope: Number5,
    intercept: Number5,
    // What it was fitted to.
    source: Literals(["measured", "setpoint", "settings"]),
  }),
  // 0 to 1, earned by how close the plans' forecasts come.
  trust: Number5,
  // How far the plan may move from the real outdoor temperature, in °C;
  // null when unlimited.
  authority: NullableNumber,
  // Whether the plan adds a slow square wave so the fit has data.
  probing: Boolean3,
  filter: Struct({
    emitter: NullableNumber,
    // K/h the room warms from what the model does not explain.
    disturbance: Number5,
  }),
  fit: NullOr(Fit),
  // The plans' own forecasts over the last week.
  accuracy: NullOr(ArraySchema(Accuracy)),
  progress: LearningProgress,
});
var IndoorSensor = Struct({
  entity_id: String5,
  // Null when Home Assistant has no such entity.
  name: NullableString,
  value: NullableNumber,
  // Stayed below the lowest allowed long enough that the plan holds back no
  // heat. Older backends leave it out.
  too_cold: optional2(Boolean3),
});
var Snapshot = Struct({
  // Hash of the panel bundle Home Assistant serves.
  panel_version: optional2(NullableString),
  entry_id: String5,
  title: String5,
  // False while paused with the Enabled switch. Older backends leave it out.
  enabled: optional2(Boolean3),
  solved_at: NullableNumber,
  // When the next plan is due if no sensor changes first.
  next_plan_at: NullableNumber,
  computation_ms: NullableNumber,
  // Null and empty until the sensors are chosen in the panel. The plan follows
  // the median of the indoor sensors.
  sensors: Struct({
    outdoor: NullableString,
    indoor: ArraySchema(String5),
  }),
  // Each indoor sensor's reading at the last plan.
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
  // How much cheaper the plan is than one for comfort alone, as a share;
  // null without prices.
  savings: optional2(NullableNumber),
  readiness: ArraySchema(ReadinessStep),
  prices: ArraySchema(PricePoint),
  price: Struct({
    enabled: Boolean3,
    // The chosen source; null until the user chooses one, or when it is gone.
    source: NullOr(PriceSource),
    // Every source there is to choose from.
    sources: ArraySchema(PriceSource),
    // Whether the last plan followed the prices: false when they were
    // missing, null before the first plan.
    followed: NullOr(Boolean3),
  }),
  // The weather entity whose hourly forecast the plan follows.
  weather: Struct({
    entity_id: NullableString,
    // When the forecast the plan uses was fetched; null without one.
    updated_at: NullableNumber,
    // Why the last fetch failed; the plan then holds the outdoor reading.
    error: NullableString,
  }),
  // What was last set on the device that feeds the heat pump.
  output: Struct({
    entity_id: NullableString,
    value: NullableNumber,
    // "fallback" is the real outdoor temperature, sent when there is no plan.
    source: NullOr(Literals(["plan", "fallback"])),
    // "unavailable", or why Home Assistant refused the value.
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
  // The temperature the heat pump was told: the plan's, or the real outdoor
  // temperature without a plan or while paused.
  told: NullableNumber,
  // The heat the model expects for that, in percent of what holds the target
  // at the outdoor temperature then. There is no heat meter.
  heat: NullableNumber,
  // Null unless prices steered the plan.
  price: NullableNumber,
  paused: Boolean3,
  // The measured supply water temperature, averaged over time. Null without
  // a supply sensor.
  supply: optional2(NullableNumber),
  // The heat pump's reported heating setpoint, averaged over time. Null
  // without a setpoint sensor.
  setpoint: optional2(NullableNumber),
  // What the supply curve gives for `told`, only from kompromiss/history.
  supply_expected: optional2(NullableNumber),
  // Keyed by lead in hours, as a string.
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
var SaveSensorsResult = Union2([
  Struct({ saved: Literal2(true) }),
  Struct({
    saved: Literal2(false),
    field: Literals(["outdoor", "indoor"]),
    error: String5,
  }),
]);

// custom_components/kompromiss/frontend/src/lib/session.ts
var HomeAssistantError = class extends TaggedError2("HomeAssistantError") {};
var InvalidReply = class extends TaggedError2("InvalidReply") {};
var NotConnected = class extends TaggedError2("NotConnected") {};
var OutdatedPanel = class extends TaggedError2("OutdatedPanel") {};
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
  return match2(decodeRejection(cause), {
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
function decodeReply(schema, command) {
  return flow(
    decodeUnknownEffect2(schema),
    mapError2(
      (error) =>
        new InvalidReply({
          command,
          message: `Unexpected reply to ${command}: ${error.message}`,
        }),
    ),
  );
}
function request(connection, message, schema) {
  return tryPromise2({
    try: () => connection.sendMessagePromise(message),
    catch: rejected,
  }).pipe(flatMap2(decodeReply(schema, message.type)));
}
var decodeServed = decodeUnknownOption2(Struct({ panel_version: String5 }));
function checkVersion(reply, version) {
  return match2(decodeServed(reply), {
    onNone: () => void_3,
    onSome: ({ panel_version: served }) =>
      version === null || served === version
        ? void_3
        : fail5(
            new OutdatedPanel({
              message: "Kompromiss was updated",
              version: served,
            }),
          ),
  });
}
function snapshots(connection, entryId, version) {
  const message = { type: "kompromiss/subscribe", entry_id: entryId };
  const decodeSnapshot = decodeReply(Snapshot, message.type);
  return callback2(
    (queue) =>
      acquireRelease2(
        tryPromise2({
          try: () =>
            connection.subscribeMessage(
              (reply) => {
                offerUnsafe(queue, reply);
              },
              message,
              // The session subscribes again itself once the socket is back.
              { resubscribe: false },
            ),
          catch: rejected,
        }),
        // The socket may already be closed, leaving nothing to release.
        (unsubscribe) => ignore2(tryPromise2(unsubscribe)),
      ),
    { bufferSize: 1, strategy: "sliding" },
  ).pipe(
    mapEffect2((reply) =>
      checkVersion(reply, version).pipe(andThen2(decodeSnapshot(reply))),
    ),
  );
}
function update2(state2, change) {
  return sync2(() => state2.update(change));
}
function follow(state2, connection, entryId, version) {
  return snapshots(connection, entryId, version).pipe(
    runForEach2((snapshot2) =>
      update2(state2, (current) => ({
        ...current,
        snapshot: snapshot2,
        status: "ready",
        error: null,
      })),
    ),
  );
}
function load2(state2, connection, version) {
  return gen2(function* () {
    const entries = yield* request(
      connection,
      { type: "kompromiss/entries" },
      ArraySchema(EntrySummary),
    );
    const previous = get2(state2).selected;
    const selected = entries.some((entry) => entry.entry_id === previous)
      ? previous
      : (entries[0]?.entry_id ?? null);
    yield* update2(state2, (current) => ({
      ...current,
      entries,
      selected,
      status: selected ? current.status : "empty",
      error: null,
    }));
    if (selected) {
      yield* follow(state2, connection, selected, version);
    }
  });
}
var QUIET_FAILURES = 5;
var backoff = min3([exponential("1 second"), spaced("30 seconds")]);
var PanelSession = class {
  // The hash in this bundle's URL; null when it is not known, as in tests.
  constructor(version = null) {
    this.version = version;
  }
  version;
  state = writable({
    status: "loading",
    entries: [],
    selected: null,
    snapshot: null,
    error: null,
    outdated: null,
  });
  connection = null;
  fiber = null;
  // Home Assistant keeps the same connection object across a restart and
  // fires "ready" once the socket is open again. The old subscription died
  // with the socket, so load everything again.
  reconnected = () => {
    if (this.connection) {
      this.run(load2(this.state, this.connection, this.version));
    }
  };
  connect(connection) {
    if (connection === this.connection) {
      return;
    }
    this.connection?.removeEventListener("ready", this.reconnected);
    this.connection = connection;
    connection.addEventListener("ready", this.reconnected);
    this.run(load2(this.state, connection, this.version));
  }
  select(entryId) {
    const connection = this.connection;
    this.state.update((current) => ({
      ...current,
      selected: entryId,
      snapshot: null,
      status: "loading",
    }));
    if (connection) {
      this.run(follow(this.state, connection, entryId, this.version));
    }
  }
  save(changes) {
    const connection = this.connection;
    const entryId = get2(this.state).selected;
    const state2 = this.state;
    return runPromise2(
      gen2(function* () {
        if (!connection || !entryId) {
          return yield* new NotConnected({ message: "Not connected" });
        }
        const result2 = yield* request(
          connection,
          {
            type: "kompromiss/save_settings",
            entry_id: entryId,
            settings: changes,
          },
          SaveResult,
        );
        if (result2.saved) {
          yield* update2(state2, (current) =>
            current.snapshot
              ? {
                  ...current,
                  snapshot: { ...current.snapshot, settings: result2.settings },
                }
              : current,
          );
        }
        return result2;
      }),
    );
  }
  temperatureSensors() {
    const connection = this.connection;
    return runPromise2(
      gen2(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/temperature_sensors" },
              ArraySchema(TemperatureSensor),
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }
  // What was measured, told the heat pump and forecast over the last hours.
  history(entryId, hours) {
    const connection = this.connection;
    return runPromise2(
      gen2(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/history", entry_id: entryId, hours },
              History,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }
  // What Home Assistant recorded for these entities since `start`, every
  // change, without attributes.
  recorded(entityIds, start) {
    const connection = this.connection;
    return runPromise2(
      gen2(function* () {
        return connection
          ? yield* request(
              connection,
              {
                type: "history/history_during_period",
                start_time: start.toISOString(),
                entity_ids: entityIds,
                minimal_response: true,
                no_attributes: true,
                significant_changes_only: false,
              },
              RecordedStates,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }
  // On success the subscription sends a snapshot with the new sensors.
  saveSensors(outdoor, indoor) {
    const connection = this.connection;
    const entryId = get2(this.state).selected;
    return runPromise2(
      gen2(function* () {
        if (!connection || !entryId) {
          return yield* new NotConnected({ message: "Not connected" });
        }
        return yield* request(
          connection,
          {
            type: "kompromiss/save_sensors",
            entry_id: entryId,
            outdoor,
            indoor,
          },
          SaveSensorsResult,
        );
      }),
    );
  }
  // Forget what was learned about the house. The subscription then sends a
  // snapshot planned from the prior.
  clearLearned() {
    const connection = this.connection;
    const entryId = get2(this.state).selected;
    return runPromise2(
      gen2(function* () {
        return connection && entryId
          ? yield* request(
              connection,
              { type: "kompromiss/clear_learned", entry_id: entryId },
              Null2,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }
  async dispose() {
    const fiber2 = this.fiber;
    this.connection?.removeEventListener("ready", this.reconnected);
    this.connection = null;
    this.fiber = null;
    if (fiber2) {
      await runPromise2(interrupt2(fiber2));
    }
  }
  // Replace the running program. The previous one is interrupted first, so its
  // subscription is released even when it was still being opened.
  //
  // Transient failures are retried. The panel keeps what it showed and only
  // reports the failure once it has lasted a while.
  run(program) {
    const previous = this.fiber;
    const state2 = this.state;
    let failures = 0;
    const report = (error) => {
      failures += 1;
      const quiet = isTransient(error) && failures < QUIET_FAILURES;
      if (quiet) {
        return void_3;
      }
      return update2(state2, (current) => ({
        ...current,
        status: isTagged(error, "OutdatedPanel") ? "outdated" : "error",
        error: error.message,
        outdated: isTagged(error, "OutdatedPanel")
          ? error.version
          : current.outdated,
      }));
    };
    this.fiber = runFork2(
      (previous ? interrupt2(previous) : void_3).pipe(
        andThen2(
          program.pipe(
            tapError2(report),
            retry2({ schedule: backoff, while: isTransient }),
          ),
        ),
        ignore2,
      ),
    );
  }
};
function isTransient(error) {
  return isTagged(error, "HomeAssistantError") && error.transient;
}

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
function bundleVersion() {
  return /\/kompromiss_static\/([\da-f]+)\//.exec(import.meta.url)?.[1] ?? null;
}
var KompromissPanel = class extends HTMLElement {
  hassStore = writable(null);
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
  connectedCallback() {
    if (this.component) {
      return;
    }
    registerStyleProperties();
    const style = document.createElement("style");
    style.textContent = app_default;
    this.shadowRoot.append(style);
    this.session = new PanelSession(bundleVersion());
    this.component = mount(App, {
      target: this.shadowRoot,
      props: {
        hass: this.hassStore,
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
