const DIRECTIVE =
  /^\s*(?:eslint[\s-]|global\s|globals\s|@ts-|svelte-ignore\s|prettier-ignore|oxlint-|SAFETY:|#__PURE__|@__PURE__)/;

function report(context, node, text) {
  if (DIRECTIVE.test(text)) {
    return;
  }

  context.report({
    loc: node.loc,
    message:
      "Comments are not allowed. Record a non-obvious reason in docs/adr, and a shortcut as an issue.",
  });
}

export default {
  rules: {
    "no-comments": {
      meta: {
        type: "suggestion",
        docs: { description: "Disallow comments other than tool directives." },
        schema: [],
      },
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              report(context, comment, comment.value);
            }
          },
          SvelteHTMLComment(node) {
            report(context, node, node.value);
          },
        };
      },
    },
  },
};
