import { RuleConfigSeverity, type UserConfig } from '@commitlint/types';
import config from '../../commitlint.config.ts';

const off = [RuleConfigSeverity.Disabled] as const;

const titleConfig: UserConfig = {
  ...config,
  rules: {
    ...config.rules,
    'body-required': off,
    'trailer-known': off,
    'trailer-effect-required': off,
    'trailer-effect-type-compat': off,
    'trailer-flag-format': off,
    'trailer-reversible-enum': off,
    'trailer-docs-enum': off,
    'trailer-decision-format': off,
    'trailer-decision-exists': off,
    'why-from-human': off,
  },
};

export default titleConfig;
