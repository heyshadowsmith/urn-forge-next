import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import * as yamlParser from 'yaml-eslint-parser';
import noComments from './tools/eslint-plugin-no-comments/index.ts';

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
    files: ['**/*.generated.*', '**/*_generated.*'],
    rules: { 'local/no-comments': 'off', '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
);
