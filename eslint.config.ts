import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import * as yamlParser from 'yaml-eslint-parser';
import noComments from './tools/eslint-plugin-no-comments/index.ts';

const PURE_GLOBALS = [...Object.keys(globals.builtin), 'structuredClone', 'TextDecoder', 'TextEncoder', 'URL', 'URLSearchParams'];
const IN_THE_CORE = 'The core takes values and gives values. Move this to products/urn-smith/src/shell/.';
const PURE_IMPORTS = '^(?!\\.\\.?/|node:(?:path|url)$|(?:typescript|valibot|yaml)$)';
const EFFECT_GLOBALS = [...Object.keys(globals.node).filter((name) => !PURE_GLOBALS.includes(name)), 'globalThis', 'eval', 'Function'];
const EFFECT_MEMBERS = [['Math', 'random'], ['Date', 'now'], ['ts', 'sys'], ['ts', 'createCompilerHost']];
const EFFECT_SYNTAX = ['ImportExpression', 'MetaProperty', "NewExpression[callee.name='Date'][arguments.length=0]", "CallExpression[callee.name='Date']"];

export default defineConfig(
  globalIgnores([
    '**/node_modules/**',
    '**/.vitepress/cache/**',
    '**/.vitepress/dist/**',
    '**/dist/**',
  ]),
  {
    files: ['**/*.{js,mjs,cjs,ts,mts}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
    plugins: { local: noComments },
    rules: { 'local/no-comments': 'error' },
  },
  {
    files: ['**/*.{yml,yaml}'],
    languageOptions: { parser: yamlParser },
    plugins: { local: noComments },
    rules: { 'local/no-comments': 'error' },
  },
  {
    files: ['products/urn-smith/src/**/*.ts'],
    ignores: ['products/urn-smith/src/shell/**', '**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [PURE_IMPORTS, '/shell/'].map((regex) => ({ regex, message: IN_THE_CORE })),
          paths: [{ name: 'node:path', importNames: ['default', 'resolve', 'relative'], message: IN_THE_CORE }],
        },
      ],
      'no-restricted-globals': ['error', ...EFFECT_GLOBALS.map((name) => ({ name, message: IN_THE_CORE }))],
      'no-restricted-properties': ['error', ...EFFECT_MEMBERS.map(([object, property]) => ({ object, property, message: IN_THE_CORE }))],
      'no-restricted-syntax': ['error', ...EFFECT_SYNTAX.map((selector) => ({ selector, message: IN_THE_CORE }))],
    },
  },
  {
    files: ['**/*.generated.*', '**/*_generated.*'],
    rules: { 'local/no-comments': 'off', '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
);
