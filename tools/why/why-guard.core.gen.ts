import type { WhyGuardCommand } from "./why-guard.gen.ts";

/**
 * Returns the reason of the first rule that the command breaks, in this order, or an empty string. The rules ban the name of the ledger file, --no-verify, a git commit with -n, core.hooksPath, HUSKY=0 and CLAUDECODE.
 *
 * @domainIntent Blocks every known way to skip the hooks or to write the ledger by hand.
 * @see urn:domain:urnforge:why-guard:derivation:tampering-reason
 */
export type TamperingReason = (command: WhyGuardCommand) => string;

/**
 * Returns true when a line of the command runs git push.
 *
 * @domainIntent Finds each command that sends commits.
 * @see urn:domain:urnforge:why-guard:derivation:is-push-of
 */
export type IsPushOf = (command: WhyGuardCommand) => boolean;

/**
 * Returns true when the command runs git push and holds --delete or a -d flag.
 *
 * @domainIntent Finds the pushes that send no commits.
 * @see urn:domain:urnforge:why-guard:derivation:deletes-branch-of
 */
export type DeletesBranchOf = (command: WhyGuardCommand) => boolean;

/**
 * Returns the destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty string when there is none.
 *
 * @domainIntent Finds the branch whose commits the guard checks.
 * @see urn:domain:urnforge:why-guard:derivation:pushed-branch-of
 */
export type PushedBranchOf = (command: WhyGuardCommand) => string;

/**
 * Returns true when the command holds a title field or a --title flag.
 *
 * @domainIntent Finds a pull request whose title the guard can check.
 * @see urn:domain:urnforge:why-guard:derivation:has-title-of
 */
export type HasTitleOf = (command: WhyGuardCommand) => boolean;

/**
 * Returns the value of the first title field or --title flag, without its quotes and with each escaped double quote unescaped, or an empty string when there is none.
 *
 * @domainIntent Gives the guard the exact title that GitHub receives.
 * @see urn:domain:urnforge:why-guard:derivation:title-of
 */
export type TitleOf = (command: WhyGuardCommand) => string;
