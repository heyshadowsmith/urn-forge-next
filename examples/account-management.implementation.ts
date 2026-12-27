import type { AccountManagementImplementation } from "./account-management.generated.ts";
import { Decimal } from "./runtime.ts";

const LOGIN_LIMIT = Decimal.of("5");

const ZERO = Decimal.of("0");

const ONE = Decimal.of("1");

const CLASSES = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/];

export const implementation: AccountManagementImplementation = {
  activeUnderLimitCheck: ({ value: { "account-status": status, "failed-login-attempts": attempts } }) => status !== "active" || attempts.compare(LOGIN_LIMIT) < 0,
  activeVerifiedCheck: ({ value: { "account-status": status, "email-verified": verified } }) => status !== "active" || verified,
  verifyEmail: { done: (account) => ({ ...account, "account-status": "active", "email-verified": true, "failed-login-attempts": ZERO }) },
  cannotVerifyEmail: ({ "account-status": status, email }) => status !== "pending-verification" || email === undefined,
  recordFailedLogin: {
    done: (account) => {
      const attempts = account["failed-login-attempts"].add(ONE);
      return { ...account, "account-status": attempts.compare(LOGIN_LIMIT) < 0 ? "active" : "suspended", "failed-login-attempts": attempts };
    },
  },
  cannotRecordFailedLogin: ({ "account-status": status }) => status !== "active",
  suspendAccount: { done: (account) => ({ ...account, "account-status": "suspended" }) },
  cannotSuspendAccount: ({ "account-status": status }) => status !== "active",
  restoreAccount: { done: (account) => ({ ...account, "account-status": "active", "failed-login-attempts": ZERO }) },
  cannotRestoreAccount: ({ "account-status": status, "email-verified": verified }) => status !== "suspended" || !verified,
  deactivateAccount: { done: (account) => ({ ...account, "account-status": "deactivated" }) },
  cannotDeactivateAccount: ({ "account-status": status }) => status === "deactivated",
  evaluatePasswordStrength: (password) => {
    const codePoints = [...password].length;
    const classes = CLASSES.filter((pattern) => pattern.test(password)).length;
    const score = Math.min(100, 4 * codePoints + 10 * classes);
    return Decimal.of(String(score));
  },
};
