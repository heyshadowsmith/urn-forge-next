import type { ESLint, Rule } from 'eslint';
import { lintComments } from '../../products/urn-forge/src/lint/lint.ts';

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
        for (const { line, column, start, end } of lintComments(context.filename, sourceCode.text)) {
          context.report({
            loc: { start: { line, column: column - 1 }, end: sourceCode.getLocFromIndex(end) },
            messageId: 'noComment',
            fix(fixer) {
              const before = sourceCode.text[start - 1];
              const after = sourceCode.text[end];
              const joinsTokens =
                sourceCode.text.startsWith('/*', start) &&
                before !== undefined &&
                after !== undefined &&
                !/\s/.test(before) &&
                !/\s/.test(after);
              return fixer.replaceTextRange([start, end], joinsTokens ? ' ' : '');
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
