import type { ESLint, Rule } from 'eslint';

const rule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    schema: [],
    messages: {
      noComment: 'Comments are not allowed. Remove this comment.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === 'Shebang') continue;

          const range = comment.range;
          const loc = comment.loc;
          if (!range || !loc) continue;

          context.report({
            loc,
            messageId: 'noComment',
            fix(fixer) {
              const before = sourceCode.text[range[0] - 1];
              const after = sourceCode.text[range[1]];
              const joinsTokens =
                comment.type === 'Block' &&
                before !== undefined &&
                after !== undefined &&
                !/\s/.test(before) &&
                !/\s/.test(after);
              return fixer.replaceTextRange(range, joinsTokens ? ' ' : '');
            },
          });
        }
      },
    };
  },
};

const plugin: ESLint.Plugin = {
  meta: { name: 'eslint-plugin-no-comments' },
  rules: { 'no-comments': rule },
};

export default plugin;
