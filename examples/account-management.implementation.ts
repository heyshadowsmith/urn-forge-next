import { type AccountManagementImplementation, PasswordStrengthSchema } from "./account-management.generated.ts";
import { Decimal, parseOrFail } from "./runtime.ts";

const LOGIN_LIMIT = Decimal.of("5");

const CLASSES = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/];

export const implementation: AccountManagementImplementation = {
  activeUnderLimitCheck: ({ value: { "account-status": status, "failed-login-attempts": attempts } }) => status !== "active" || attempts.compare(LOGIN_LIMIT) < 0,
  activeVerifiedCheck: ({ value: { "account-status": status, "email-verified": verified } }) => status !== "active" || verified,
  cannotVerifyEmail: ({ "account-status": status, email }) => status !== "pending-verification" || email === undefined,
  cannotSuspendAccount: ({ "account-status": status }) => status !== "active",
  cannotRestoreAccount: ({ "account-status": status }) => status !== "suspended",
  cannotDeactivateAccount: ({ "account-status": status }) => status === "deactivated",
  evaluatePasswordStrength: (password) => {
    const codePoints = [...password].length;
    const classes = CLASSES.filter((pattern) => pattern.test(password)).length;
    const score = Math.min(100, 4 * codePoints + 10 * classes);
    return parseOrFail(PasswordStrengthSchema, Decimal.of(String(score)), "urn:acme:account-management:operation:evaluate-password-strength");
  },
};
