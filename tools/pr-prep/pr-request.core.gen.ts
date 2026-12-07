import type { PrRequestCommand, PrRequestToolName } from "./pr-request.gen.ts";

/**
 * Returns true for a tool whose name ends with create_pull_request, for gh pr create, and for a gh api call to the pulls list of a repository that is not a GET.
 *
 * @domainIntent Catches every way an agent can create a pull request, and lets every read through.
 * @see urn:domain:urnforge:pr-request:derivation:creates-pull-request
 */
export type CreatesPullRequest = (toolName: PrRequestToolName, command: PrRequestCommand) => boolean;

/**
 * Returns the value of the head field or the --head flag, or an empty string when the command has neither.
 *
 * @domainIntent Finds the branch that must be prepared, even when it is not the branch checked out.
 * @see urn:domain:urnforge:pr-request:derivation:head-branch-of
 */
export type HeadBranchOf = (command: PrRequestCommand) => string;

/**
 * Returns the value of the base field, the --base flag or the -B flag, or an empty string when the command has none.
 *
 * @domainIntent Finds the branch that the pull request stacks on.
 * @see urn:domain:urnforge:pr-request:derivation:base-branch-of
 */
export type BaseBranchOf = (command: PrRequestCommand) => string;

/**
 * Returns the owner and name from a repos/owner/name/pulls path, or an empty string when the command has none.
 *
 * @domainIntent Finds the repository of the pull request without asking git.
 * @see urn:domain:urnforge:pr-request:derivation:repo-of
 */
export type RepoOf = (command: PrRequestCommand) => string;
