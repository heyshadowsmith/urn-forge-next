import { RuleConfigSeverity, type UserConfig } from '@commitlint/types';
import riskScan from './tools/risk-scan/commitlint-plugin.ts';
import whyLedger from './tools/why-ledger/commitlint-plugin.ts';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  plugins: [riskScan, whyLedger],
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
