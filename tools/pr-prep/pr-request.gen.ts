import * as v from "valibot";

/**
 * The base branch that the command names, or an empty string when it names none.
 *
 * @domainIntent Tells the hooks whether the pull request stacks on another branch.
 */
export const PrRequestBaseBranchSchema = v.pipe(v.string("urn:domain:urnforge:pr-request:shape:base-branch: The base branch that the command names, or an empty string when it names none."), v.brand("urn:domain:urnforge:pr-request:shape:base-branch"));
export type PrRequestBaseBranch = v.InferOutput<typeof PrRequestBaseBranchSchema>;

/**
 * The shell command of the call, or an empty string for a call with no command.
 *
 * @domainIntent Holds the text that may create a pull request.
 */
export const PrRequestCommandSchema = v.pipe(v.string("urn:domain:urnforge:pr-request:shape:command: The shell command of the call, or an empty string for a call with no command."), v.brand("urn:domain:urnforge:pr-request:shape:command"));
export type PrRequestCommand = v.InferOutput<typeof PrRequestCommandSchema>;

/**
 * Whether the call creates a pull request.
 *
 * @domainIntent Decides whether the hooks check the call.
 */
export const PrRequestCreatesPrSchema = v.pipe(v.boolean("urn:domain:urnforge:pr-request:shape:creates-pr: Whether the call creates a pull request."), v.brand("urn:domain:urnforge:pr-request:shape:creates-pr"));
export type PrRequestCreatesPr = v.InferOutput<typeof PrRequestCreatesPrSchema>;

/**
 * The head branch that the command names, or an empty string when it names none.
 *
 * @domainIntent Tells the hooks which branch must be prepared.
 */
export const PrRequestHeadBranchSchema = v.pipe(v.string("urn:domain:urnforge:pr-request:shape:head-branch: The head branch that the command names, or an empty string when it names none."), v.brand("urn:domain:urnforge:pr-request:shape:head-branch"));
export type PrRequestHeadBranch = v.InferOutput<typeof PrRequestHeadBranchSchema>;

/**
 * The owner and name of the repository that the command names, or an empty string when it names none.
 *
 * @domainIntent Tells the hooks which repository holds the stack.
 */
export const PrRequestRepoSchema = v.pipe(v.string("urn:domain:urnforge:pr-request:shape:repo: The owner and name of the repository that the command names, or an empty string when it names none."), v.brand("urn:domain:urnforge:pr-request:shape:repo"));
export type PrRequestRepo = v.InferOutput<typeof PrRequestRepoSchema>;

/**
 * The name of the tool that the agent calls, such as Bash or an MCP tool.
 *
 * @domainIntent Catches a pull request that an MCP tool creates, with no shell command.
 */
export const PrRequestToolNameSchema = v.pipe(v.string("urn:domain:urnforge:pr-request:shape:tool-name: The name of the tool that the agent calls, such as Bash or an MCP tool."), v.brand("urn:domain:urnforge:pr-request:shape:tool-name"));
export type PrRequestToolName = v.InferOutput<typeof PrRequestToolNameSchema>;

/**
 * Tells if a tool call creates a pull request, and reads its head branch, its base branch and its repository.
 *
 * @domainIntent Lets the hooks stop a pull request that is not prepared, and never stop a call that only reads pull requests.
 * @agentDirective Keep this logic pure. Reading the hook input and running git belong to the shell.
 * @agentDirective Return an empty string when the command does not name a value, so the shell can fall back to git.
 */
export const PrRequestSchema = v.object({ "base-branch": v.optional(PrRequestBaseBranchSchema), "command": v.optional(PrRequestCommandSchema), "creates-pr": v.optional(PrRequestCreatesPrSchema), "head-branch": v.optional(PrRequestHeadBranchSchema), "repo": v.optional(PrRequestRepoSchema), "tool-name": v.optional(PrRequestToolNameSchema) }, "urn:domain:urnforge:pr-request: Tells if a tool call creates a pull request, and reads its head branch, its base branch and its repository.");
export type PrRequest = v.InferOutput<typeof PrRequestSchema>;

export const parsePrRequest = (input: unknown): PrRequest => v.parse(PrRequestSchema, input);
