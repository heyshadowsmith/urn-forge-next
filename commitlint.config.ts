import { RuleConfigSeverity, type UserConfig } from '@commitlint/types';
import prisk from './tools/prisk/commitlint-plugin.ts';
import why from './tools/why/commitlint-plugin.ts';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  plugins: [prisk, why],
  rules: {
    'header-max-length': [RuleConfigSeverity.Error, 'always', 72],
    'scope-empty': [RuleConfigSeverity.Error, 'always'],
    'type-enum': [
      RuleConfigSeverity.Error,
      'always',
      ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'instruction', 'perf', 'refactor', 'revert', 'style', 'test'],
    ],
    'body-required': [RuleConfigSeverity.Error, 'always'],
    'trailer-known': [RuleConfigSeverity.Error, 'always'],
    'trailer-effect-required': [RuleConfigSeverity.Error, 'always'],
    'trailer-effect-type-compat': [RuleConfigSeverity.Error, 'always'],
    'trailer-flag-format': [RuleConfigSeverity.Error, 'always'],
    'trailer-reversible-enum': [RuleConfigSeverity.Error, 'always'],
    'trailer-docs-enum': [RuleConfigSeverity.Error, 'always'],
    'trailer-decision-format': [RuleConfigSeverity.Error, 'always'],
    'trailer-decision-exists': [RuleConfigSeverity.Error, 'always'],
    'why-from-human': [RuleConfigSeverity.Error, 'always'],
  },
};

export default config;
