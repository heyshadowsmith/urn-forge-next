import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./risk-scan.implementation.ts";

/**
 * The full text of a commit message, as git gives it
 *
 * @intent Holds the text that the message is read from
 * @see urn:urn-smith-tools:risk-scan:definition:raw-message
 */
export type RawMessage = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:raw-message">;

/** The full text of a commit message, as git gives it, before URN Smith checks it */
export type UncheckedRawMessage = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:raw-message">>;

/**
 * The full text of a commit message, as git gives it
 *
 * @intent Holds the text that the message is read from
 * @see urn:urn-smith-tools:risk-scan:definition:raw-message
 */
export const RawMessageSchema: v.GenericSchema<unknown, RawMessage> = rt.define<RawMessage>("urn:urn-smith-tools:risk-scan:definition:raw-message", rt.string());

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:risk-scan:definition:trailer
 */
export type TrailerFields = {
  key: string;
  value: string;
};

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:risk-scan:definition:trailer
 */
export type Trailer = TrailerFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailer">;

/** One line of the last paragraph of a message, such as Effect, a colon, a space and modify, before URN Smith checks it */
export type UncheckedTrailer = {
  key: string;
  value: string;
};

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:risk-scan:definition:trailer
 */
export const TrailerSchema: v.GenericSchema<unknown, Trailer> = rt.define<Trailer>("urn:urn-smith-tools:risk-scan:definition:trailer", rt.object({ key: rt.string(), value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["key", "value"] }));

/**
 * The trailers of a message, in their order
 *
 * @intent Keeps each trailer, with each repeated key
 * @see urn:urn-smith-tools:risk-scan:definition:trailers
 */
export type Trailers = Trailer[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailers">;

/** The trailers of a message, in their order, before URN Smith checks it */
export type UncheckedTrailers = UncheckedTrailer[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailers">>;

/**
 * The trailers of a message, in their order
 *
 * @intent Keeps each trailer, with each repeated key
 * @see urn:urn-smith-tools:risk-scan:definition:trailers
 */
export const TrailersSchema: v.GenericSchema<unknown, Trailers> = rt.define<Trailers>("urn:urn-smith-tools:risk-scan:definition:trailers", rt.list(TrailerSchema));

/**
 * A commit message read into its header, its Conventional Commits type and scope, its body and its trailers
 *
 * @intent Gives each check of a commit one reading of its message
 * @see urn:urn-smith-tools:risk-scan:definition:message
 */
export type MessageFields = {
  header: string;
  type?: string;
  scope?: string;
  breaking: boolean;
  body: string;
  trailers: Trailers;
};

/**
 * A commit message read into its header, its Conventional Commits type and scope, its body and its trailers
 *
 * @intent Gives each check of a commit one reading of its message
 * @see urn:urn-smith-tools:risk-scan:definition:message
 */
export type Message = MessageFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:message">;

/** A commit message read into its header, its Conventional Commits type and scope, its body and its trailers, before URN Smith checks it */
export type UncheckedMessage = {
  header: string;
  type?: string;
  scope?: string;
  breaking: boolean;
  body: string;
  trailers: UncheckedTrailers;
};

/**
 * A commit message read into its header, its Conventional Commits type and scope, its body and its trailers
 *
 * @intent Gives each check of a commit one reading of its message
 * @see urn:urn-smith-tools:risk-scan:definition:message
 */
export const MessageSchema: v.GenericSchema<unknown, Message> = rt.define<Message>("urn:urn-smith-tools:risk-scan:definition:message", rt.object({ header: rt.string(), type: rt.string(), scope: rt.string(), breaking: rt.boolean(), body: rt.string(), trailers: TrailersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["header", "breaking", "body", "trailers"] }));

/**
 * The strongest change that a commit makes to the behavior of the code
 *
 * @intent Names the four Effects that a commit can declare
 * @see urn:urn-smith-tools:risk-scan:definition:effect
 */
export type Effect = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:effect">;

/** The strongest change that a commit makes to the behavior of the code, before URN Smith checks it */
export type UncheckedEffect = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:effect">>;

/**
 * The strongest change that a commit makes to the behavior of the code
 *
 * @intent Names the four Effects that a commit can declare
 * @see urn:urn-smith-tools:risk-scan:definition:effect
 */
export const EffectSchema: v.GenericSchema<unknown, Effect> = rt.define<Effect>("urn:urn-smith-tools:risk-scan:definition:effect", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["none", "additive", "modify", "remove"] }));

/**
 * The key of a trailer that the risk scan and the other tools read
 *
 * @intent Names the nine trailers that a commit message can have
 * @see urn:urn-smith-tools:risk-scan:definition:trailer-name
 */
export type TrailerName = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailer-name">;

/** The key of a trailer that the risk scan and the other tools read, before URN Smith checks it */
export type UncheckedTrailerName = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailer-name">>;

/**
 * The key of a trailer that the risk scan and the other tools read
 *
 * @intent Names the nine trailers that a commit message can have
 * @see urn:urn-smith-tools:risk-scan:definition:trailer-name
 */
export const TrailerNameSchema: v.GenericSchema<unknown, TrailerName> = rt.define<TrailerName>("urn:urn-smith-tools:risk-scan:definition:trailer-name", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["Effect", "Flag", "Reversible", "Incident", "Split-Of", "Risk-Score", "Risk-Band", "Docs", "Decision"] }));

/**
 * The commitlint rule that a commit message breaks
 *
 * @intent Names each problem that the checks of a commit message can report
 * @see urn:urn-smith-tools:risk-scan:definition:problem-name
 */
export type ProblemName = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:problem-name">;

/** The commitlint rule that a commit message breaks, before URN Smith checks it */
export type UncheckedProblemName = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:problem-name">>;

/**
 * The commitlint rule that a commit message breaks
 *
 * @intent Names each problem that the checks of a commit message can report
 * @see urn:urn-smith-tools:risk-scan:definition:problem-name
 */
export const ProblemNameSchema: v.GenericSchema<unknown, ProblemName> = rt.define<ProblemName>("urn:urn-smith-tools:risk-scan:definition:problem-name", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["trailer-effect-required", "trailer-effect-type-compat", "trailer-flag-format", "trailer-reversible-enum", "trailer-docs-enum", "trailer-decision-format", "trailer-decision-exists", "trailer-known", "body-required"] }));

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:risk-scan:definition:problem
 */
export type ProblemFields = {
  rule: ProblemName;
  message: string;
};

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:risk-scan:definition:problem
 */
export type Problem = ProblemFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:problem">;

/** A broken commitlint rule and the message that tells how, before URN Smith checks it */
export type UncheckedProblem = {
  rule: UncheckedProblemName;
  message: string;
};

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:risk-scan:definition:problem
 */
export const ProblemSchema: v.GenericSchema<unknown, Problem> = rt.define<Problem>("urn:urn-smith-tools:risk-scan:definition:problem", rt.object({ rule: ProblemNameSchema, message: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "message"] }));

/**
 * The problems of a commit message, in the order of the checks
 *
 * @intent Lists every problem of one check
 * @see urn:urn-smith-tools:risk-scan:definition:problems
 */
export type Problems = Problem[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:problems">;

/** The problems of a commit message, in the order of the checks, before URN Smith checks it */
export type UncheckedProblems = UncheckedProblem[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:problems">>;

/**
 * The problems of a commit message, in the order of the checks
 *
 * @intent Lists every problem of one check
 * @see urn:urn-smith-tools:risk-scan:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:risk-scan:definition:problems", rt.list(ProblemSchema));

/**
 * The values of the trailers with one key, in their order
 *
 * @intent Lists what each trailer with the key says
 * @see urn:urn-smith-tools:risk-scan:definition:values
 */
export type Values = string[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:values">;

/** The values of the trailers with one key, in their order, before URN Smith checks it */
export type UncheckedValues = string[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:values">>;

/**
 * The values of the trailers with one key, in their order
 *
 * @intent Lists what each trailer with the key says
 * @see urn:urn-smith-tools:risk-scan:definition:values
 */
export const ValuesSchema: v.GenericSchema<unknown, Values> = rt.define<Values>("urn:urn-smith-tools:risk-scan:definition:values", rt.list(rt.string()));

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:risk-scan:definition:message-text
 */
export type MessageTextFields = {
  raw: RawMessage;
};

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:risk-scan:definition:message-text
 */
export type MessageText = MessageTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:message-text">;

/** The text of one commit message, before URN Smith checks it */
export type UncheckedMessageText = {
  raw: UncheckedRawMessage;
};

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:risk-scan:definition:message-text
 */
export const MessageTextSchema: v.GenericSchema<unknown, MessageText> = rt.define<MessageText>("urn:urn-smith-tools:risk-scan:definition:message-text", rt.object({ raw: RawMessageSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw"] }));

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:trailer-key
 */
export type TrailerKeyFields = {
  message: Message;
  key: TrailerName;
};

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:trailer-key
 */
export type TrailerKey = TrailerKeyFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:trailer-key">;

/** A read message and the key of the trailers to find, before URN Smith checks it */
export type UncheckedTrailerKey = {
  message: UncheckedMessage;
  key: UncheckedTrailerName;
};

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:trailer-key
 */
export const TrailerKeySchema: v.GenericSchema<unknown, TrailerKey> = rt.define<TrailerKey>("urn:urn-smith-tools:risk-scan:definition:trailer-key", rt.object({ message: MessageSchema, key: TrailerNameSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message", "key"] }));

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:risk-scan:definition:read-message
 */
export type ReadMessageFields = {
  message: Message;
};

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:risk-scan:definition:read-message
 */
export type ReadMessage = ReadMessageFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:read-message">;

/** A read message, before URN Smith checks it */
export type UncheckedReadMessage = {
  message: UncheckedMessage;
};

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:risk-scan:definition:read-message
 */
export const ReadMessageSchema: v.GenericSchema<unknown, ReadMessage> = rt.define<ReadMessage>("urn:urn-smith-tools:risk-scan:definition:read-message", rt.object({ message: MessageSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message"] }));

/**
 * A pattern in the style of .gitignore, such as /tools/**, *.md or !*.test.ts
 *
 * @intent Holds one line of a list of globs in the risk map or the docs map
 * @see urn:urn-smith-tools:risk-scan:definition:pattern
 */
export type Pattern = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:pattern">;

/** A pattern in the style of .gitignore, such as /tools/**, *.md or !*.test.ts, before URN Smith checks it */
export type UncheckedPattern = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:pattern">>;

/**
 * A pattern in the style of .gitignore, such as /tools/**, *.md or !*.test.ts
 *
 * @intent Holds one line of a list of globs in the risk map or the docs map
 * @see urn:urn-smith-tools:risk-scan:definition:pattern
 */
export const PatternSchema: v.GenericSchema<unknown, Pattern> = rt.define<Pattern>("urn:urn-smith-tools:risk-scan:definition:pattern", rt.string());

/**
 * A pattern read into its negation and the glob that a glob matcher tests a path against
 *
 * @intent Lets the shell test a path with the glob, and the core decide what the tests mean
 * @see urn:urn-smith-tools:risk-scan:definition:glob-rule
 */
export type GlobRuleFields = {
  negated: boolean;
  glob: string;
};

/**
 * A pattern read into its negation and the glob that a glob matcher tests a path against
 *
 * @intent Lets the shell test a path with the glob, and the core decide what the tests mean
 * @see urn:urn-smith-tools:risk-scan:definition:glob-rule
 */
export type GlobRule = GlobRuleFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:glob-rule">;

/** A pattern read into its negation and the glob that a glob matcher tests a path against, before URN Smith checks it */
export type UncheckedGlobRule = {
  negated: boolean;
  glob: string;
};

/**
 * A pattern read into its negation and the glob that a glob matcher tests a path against
 *
 * @intent Lets the shell test a path with the glob, and the core decide what the tests mean
 * @see urn:urn-smith-tools:risk-scan:definition:glob-rule
 */
export const GlobRuleSchema: v.GenericSchema<unknown, GlobRule> = rt.define<GlobRule>("urn:urn-smith-tools:risk-scan:definition:glob-rule", rt.object({ negated: rt.boolean(), glob: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["negated", "glob"] }));

/**
 * One pattern to read
 *
 * @intent Gives glob-rule its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-text
 */
export type PatternTextFields = {
  pattern: Pattern;
};

/**
 * One pattern to read
 *
 * @intent Gives glob-rule its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-text
 */
export type PatternText = PatternTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:pattern-text">;

/** One pattern to read, before URN Smith checks it */
export type UncheckedPatternText = {
  pattern: UncheckedPattern;
};

/**
 * One pattern to read
 *
 * @intent Gives glob-rule its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-text
 */
export const PatternTextSchema: v.GenericSchema<unknown, PatternText> = rt.define<PatternText>("urn:urn-smith-tools:risk-scan:definition:pattern-text", rt.object({ pattern: PatternSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["pattern"] }));

/**
 * Whether a path matches the glob of one pattern, and whether the pattern is a negation
 *
 * @intent Gives globs-match one fact for each pattern, in the order of the list
 * @see urn:urn-smith-tools:risk-scan:definition:rule-hit
 */
export type RuleHitFields = {
  negated: boolean;
  hit: boolean;
};

/**
 * Whether a path matches the glob of one pattern, and whether the pattern is a negation
 *
 * @intent Gives globs-match one fact for each pattern, in the order of the list
 * @see urn:urn-smith-tools:risk-scan:definition:rule-hit
 */
export type RuleHit = RuleHitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:rule-hit">;

/** Whether a path matches the glob of one pattern, and whether the pattern is a negation, before URN Smith checks it */
export type UncheckedRuleHit = {
  negated: boolean;
  hit: boolean;
};

/**
 * Whether a path matches the glob of one pattern, and whether the pattern is a negation
 *
 * @intent Gives globs-match one fact for each pattern, in the order of the list
 * @see urn:urn-smith-tools:risk-scan:definition:rule-hit
 */
export const RuleHitSchema: v.GenericSchema<unknown, RuleHit> = rt.define<RuleHit>("urn:urn-smith-tools:risk-scan:definition:rule-hit", rt.object({ negated: rt.boolean(), hit: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["negated", "hit"] }));

/**
 * The facts of each pattern of a list, in its order
 *
 * @intent Lets a later pattern win over an earlier one
 * @see urn:urn-smith-tools:risk-scan:definition:rule-hits
 */
export type RuleHits = RuleHit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:rule-hits">;

/** The facts of each pattern of a list, in its order, before URN Smith checks it */
export type UncheckedRuleHits = UncheckedRuleHit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:rule-hits">>;

/**
 * The facts of each pattern of a list, in its order
 *
 * @intent Lets a later pattern win over an earlier one
 * @see urn:urn-smith-tools:risk-scan:definition:rule-hits
 */
export const RuleHitsSchema: v.GenericSchema<unknown, RuleHits> = rt.define<RuleHits>("urn:urn-smith-tools:risk-scan:definition:rule-hits", rt.list(RuleHitSchema));

/**
 * The facts of each pattern of a list for one path
 *
 * @intent Gives globs-match its one input
 * @see urn:urn-smith-tools:risk-scan:definition:hits-input
 */
export type HitsInputFields = {
  hits: RuleHits;
};

/**
 * The facts of each pattern of a list for one path
 *
 * @intent Gives globs-match its one input
 * @see urn:urn-smith-tools:risk-scan:definition:hits-input
 */
export type HitsInput = HitsInputFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:hits-input">;

/** The facts of each pattern of a list for one path, before URN Smith checks it */
export type UncheckedHitsInput = {
  hits: UncheckedRuleHits;
};

/**
 * The facts of each pattern of a list for one path
 *
 * @intent Gives globs-match its one input
 * @see urn:urn-smith-tools:risk-scan:definition:hits-input
 */
export const HitsInputSchema: v.GenericSchema<unknown, HitsInput> = rt.define<HitsInput>("urn:urn-smith-tools:risk-scan:definition:hits-input", rt.object({ hits: RuleHitsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["hits"] }));

/**
 * The kind of file that a path is, which sets how much its change can hurt
 *
 * @intent Names the nine Surfaces of the risk map, in the order in which they win
 * @see urn:urn-smith-tools:risk-scan:definition:surface
 */
export type Surface = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:surface">;

/** The kind of file that a path is, which sets how much its change can hurt, before URN Smith checks it */
export type UncheckedSurface = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:surface">>;

/**
 * The kind of file that a path is, which sets how much its change can hurt
 *
 * @intent Names the nine Surfaces of the risk map, in the order in which they win
 * @see urn:urn-smith-tools:risk-scan:definition:surface
 */
export const SurfaceSchema: v.GenericSchema<unknown, Surface> = rt.define<Surface>("urn:urn-smith-tools:risk-scan:definition:surface", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] }));

/**
 * For each Surface, whether its globs match the path, and the Surface of a path that no glob matches
 *
 * @intent Gives pick-surface the facts of one path
 * @see urn:urn-smith-tools:risk-scan:definition:surface-hits
 */
export type SurfaceHitsFields = {
  matched: core.MapOf<boolean>;
  fallback: Surface;
};

/**
 * For each Surface, whether its globs match the path, and the Surface of a path that no glob matches
 *
 * @intent Gives pick-surface the facts of one path
 * @see urn:urn-smith-tools:risk-scan:definition:surface-hits
 */
export type SurfaceHits = SurfaceHitsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:surface-hits">;

/** For each Surface, whether its globs match the path, and the Surface of a path that no glob matches, before URN Smith checks it */
export type UncheckedSurfaceHits = {
  matched: core.UncheckedMapOf<boolean>;
  fallback: UncheckedSurface;
};

/**
 * For each Surface, whether its globs match the path, and the Surface of a path that no glob matches
 *
 * @intent Gives pick-surface the facts of one path
 * @see urn:urn-smith-tools:risk-scan:definition:surface-hits
 */
export const SurfaceHitsSchema: v.GenericSchema<unknown, SurfaceHits> = rt.define<SurfaceHits>("urn:urn-smith-tools:risk-scan:definition:surface-hits", rt.object({ matched: core.mapOfSchema(rt.boolean()), fallback: SurfaceSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["matched", "fallback"] }));

/**
 * The Surface of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:surface-pick
 */
export type SurfacePickFields = {
  surface: Surface;
  matched: boolean;
};

/**
 * The Surface of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:surface-pick
 */
export type SurfacePick = SurfacePickFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:surface-pick">;

/** The Surface of a path, and whether a glob of the risk map matched it, before URN Smith checks it */
export type UncheckedSurfacePick = {
  surface: UncheckedSurface;
  matched: boolean;
};

/**
 * The Surface of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:surface-pick
 */
export const SurfacePickSchema: v.GenericSchema<unknown, SurfacePick> = rt.define<SurfacePick>("urn:urn-smith-tools:risk-scan:definition:surface-pick", rt.object({ surface: SurfaceSchema, matched: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "matched"] }));

/**
 * How much a part of the repository matters, from 1 to 5
 *
 * @intent Scales the Severity of a change by where it lands
 * @see urn:urn-smith-tools:risk-scan:definition:tier
 */
export type Tier = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier">;

/** How much a part of the repository matters, from 1 to 5, before URN Smith checks it */
export type UncheckedTier = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier">>;

/**
 * How much a part of the repository matters, from 1 to 5
 *
 * @intent Scales the Severity of a change by where it lands
 * @see urn:urn-smith-tools:risk-scan:definition:tier
 */
export const TierSchema: v.GenericSchema<unknown, Tier> = rt.define<Tier>("urn:urn-smith-tools:risk-scan:definition:tier", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("5") }));

/**
 * Whether the globs of one tier match a path
 *
 * @intent Gives pick-tier one fact for each tier of the map
 * @see urn:urn-smith-tools:risk-scan:definition:tier-hit
 */
export type TierHitFields = {
  tier: Tier;
  matched: boolean;
};

/**
 * Whether the globs of one tier match a path
 *
 * @intent Gives pick-tier one fact for each tier of the map
 * @see urn:urn-smith-tools:risk-scan:definition:tier-hit
 */
export type TierHit = TierHitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-hit">;

/** Whether the globs of one tier match a path, before URN Smith checks it */
export type UncheckedTierHit = {
  tier: UncheckedTier;
  matched: boolean;
};

/**
 * Whether the globs of one tier match a path
 *
 * @intent Gives pick-tier one fact for each tier of the map
 * @see urn:urn-smith-tools:risk-scan:definition:tier-hit
 */
export const TierHitSchema: v.GenericSchema<unknown, TierHit> = rt.define<TierHit>("urn:urn-smith-tools:risk-scan:definition:tier-hit", rt.object({ tier: TierSchema, matched: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tier", "matched"] }));

/**
 * The facts of each tier of the map for one path, in any order
 *
 * @intent Lets the highest tier that matches win
 * @see urn:urn-smith-tools:risk-scan:definition:tier-hits
 */
export type TierHits = TierHit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-hits">;

/** The facts of each tier of the map for one path, in any order, before URN Smith checks it */
export type UncheckedTierHits = UncheckedTierHit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-hits">>;

/**
 * The facts of each tier of the map for one path, in any order
 *
 * @intent Lets the highest tier that matches win
 * @see urn:urn-smith-tools:risk-scan:definition:tier-hits
 */
export const TierHitsSchema: v.GenericSchema<unknown, TierHits> = rt.define<TierHits>("urn:urn-smith-tools:risk-scan:definition:tier-hits", rt.list(TierHitSchema));

/**
 * The facts of each tier for one path, and the tier of a path that no tier matches
 *
 * @intent Gives pick-tier its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:tier-facts
 */
export type TierFactsFields = {
  tiers: TierHits;
  fallback: Tier;
};

/**
 * The facts of each tier for one path, and the tier of a path that no tier matches
 *
 * @intent Gives pick-tier its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:tier-facts
 */
export type TierFacts = TierFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-facts">;

/** The facts of each tier for one path, and the tier of a path that no tier matches, before URN Smith checks it */
export type UncheckedTierFacts = {
  tiers: UncheckedTierHits;
  fallback: UncheckedTier;
};

/**
 * The facts of each tier for one path, and the tier of a path that no tier matches
 *
 * @intent Gives pick-tier its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:tier-facts
 */
export const TierFactsSchema: v.GenericSchema<unknown, TierFacts> = rt.define<TierFacts>("urn:urn-smith-tools:risk-scan:definition:tier-facts", rt.object({ tiers: TierHitsSchema, fallback: TierSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tiers", "fallback"] }));

/**
 * The tier of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:tier-pick
 */
export type TierPickFields = {
  tier: Tier;
  matched: boolean;
};

/**
 * The tier of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:tier-pick
 */
export type TierPick = TierPickFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-pick">;

/** The tier of a path, and whether a glob of the risk map matched it, before URN Smith checks it */
export type UncheckedTierPick = {
  tier: UncheckedTier;
  matched: boolean;
};

/**
 * The tier of a path, and whether a glob of the risk map matched it
 *
 * @intent Tells a path that the map sorts from a path that falls back to the default
 * @see urn:urn-smith-tools:risk-scan:definition:tier-pick
 */
export const TierPickSchema: v.GenericSchema<unknown, TierPick> = rt.define<TierPick>("urn:urn-smith-tools:risk-scan:definition:tier-pick", rt.object({ tier: TierSchema, matched: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tier", "matched"] }));

/**
 * Paths of files of the repository, relative to its root and with forward slashes
 *
 * @intent Lists the files that a step reads or finds
 * @see urn:urn-smith-tools:risk-scan:definition:paths
 */
export type Paths = string[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:paths">;

/** Paths of files of the repository, relative to its root and with forward slashes, before URN Smith checks it */
export type UncheckedPaths = string[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:paths">>;

/**
 * Paths of files of the repository, relative to its root and with forward slashes
 *
 * @intent Lists the files that a step reads or finds
 * @see urn:urn-smith-tools:risk-scan:definition:paths
 */
export const PathsSchema: v.GenericSchema<unknown, Paths> = rt.define<Paths>("urn:urn-smith-tools:risk-scan:definition:paths", rt.list(rt.string()));

/**
 * A path and the text of its file
 *
 * @intent Gives the core the text of a file that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:file-text
 */
export type FileTextFields = {
  path: string;
  text: string;
};

/**
 * A path and the text of its file
 *
 * @intent Gives the core the text of a file that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:file-text
 */
export type FileText = FileTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:file-text">;

/** A path and the text of its file, before URN Smith checks it */
export type UncheckedFileText = {
  path: string;
  text: string;
};

/**
 * A path and the text of its file
 *
 * @intent Gives the core the text of a file that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:file-text
 */
export const FileTextSchema: v.GenericSchema<unknown, FileText> = rt.define<FileText>("urn:urn-smith-tools:risk-scan:definition:file-text", rt.object({ path: rt.string(), text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "text"] }));

/**
 * The text of each file that the shell read
 *
 * @intent Gives import-step the files that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:file-texts
 */
export type FileTexts = FileText[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:file-texts">;

/** The text of each file that the shell read, before URN Smith checks it */
export type UncheckedFileTexts = UncheckedFileText[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:file-texts">>;

/**
 * The text of each file that the shell read
 *
 * @intent Gives import-step the files that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:file-texts
 */
export const FileTextsSchema: v.GenericSchema<unknown, FileTexts> = rt.define<FileTexts>("urn:urn-smith-tools:risk-scan:definition:file-texts", rt.list(FileTextSchema));

/**
 * The files of the head, the files found so far and the text of the files found last
 *
 * @intent Gives import-step what it needs to find the next files
 * @see urn:urn-smith-tools:risk-scan:definition:import-state
 */
export type ImportStateFields = {
  existing: Paths;
  found: Paths;
  texts: FileTexts;
};

/**
 * The files of the head, the files found so far and the text of the files found last
 *
 * @intent Gives import-step what it needs to find the next files
 * @see urn:urn-smith-tools:risk-scan:definition:import-state
 */
export type ImportState = ImportStateFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:import-state">;

/** The files of the head, the files found so far and the text of the files found last, before URN Smith checks it */
export type UncheckedImportState = {
  existing: UncheckedPaths;
  found: UncheckedPaths;
  texts: UncheckedFileTexts;
};

/**
 * The files of the head, the files found so far and the text of the files found last
 *
 * @intent Gives import-step what it needs to find the next files
 * @see urn:urn-smith-tools:risk-scan:definition:import-state
 */
export const ImportStateSchema: v.GenericSchema<unknown, ImportState> = rt.define<ImportState>("urn:urn-smith-tools:risk-scan:definition:import-state", rt.object({ existing: PathsSchema, found: PathsSchema, texts: FileTextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["existing", "found", "texts"] }));

/**
 * Every file found so far, sorted, and the files found in this step, whose text the shell reads next
 *
 * @intent Lets the shell read each file once and stop when a step finds nothing new
 * @see urn:urn-smith-tools:risk-scan:definition:import-next
 */
export type ImportNextFields = {
  found: Paths;
  fresh: Paths;
};

/**
 * Every file found so far, sorted, and the files found in this step, whose text the shell reads next
 *
 * @intent Lets the shell read each file once and stop when a step finds nothing new
 * @see urn:urn-smith-tools:risk-scan:definition:import-next
 */
export type ImportNext = ImportNextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:import-next">;

/** Every file found so far, sorted, and the files found in this step, whose text the shell reads next, before URN Smith checks it */
export type UncheckedImportNext = {
  found: UncheckedPaths;
  fresh: UncheckedPaths;
};

/**
 * Every file found so far, sorted, and the files found in this step, whose text the shell reads next
 *
 * @intent Lets the shell read each file once and stop when a step finds nothing new
 * @see urn:urn-smith-tools:risk-scan:definition:import-next
 */
export const ImportNextSchema: v.GenericSchema<unknown, ImportNext> = rt.define<ImportNext>("urn:urn-smith-tools:risk-scan:definition:import-next", rt.object({ found: PathsSchema, fresh: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["found", "fresh"] }));

/**
 * The added lines of a schema file
 *
 * @intent Gives destructive-schema the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-lines
 */
export type SqlLinesFields = {
  lines: Values;
};

/**
 * The added lines of a schema file
 *
 * @intent Gives destructive-schema the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-lines
 */
export type SqlLines = SqlLinesFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:sql-lines">;

/** The added lines of a schema file, before URN Smith checks it */
export type UncheckedSqlLines = {
  lines: UncheckedValues;
};

/**
 * The added lines of a schema file
 *
 * @intent Gives destructive-schema the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-lines
 */
export const SqlLinesSchema: v.GenericSchema<unknown, SqlLines> = rt.define<SqlLines>("urn:urn-smith-tools:risk-scan:definition:sql-lines", rt.object({ lines: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lines"] }));

/**
 * The full text of a schema file at the head
 *
 * @intent Gives additive-schema the text that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-text
 */
export type SqlTextFields = {
  text: string;
};

/**
 * The full text of a schema file at the head
 *
 * @intent Gives additive-schema the text that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-text
 */
export type SqlText = SqlTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:sql-text">;

/** The full text of a schema file at the head, before URN Smith checks it */
export type UncheckedSqlText = {
  text: string;
};

/**
 * The full text of a schema file at the head
 *
 * @intent Gives additive-schema the text that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:sql-text
 */
export const SqlTextSchema: v.GenericSchema<unknown, SqlText> = rt.define<SqlText>("urn:urn-smith-tools:risk-scan:definition:sql-text", rt.object({ text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text"] }));

/**
 * The number of a line in a file, counted from 1
 *
 * @intent Places a changed line in its file
 * @see urn:urn-smith-tools:risk-scan:definition:line-number
 */
export type LineNumber = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-number">;

/** The number of a line in a file, counted from 1, before URN Smith checks it */
export type UncheckedLineNumber = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-number">>;

/**
 * The number of a line in a file, counted from 1
 *
 * @intent Places a changed line in its file
 * @see urn:urn-smith-tools:risk-scan:definition:line-number
 */
export const LineNumberSchema: v.GenericSchema<unknown, LineNumber> = rt.define<LineNumber>("urn:urn-smith-tools:risk-scan:definition:line-number", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * Numbers of lines of one file
 *
 * @intent Lists the changed lines, or the lines that hold code
 * @see urn:urn-smith-tools:risk-scan:definition:line-numbers
 */
export type LineNumbers = LineNumber[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-numbers">;

/** Numbers of lines of one file, before URN Smith checks it */
export type UncheckedLineNumbers = UncheckedLineNumber[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-numbers">>;

/**
 * Numbers of lines of one file
 *
 * @intent Lists the changed lines, or the lines that hold code
 * @see urn:urn-smith-tools:risk-scan:definition:line-numbers
 */
export const LineNumbersSchema: v.GenericSchema<unknown, LineNumbers> = rt.define<LineNumbers>("urn:urn-smith-tools:risk-scan:definition:line-numbers", rt.list(LineNumberSchema));

/**
 * One added or deleted line and its number in its file
 *
 * @intent Holds one line of a diff
 * @see urn:urn-smith-tools:risk-scan:definition:line
 */
export type LineFields = {
  number: LineNumber;
  text: string;
};

/**
 * One added or deleted line and its number in its file
 *
 * @intent Holds one line of a diff
 * @see urn:urn-smith-tools:risk-scan:definition:line
 */
export type Line = LineFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:line">;

/** One added or deleted line and its number in its file, before URN Smith checks it */
export type UncheckedLine = {
  number: UncheckedLineNumber;
  text: string;
};

/**
 * One added or deleted line and its number in its file
 *
 * @intent Holds one line of a diff
 * @see urn:urn-smith-tools:risk-scan:definition:line
 */
export const LineSchema: v.GenericSchema<unknown, Line> = rt.define<Line>("urn:urn-smith-tools:risk-scan:definition:line", rt.object({ number: LineNumberSchema, text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["number", "text"] }));

/**
 * Lines of a diff, in their order
 *
 * @intent Lists the added or the deleted lines of one file
 * @see urn:urn-smith-tools:risk-scan:definition:lines
 */
export type Lines = Line[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:lines">;

/** Lines of a diff, in their order, before URN Smith checks it */
export type UncheckedLines = UncheckedLine[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:lines">>;

/**
 * Lines of a diff, in their order
 *
 * @intent Lists the added or the deleted lines of one file
 * @see urn:urn-smith-tools:risk-scan:definition:lines
 */
export const LinesSchema: v.GenericSchema<unknown, Lines> = rt.define<Lines>("urn:urn-smith-tools:risk-scan:definition:lines", rt.list(LineSchema));

/**
 * The output of git diff -U0 for one file
 *
 * @intent Gives parse-hunks the patch that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:patch-text
 */
export type PatchTextFields = {
  patch: string;
};

/**
 * The output of git diff -U0 for one file
 *
 * @intent Gives parse-hunks the patch that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:patch-text
 */
export type PatchText = PatchTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:patch-text">;

/** The output of git diff -U0 for one file, before URN Smith checks it */
export type UncheckedPatchText = {
  patch: string;
};

/**
 * The output of git diff -U0 for one file
 *
 * @intent Gives parse-hunks the patch that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:patch-text
 */
export const PatchTextSchema: v.GenericSchema<unknown, PatchText> = rt.define<PatchText>("urn:urn-smith-tools:risk-scan:definition:patch-text", rt.object({ patch: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["patch"] }));

/**
 * The added lines with their numbers at the head, and the deleted lines with their numbers at the base
 *
 * @intent Holds what one file of a change adds and deletes
 * @see urn:urn-smith-tools:risk-scan:definition:hunks
 */
export type HunksFields = {
  added: Lines;
  deleted: Lines;
};

/**
 * The added lines with their numbers at the head, and the deleted lines with their numbers at the base
 *
 * @intent Holds what one file of a change adds and deletes
 * @see urn:urn-smith-tools:risk-scan:definition:hunks
 */
export type Hunks = HunksFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:hunks">;

/** The added lines with their numbers at the head, and the deleted lines with their numbers at the base, before URN Smith checks it */
export type UncheckedHunks = {
  added: UncheckedLines;
  deleted: UncheckedLines;
};

/**
 * The added lines with their numbers at the head, and the deleted lines with their numbers at the base
 *
 * @intent Holds what one file of a change adds and deletes
 * @see urn:urn-smith-tools:risk-scan:definition:hunks
 */
export const HunksSchema: v.GenericSchema<unknown, Hunks> = rt.define<Hunks>("urn:urn-smith-tools:risk-scan:definition:hunks", rt.object({ added: LinesSchema, deleted: LinesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["added", "deleted"] }));

/**
 * How a file changes, A for added, M for modified, D for deleted and R for renamed
 *
 * @intent Names the four kinds of change that the scan scores
 * @see urn:urn-smith-tools:risk-scan:definition:status
 */
export type Status = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:status">;

/** How a file changes, A for added, M for modified, D for deleted and R for renamed, before URN Smith checks it */
export type UncheckedStatus = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:status">>;

/**
 * How a file changes, A for added, M for modified, D for deleted and R for renamed
 *
 * @intent Names the four kinds of change that the scan scores
 * @see urn:urn-smith-tools:risk-scan:definition:status
 */
export const StatusSchema: v.GenericSchema<unknown, Status> = rt.define<Status>("urn:urn-smith-tools:risk-scan:definition:status", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["A", "M", "D", "R"] }));

/**
 * A changed file, how it changes, and its path at the base and at the head
 *
 * @intent Holds one line of git diff --name-status
 * @see urn:urn-smith-tools:risk-scan:definition:change-entry
 */
export type ChangeEntryFields = {
  status: Status;
  "old-path": string;
  path: string;
};

/**
 * A changed file, how it changes, and its path at the base and at the head
 *
 * @intent Holds one line of git diff --name-status
 * @see urn:urn-smith-tools:risk-scan:definition:change-entry
 */
export type ChangeEntry = ChangeEntryFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:change-entry">;

/** A changed file, how it changes, and its path at the base and at the head, before URN Smith checks it */
export type UncheckedChangeEntry = {
  status: UncheckedStatus;
  "old-path": string;
  path: string;
};

/**
 * A changed file, how it changes, and its path at the base and at the head
 *
 * @intent Holds one line of git diff --name-status
 * @see urn:urn-smith-tools:risk-scan:definition:change-entry
 */
export const ChangeEntrySchema: v.GenericSchema<unknown, ChangeEntry> = rt.define<ChangeEntry>("urn:urn-smith-tools:risk-scan:definition:change-entry", rt.object({ status: StatusSchema, "old-path": rt.string(), path: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["status", "old-path", "path"] }));

/**
 * The changed files of a diff, in the order of git
 *
 * @intent Lists each file that the scan scores
 * @see urn:urn-smith-tools:risk-scan:definition:change-entries
 */
export type ChangeEntries = ChangeEntry[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:change-entries">;

/** The changed files of a diff, in the order of git, before URN Smith checks it */
export type UncheckedChangeEntries = UncheckedChangeEntry[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:change-entries">>;

/**
 * The changed files of a diff, in the order of git
 *
 * @intent Lists each file that the scan scores
 * @see urn:urn-smith-tools:risk-scan:definition:change-entries
 */
export const ChangeEntriesSchema: v.GenericSchema<unknown, ChangeEntries> = rt.define<ChangeEntries>("urn:urn-smith-tools:risk-scan:definition:change-entries", rt.list(ChangeEntrySchema));

/**
 * The fields of git diff --name-status -z, split at each NUL byte
 *
 * @intent Gives parse-name-status the fields that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:name-status
 */
export type NameStatusFields = {
  fields: Values;
};

/**
 * The fields of git diff --name-status -z, split at each NUL byte
 *
 * @intent Gives parse-name-status the fields that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:name-status
 */
export type NameStatus = NameStatusFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:name-status">;

/** The fields of git diff --name-status -z, split at each NUL byte, before URN Smith checks it */
export type UncheckedNameStatus = {
  fields: UncheckedValues;
};

/**
 * The fields of git diff --name-status -z, split at each NUL byte
 *
 * @intent Gives parse-name-status the fields that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:name-status
 */
export const NameStatusSchema: v.GenericSchema<unknown, NameStatus> = rt.define<NameStatus>("urn:urn-smith-tools:risk-scan:definition:name-status", rt.object({ fields: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["fields"] }));

/**
 * A line of a file and the most times that a test ran it
 *
 * @intent Holds one DA line of an LCOV report
 * @see urn:urn-smith-tools:risk-scan:definition:line-hits
 */
export type LineHitsFields = {
  line: LineNumber;
  hits: rt.Decimal;
};

/**
 * A line of a file and the most times that a test ran it
 *
 * @intent Holds one DA line of an LCOV report
 * @see urn:urn-smith-tools:risk-scan:definition:line-hits
 */
export type LineHits = LineHitsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-hits">;

/** A line of a file and the most times that a test ran it, before URN Smith checks it */
export type UncheckedLineHits = {
  line: UncheckedLineNumber;
  hits: rt.Decimal;
};

/**
 * A line of a file and the most times that a test ran it
 *
 * @intent Holds one DA line of an LCOV report
 * @see urn:urn-smith-tools:risk-scan:definition:line-hits
 */
export const LineHitsSchema: v.GenericSchema<unknown, LineHits> = rt.define<LineHits>("urn:urn-smith-tools:risk-scan:definition:line-hits", rt.object({ line: LineNumberSchema, hits: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "hits"] }));

/**
 * The covered lines of one file, by line number
 *
 * @intent Lists the lines that a coverage report knows
 * @see urn:urn-smith-tools:risk-scan:definition:line-hit-list
 */
export type LineHitList = LineHits[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-hit-list">;

/** The covered lines of one file, by line number, before URN Smith checks it */
export type UncheckedLineHitList = UncheckedLineHits[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:line-hit-list">>;

/**
 * The covered lines of one file, by line number
 *
 * @intent Lists the lines that a coverage report knows
 * @see urn:urn-smith-tools:risk-scan:definition:line-hit-list
 */
export const LineHitListSchema: v.GenericSchema<unknown, LineHitList> = rt.define<LineHitList>("urn:urn-smith-tools:risk-scan:definition:line-hit-list", rt.list(LineHitsSchema));

/**
 * A file of an LCOV report, relative to the root, and its lines
 *
 * @intent Holds the coverage of one file
 * @see urn:urn-smith-tools:risk-scan:definition:file-coverage
 */
export type FileCoverageFields = {
  path: string;
  lines: LineHitList;
};

/**
 * A file of an LCOV report, relative to the root, and its lines
 *
 * @intent Holds the coverage of one file
 * @see urn:urn-smith-tools:risk-scan:definition:file-coverage
 */
export type FileCoverage = FileCoverageFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:file-coverage">;

/** A file of an LCOV report, relative to the root, and its lines, before URN Smith checks it */
export type UncheckedFileCoverage = {
  path: string;
  lines: UncheckedLineHitList;
};

/**
 * A file of an LCOV report, relative to the root, and its lines
 *
 * @intent Holds the coverage of one file
 * @see urn:urn-smith-tools:risk-scan:definition:file-coverage
 */
export const FileCoverageSchema: v.GenericSchema<unknown, FileCoverage> = rt.define<FileCoverage>("urn:urn-smith-tools:risk-scan:definition:file-coverage", rt.object({ path: rt.string(), lines: LineHitListSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "lines"] }));

/**
 * The files of an LCOV report, sorted by path
 *
 * @intent Holds the coverage that the scan reads
 * @see urn:urn-smith-tools:risk-scan:definition:coverage
 */
export type Coverage = FileCoverage[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage">;

/** The files of an LCOV report, sorted by path, before URN Smith checks it */
export type UncheckedCoverage = UncheckedFileCoverage[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage">>;

/**
 * The files of an LCOV report, sorted by path
 *
 * @intent Holds the coverage that the scan reads
 * @see urn:urn-smith-tools:risk-scan:definition:coverage
 */
export const CoverageSchema: v.GenericSchema<unknown, Coverage> = rt.define<Coverage>("urn:urn-smith-tools:risk-scan:definition:coverage", rt.list(FileCoverageSchema));

/**
 * The text of an LCOV report and the root of the repository
 *
 * @intent Gives parse-lcov its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:lcov-text
 */
export type LcovTextFields = {
  text: string;
  root: string;
};

/**
 * The text of an LCOV report and the root of the repository
 *
 * @intent Gives parse-lcov its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:lcov-text
 */
export type LcovText = LcovTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:lcov-text">;

/** The text of an LCOV report and the root of the repository, before URN Smith checks it */
export type UncheckedLcovText = {
  text: string;
  root: string;
};

/**
 * The text of an LCOV report and the root of the repository
 *
 * @intent Gives parse-lcov its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:lcov-text
 */
export const LcovTextSchema: v.GenericSchema<unknown, LcovText> = rt.define<LcovText>("urn:urn-smith-tools:risk-scan:definition:lcov-text", rt.object({ text: rt.string(), root: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text", "root"] }));

/**
 * A coverage report, a file and its added lines
 *
 * @intent Gives diff-coverage its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-query
 */
export type CoverageQueryFields = {
  coverage: Coverage;
  path: string;
  added: LineNumbers;
};

/**
 * A coverage report, a file and its added lines
 *
 * @intent Gives diff-coverage its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-query
 */
export type CoverageQuery = CoverageQueryFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage-query">;

/** A coverage report, a file and its added lines, before URN Smith checks it */
export type UncheckedCoverageQuery = {
  coverage: UncheckedCoverage;
  path: string;
  added: UncheckedLineNumbers;
};

/**
 * A coverage report, a file and its added lines
 *
 * @intent Gives diff-coverage its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-query
 */
export const CoverageQuerySchema: v.GenericSchema<unknown, CoverageQuery> = rt.define<CoverageQuery>("urn:urn-smith-tools:risk-scan:definition:coverage-query", rt.object({ coverage: CoverageSchema, path: rt.string(), added: LineNumbersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["coverage", "path", "added"] }));

/**
 * Whether the report has the file, and the share of its executable added lines that tests ran, from 0 to 100
 *
 * @intent Tells a file with no coverage data from a file whose added lines no test runs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-result
 */
export type CoverageResultFields = {
  measured: boolean;
  percent: rt.Decimal;
};

/**
 * Whether the report has the file, and the share of its executable added lines that tests ran, from 0 to 100
 *
 * @intent Tells a file with no coverage data from a file whose added lines no test runs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-result
 */
export type CoverageResult = CoverageResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage-result">;

/** Whether the report has the file, and the share of its executable added lines that tests ran, from 0 to 100, before URN Smith checks it */
export type UncheckedCoverageResult = {
  measured: boolean;
  percent: rt.Decimal;
};

/**
 * Whether the report has the file, and the share of its executable added lines that tests ran, from 0 to 100
 *
 * @intent Tells a file with no coverage data from a file whose added lines no test runs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-result
 */
export const CoverageResultSchema: v.GenericSchema<unknown, CoverageResult> = rt.define<CoverageResult>("urn:urn-smith-tools:risk-scan:definition:coverage-result", rt.object({ measured: rt.boolean(), percent: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["measured", "percent"] }));

/**
 * The path of one file
 *
 * @intent Gives manifest-of its one input
 * @see urn:urn-smith-tools:risk-scan:definition:path-text
 */
export type PathTextFields = {
  path: string;
};

/**
 * The path of one file
 *
 * @intent Gives manifest-of its one input
 * @see urn:urn-smith-tools:risk-scan:definition:path-text
 */
export type PathText = PathTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:path-text">;

/** The path of one file, before URN Smith checks it */
export type UncheckedPathText = {
  path: string;
};

/**
 * The path of one file
 *
 * @intent Gives manifest-of its one input
 * @see urn:urn-smith-tools:risk-scan:definition:path-text
 */
export const PathTextSchema: v.GenericSchema<unknown, PathText> = rt.define<PathText>("urn:urn-smith-tools:risk-scan:definition:path-text", rt.object({ path: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path"] }));

/**
 * The text of a manifest at the base and at the head, when the file is there
 *
 * @intent Gives dependency-diff its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:manifest-texts
 */
export type ManifestTextsFields = {
  base?: string;
  head?: string;
};

/**
 * The text of a manifest at the base and at the head, when the file is there
 *
 * @intent Gives dependency-diff its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:manifest-texts
 */
export type ManifestTexts = ManifestTextsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:manifest-texts">;

/** The text of a manifest at the base and at the head, when the file is there, before URN Smith checks it */
export type UncheckedManifestTexts = {
  base?: string;
  head?: string;
};

/**
 * The text of a manifest at the base and at the head, when the file is there
 *
 * @intent Gives dependency-diff its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:manifest-texts
 */
export const ManifestTextsSchema: v.GenericSchema<unknown, ManifestTexts> = rt.define<ManifestTexts>("urn:urn-smith-tools:risk-scan:definition:manifest-texts", rt.object({ base: rt.string(), head: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: [] }));

/**
 * A dependency whose range changes, and its range before and after
 *
 * @intent Lets the shell ask semver whether the change is a major one
 * @see urn:urn-smith-tools:risk-scan:definition:bump
 */
export type BumpFields = {
  name: string;
  from: string;
  to: string;
};

/**
 * A dependency whose range changes, and its range before and after
 *
 * @intent Lets the shell ask semver whether the change is a major one
 * @see urn:urn-smith-tools:risk-scan:definition:bump
 */
export type Bump = BumpFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:bump">;

/** A dependency whose range changes, and its range before and after, before URN Smith checks it */
export type UncheckedBump = {
  name: string;
  from: string;
  to: string;
};

/**
 * A dependency whose range changes, and its range before and after
 *
 * @intent Lets the shell ask semver whether the change is a major one
 * @see urn:urn-smith-tools:risk-scan:definition:bump
 */
export const BumpSchema: v.GenericSchema<unknown, Bump> = rt.define<Bump>("urn:urn-smith-tools:risk-scan:definition:bump", rt.object({ name: rt.string(), from: rt.string(), to: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "from", "to"] }));

/**
 * The dependencies whose range changes, sorted by name
 *
 * @intent Lists the ranges that the shell compares
 * @see urn:urn-smith-tools:risk-scan:definition:bumps
 */
export type Bumps = Bump[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:bumps">;

/** The dependencies whose range changes, sorted by name, before URN Smith checks it */
export type UncheckedBumps = UncheckedBump[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:bumps">>;

/**
 * The dependencies whose range changes, sorted by name
 *
 * @intent Lists the ranges that the shell compares
 * @see urn:urn-smith-tools:risk-scan:definition:bumps
 */
export const BumpsSchema: v.GenericSchema<unknown, Bumps> = rt.define<Bumps>("urn:urn-smith-tools:risk-scan:definition:bumps", rt.list(BumpSchema));

/**
 * The direct dependencies that a change adds, removes and moves to another range
 *
 * @intent Holds what a change does to a manifest
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-diff
 */
export type DependencyDiffFields = {
  added: Values;
  removed: Values;
  bumped: Bumps;
};

/**
 * The direct dependencies that a change adds, removes and moves to another range
 *
 * @intent Holds what a change does to a manifest
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-diff
 */
export type DependencyDiff = DependencyDiffFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:dependency-diff">;

/** The direct dependencies that a change adds, removes and moves to another range, before URN Smith checks it */
export type UncheckedDependencyDiff = {
  added: UncheckedValues;
  removed: UncheckedValues;
  bumped: UncheckedBumps;
};

/**
 * The direct dependencies that a change adds, removes and moves to another range
 *
 * @intent Holds what a change does to a manifest
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-diff
 */
export const DependencyDiffSchema: v.GenericSchema<unknown, DependencyDiff> = rt.define<DependencyDiff>("urn:urn-smith-tools:risk-scan:definition:dependency-diff", rt.object({ added: ValuesSchema, removed: ValuesSchema, bumped: BumpsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["added", "removed", "bumped"] }));

/**
 * A dependency whose range changes, and whether its major version changes
 *
 * @intent Holds one fact that the shell found with semver
 * @see urn:urn-smith-tools:risk-scan:definition:graded-bump
 */
export type GradedBumpFields = {
  name: string;
  major: boolean;
};

/**
 * A dependency whose range changes, and whether its major version changes
 *
 * @intent Holds one fact that the shell found with semver
 * @see urn:urn-smith-tools:risk-scan:definition:graded-bump
 */
export type GradedBump = GradedBumpFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:graded-bump">;

/** A dependency whose range changes, and whether its major version changes, before URN Smith checks it */
export type UncheckedGradedBump = {
  name: string;
  major: boolean;
};

/**
 * A dependency whose range changes, and whether its major version changes
 *
 * @intent Holds one fact that the shell found with semver
 * @see urn:urn-smith-tools:risk-scan:definition:graded-bump
 */
export const GradedBumpSchema: v.GenericSchema<unknown, GradedBump> = rt.define<GradedBump>("urn:urn-smith-tools:risk-scan:definition:graded-bump", rt.object({ name: rt.string(), major: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "major"] }));

/**
 * The dependencies whose range changes, with their facts
 *
 * @intent Gives dependency-occurrence the bumps
 * @see urn:urn-smith-tools:risk-scan:definition:graded-bumps
 */
export type GradedBumps = GradedBump[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:graded-bumps">;

/** The dependencies whose range changes, with their facts, before URN Smith checks it */
export type UncheckedGradedBumps = UncheckedGradedBump[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:graded-bumps">>;

/**
 * The dependencies whose range changes, with their facts
 *
 * @intent Gives dependency-occurrence the bumps
 * @see urn:urn-smith-tools:risk-scan:definition:graded-bumps
 */
export const GradedBumpsSchema: v.GenericSchema<unknown, GradedBumps> = rt.define<GradedBumps>("urn:urn-smith-tools:risk-scan:definition:graded-bumps", rt.list(GradedBumpSchema));

/**
 * The dependencies that a change adds and removes, and those whose range changes
 *
 * @intent Gives dependency-occurrence its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-changes
 */
export type DependencyChangesFields = {
  added: Values;
  removed: Values;
  bumped: GradedBumps;
};

/**
 * The dependencies that a change adds and removes, and those whose range changes
 *
 * @intent Gives dependency-occurrence its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-changes
 */
export type DependencyChanges = DependencyChangesFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:dependency-changes">;

/** The dependencies that a change adds and removes, and those whose range changes, before URN Smith checks it */
export type UncheckedDependencyChanges = {
  added: UncheckedValues;
  removed: UncheckedValues;
  bumped: UncheckedGradedBumps;
};

/**
 * The dependencies that a change adds and removes, and those whose range changes
 *
 * @intent Gives dependency-occurrence its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:dependency-changes
 */
export const DependencyChangesSchema: v.GenericSchema<unknown, DependencyChanges> = rt.define<DependencyChanges>("urn:urn-smith-tools:risk-scan:definition:dependency-changes", rt.object({ added: ValuesSchema, removed: ValuesSchema, bumped: GradedBumpsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["added", "removed", "bumped"] }));

/**
 * Whether the change touches a dependency, and the Occurrence that it scores, from 3 to 5
 *
 * @intent Scores how often a dependency change goes wrong
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-result
 */
export type OccurrenceResultFields = {
  changed: boolean;
  occurrence: rt.Decimal;
};

/**
 * Whether the change touches a dependency, and the Occurrence that it scores, from 3 to 5
 *
 * @intent Scores how often a dependency change goes wrong
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-result
 */
export type OccurrenceResult = OccurrenceResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:occurrence-result">;

/** Whether the change touches a dependency, and the Occurrence that it scores, from 3 to 5, before URN Smith checks it */
export type UncheckedOccurrenceResult = {
  changed: boolean;
  occurrence: rt.Decimal;
};

/**
 * Whether the change touches a dependency, and the Occurrence that it scores, from 3 to 5
 *
 * @intent Scores how often a dependency change goes wrong
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-result
 */
export const OccurrenceResultSchema: v.GenericSchema<unknown, OccurrenceResult> = rt.define<OccurrenceResult>("urn:urn-smith-tools:risk-scan:definition:occurrence-result", rt.object({ changed: rt.boolean(), occurrence: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["changed", "occurrence"] }));

/**
 * A changed file, its added and deleted lines, and for a script the lines that hold code at the head and at the base
 *
 * @intent Gives logic-lines what it needs
 * @see urn:urn-smith-tools:risk-scan:definition:logic-input
 */
export type LogicInputFields = {
  path: string;
  "old-path": string;
  added: Lines;
  deleted: Lines;
  "added-code"?: LineNumbers;
  "deleted-code"?: LineNumbers;
};

/**
 * A changed file, its added and deleted lines, and for a script the lines that hold code at the head and at the base
 *
 * @intent Gives logic-lines what it needs
 * @see urn:urn-smith-tools:risk-scan:definition:logic-input
 */
export type LogicInput = LogicInputFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:logic-input">;

/** A changed file, its added and deleted lines, and for a script the lines that hold code at the head and at the base, before URN Smith checks it */
export type UncheckedLogicInput = {
  path: string;
  "old-path": string;
  added: UncheckedLines;
  deleted: UncheckedLines;
  "added-code"?: UncheckedLineNumbers;
  "deleted-code"?: UncheckedLineNumbers;
};

/**
 * A changed file, its added and deleted lines, and for a script the lines that hold code at the head and at the base
 *
 * @intent Gives logic-lines what it needs
 * @see urn:urn-smith-tools:risk-scan:definition:logic-input
 */
export const LogicInputSchema: v.GenericSchema<unknown, LogicInput> = rt.define<LogicInput>("urn:urn-smith-tools:risk-scan:definition:logic-input", rt.object({ path: rt.string(), "old-path": rt.string(), added: LinesSchema, deleted: LinesSchema, "added-code": LineNumbersSchema, "deleted-code": LineNumbersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "old-path", "added", "deleted"] }));

/**
 * The added and deleted lines that hold logic, and their count
 *
 * @intent Scores a change by the logic that it adds or removes, not its blank lines, comments or formatting
 * @see urn:urn-smith-tools:risk-scan:definition:logic-result
 */
export type LogicResultFields = {
  added: Lines;
  deleted: Lines;
  count: rt.Decimal;
};

/**
 * The added and deleted lines that hold logic, and their count
 *
 * @intent Scores a change by the logic that it adds or removes, not its blank lines, comments or formatting
 * @see urn:urn-smith-tools:risk-scan:definition:logic-result
 */
export type LogicResult = LogicResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:logic-result">;

/** The added and deleted lines that hold logic, and their count, before URN Smith checks it */
export type UncheckedLogicResult = {
  added: UncheckedLines;
  deleted: UncheckedLines;
  count: rt.Decimal;
};

/**
 * The added and deleted lines that hold logic, and their count
 *
 * @intent Scores a change by the logic that it adds or removes, not its blank lines, comments or formatting
 * @see urn:urn-smith-tools:risk-scan:definition:logic-result
 */
export const LogicResultSchema: v.GenericSchema<unknown, LogicResult> = rt.define<LogicResult>("urn:urn-smith-tools:risk-scan:definition:logic-result", rt.object({ added: LinesSchema, deleted: LinesSchema, count: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["added", "deleted", "count"] }));

/**
 * A key of the flag registry and its value as JSON
 *
 * @intent Gives read-registry one entry of the YAML that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:registry-entry
 */
export type RegistryEntryFields = {
  key: string;
  json: string;
};

/**
 * A key of the flag registry and its value as JSON
 *
 * @intent Gives read-registry one entry of the YAML that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:registry-entry
 */
export type RegistryEntry = RegistryEntryFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry-entry">;

/** A key of the flag registry and its value as JSON, before URN Smith checks it */
export type UncheckedRegistryEntry = {
  key: string;
  json: string;
};

/**
 * A key of the flag registry and its value as JSON
 *
 * @intent Gives read-registry one entry of the YAML that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:registry-entry
 */
export const RegistryEntrySchema: v.GenericSchema<unknown, RegistryEntry> = rt.define<RegistryEntry>("urn:urn-smith-tools:risk-scan:definition:registry-entry", rt.object({ key: rt.string(), json: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["key", "json"] }));

/**
 * The entries of the flag registry, in their order
 *
 * @intent Gives read-registry the registry that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:registry-entries
 */
export type RegistryEntries = RegistryEntry[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry-entries">;

/** The entries of the flag registry, in their order, before URN Smith checks it */
export type UncheckedRegistryEntries = UncheckedRegistryEntry[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry-entries">>;

/**
 * The entries of the flag registry, in their order
 *
 * @intent Gives read-registry the registry that the shell read
 * @see urn:urn-smith-tools:risk-scan:definition:registry-entries
 */
export const RegistryEntriesSchema: v.GenericSchema<unknown, RegistryEntries> = rt.define<RegistryEntries>("urn:urn-smith-tools:risk-scan:definition:registry-entries", rt.list(RegistryEntrySchema));

/**
 * The entries of a flag registry
 *
 * @intent Gives read-registry its one input
 * @see urn:urn-smith-tools:risk-scan:definition:registry-text
 */
export type RegistryTextFields = {
  entries: RegistryEntries;
};

/**
 * The entries of a flag registry
 *
 * @intent Gives read-registry its one input
 * @see urn:urn-smith-tools:risk-scan:definition:registry-text
 */
export type RegistryText = RegistryTextFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry-text">;

/** The entries of a flag registry, before URN Smith checks it */
export type UncheckedRegistryText = {
  entries: UncheckedRegistryEntries;
};

/**
 * The entries of a flag registry
 *
 * @intent Gives read-registry its one input
 * @see urn:urn-smith-tools:risk-scan:definition:registry-text
 */
export const RegistryTextSchema: v.GenericSchema<unknown, RegistryText> = rt.define<RegistryText>("urn:urn-smith-tools:risk-scan:definition:registry-text", rt.object({ entries: RegistryEntriesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["entries"] }));

/**
 * A flag of the registry and whether it is on by default
 *
 * @intent Holds one flag of the registry
 * @see urn:urn-smith-tools:risk-scan:definition:flag
 */
export type FlagFields = {
  key: string;
  on: boolean;
};

/**
 * A flag of the registry and whether it is on by default
 *
 * @intent Holds one flag of the registry
 * @see urn:urn-smith-tools:risk-scan:definition:flag
 */
export type Flag = FlagFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:flag">;

/** A flag of the registry and whether it is on by default, before URN Smith checks it */
export type UncheckedFlag = {
  key: string;
  on: boolean;
};

/**
 * A flag of the registry and whether it is on by default
 *
 * @intent Holds one flag of the registry
 * @see urn:urn-smith-tools:risk-scan:definition:flag
 */
export const FlagSchema: v.GenericSchema<unknown, Flag> = rt.define<Flag>("urn:urn-smith-tools:risk-scan:definition:flag", rt.object({ key: rt.string(), on: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["key", "on"] }));

/**
 * The flags of a registry, in their order
 *
 * @intent Holds the registry at the base or at the head
 * @see urn:urn-smith-tools:risk-scan:definition:registry
 */
export type Registry = Flag[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry">;

/** The flags of a registry, in their order, before URN Smith checks it */
export type UncheckedRegistry = UncheckedFlag[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry">>;

/**
 * The flags of a registry, in their order
 *
 * @intent Holds the registry at the base or at the head
 * @see urn:urn-smith-tools:risk-scan:definition:registry
 */
export const RegistrySchema: v.GenericSchema<unknown, Registry> = rt.define<Registry>("urn:urn-smith-tools:risk-scan:definition:registry", rt.list(FlagSchema));

/**
 * The flag registry at the base and at the head
 *
 * @intent Gives flag-flips, removed-flags and only-values-changed their inputs
 * @see urn:urn-smith-tools:risk-scan:definition:registry-pair
 */
export type RegistryPairFields = {
  base: Registry;
  head: Registry;
};

/**
 * The flag registry at the base and at the head
 *
 * @intent Gives flag-flips, removed-flags and only-values-changed their inputs
 * @see urn:urn-smith-tools:risk-scan:definition:registry-pair
 */
export type RegistryPair = RegistryPairFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:registry-pair">;

/** The flag registry at the base and at the head, before URN Smith checks it */
export type UncheckedRegistryPair = {
  base: UncheckedRegistry;
  head: UncheckedRegistry;
};

/**
 * The flag registry at the base and at the head
 *
 * @intent Gives flag-flips, removed-flags and only-values-changed their inputs
 * @see urn:urn-smith-tools:risk-scan:definition:registry-pair
 */
export const RegistryPairSchema: v.GenericSchema<unknown, RegistryPair> = rt.define<RegistryPair>("urn:urn-smith-tools:risk-scan:definition:registry-pair", rt.object({ base: RegistrySchema, head: RegistrySchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "head"] }));

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:risk-scan:definition:band
 */
export type Band = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:band">;

/** The band of a risk score, from the safest to the most risky, before URN Smith checks it */
export type UncheckedBand = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:band">>;

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:risk-scan:definition:band
 */
export const BandSchema: v.GenericSchema<unknown, Band> = rt.define<Band>("urn:urn-smith-tools:risk-scan:definition:band", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["auto", "review", "elevated", "blocked"] }));

/**
 * How the scan proved the Effect of a file
 *
 * @intent Names the four ways that a change can be checked
 * @see urn:urn-smith-tools:risk-scan:definition:verification
 */
export type Verification = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verification">;

/** How the scan proved the Effect of a file, before URN Smith checks it */
export type UncheckedVerification = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:verification">>;

/**
 * How the scan proved the Effect of a file
 *
 * @intent Names the four ways that a change can be checked
 * @see urn:urn-smith-tools:risk-scan:definition:verification
 */
export const VerificationSchema: v.GenericSchema<unknown, Verification> = rt.define<Verification>("urn:urn-smith-tools:risk-scan:definition:verification", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["mechanical", "test-backed", "verified", "unverified"] }));

/**
 * Whether the test suite passed on the head
 *
 * @intent Tells a passing suite from a failing or unknown one
 * @see urn:urn-smith-tools:risk-scan:definition:suite
 */
export type Suite = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:suite">;

/** Whether the test suite passed on the head, before URN Smith checks it */
export type UncheckedSuite = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:suite">>;

/**
 * Whether the test suite passed on the head
 *
 * @intent Tells a passing suite from a failing or unknown one
 * @see urn:urn-smith-tools:risk-scan:definition:suite
 */
export const SuiteSchema: v.GenericSchema<unknown, Suite> = rt.define<Suite>("urn:urn-smith-tools:risk-scan:definition:suite", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["passed", "failed", "unknown"] }));

/**
 * The result of the migration checks of a schema file
 *
 * @intent Tells a passing migration check from a failing or missing one
 * @see urn:urn-smith-tools:risk-scan:definition:schema-check
 */
export type SchemaCheck = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:schema-check">;

/** The result of the migration checks of a schema file, before URN Smith checks it */
export type UncheckedSchemaCheck = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:schema-check">>;

/**
 * The result of the migration checks of a schema file
 *
 * @intent Tells a passing migration check from a failing or missing one
 * @see urn:urn-smith-tools:risk-scan:definition:schema-check
 */
export const SchemaCheckSchema: v.GenericSchema<unknown, SchemaCheck> = rt.define<SchemaCheck>("urn:urn-smith-tools:risk-scan:definition:schema-check", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["pass", "fail", "none"] }));

/**
 * What the scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:risk-scan:definition:verdict
 */
export type Verdict = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verdict">;

/** What the scan decides about a pull request, before URN Smith checks it */
export type UncheckedVerdict = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:verdict">>;

/**
 * What the scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:risk-scan:definition:verdict
 */
export const VerdictSchema: v.GenericSchema<unknown, Verdict> = rt.define<Verdict>("urn:urn-smith-tools:risk-scan:definition:verdict", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["invalid", "split", "blocked", "elevated", "review", "auto"] }));

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score
 * @see urn:urn-smith-tools:risk-scan:definition:score
 */
export type Score = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:score">;

/** One of Severity, Occurrence and Detection, from 1 to 5, before URN Smith checks it */
export type UncheckedScore = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:score">>;

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score
 * @see urn:urn-smith-tools:risk-scan:definition:score
 */
export const ScoreSchema: v.GenericSchema<unknown, Score> = rt.define<Score>("urn:urn-smith-tools:risk-scan:definition:score", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("5") }));

/**
 * A count of lines, incidents or items
 *
 * @intent Holds a size that a threshold compares
 * @see urn:urn-smith-tools:risk-scan:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:count">;

/** A count of lines, incidents or items, before URN Smith checks it */
export type UncheckedCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:count">>;

/**
 * A count of lines, incidents or items
 *
 * @intent Holds a size that a threshold compares
 * @see urn:urn-smith-tools:risk-scan:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:risk-scan:definition:count", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * The limits of the risk map for Occurrence and Detection
 *
 * @intent Gives unit-score the limits that the map sets
 * @see urn:urn-smith-tools:risk-scan:definition:thresholds
 */
export type ThresholdsFields = {
  "logic-o3-max": Count;
  "logic-o4-max": Count;
  "complexity-o3-max": rt.Decimal;
  "complexity-o4-max": rt.Decimal;
  "hotspot-o4": Count;
  "hotspot-o5": Count;
  "d2-min-coverage": rt.Decimal;
  "d3-min-coverage": rt.Decimal;
};

/**
 * The limits of the risk map for Occurrence and Detection
 *
 * @intent Gives unit-score the limits that the map sets
 * @see urn:urn-smith-tools:risk-scan:definition:thresholds
 */
export type Thresholds = ThresholdsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:thresholds">;

/** The limits of the risk map for Occurrence and Detection, before URN Smith checks it */
export type UncheckedThresholds = {
  "logic-o3-max": UncheckedCount;
  "logic-o4-max": UncheckedCount;
  "complexity-o3-max": rt.Decimal;
  "complexity-o4-max": rt.Decimal;
  "hotspot-o4": UncheckedCount;
  "hotspot-o5": UncheckedCount;
  "d2-min-coverage": rt.Decimal;
  "d3-min-coverage": rt.Decimal;
};

/**
 * The limits of the risk map for Occurrence and Detection
 *
 * @intent Gives unit-score the limits that the map sets
 * @see urn:urn-smith-tools:risk-scan:definition:thresholds
 */
export const ThresholdsSchema: v.GenericSchema<unknown, Thresholds> = rt.define<Thresholds>("urn:urn-smith-tools:risk-scan:definition:thresholds", rt.object({ "logic-o3-max": CountSchema, "logic-o4-max": CountSchema, "complexity-o3-max": rt.decimal(), "complexity-o4-max": rt.decimal(), "hotspot-o4": CountSchema, "hotspot-o5": CountSchema, "d2-min-coverage": rt.decimal(), "d3-min-coverage": rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["logic-o3-max", "logic-o4-max", "complexity-o3-max", "complexity-o4-max", "hotspot-o4", "hotspot-o5", "d2-min-coverage", "d3-min-coverage"] }));

/**
 * Every fact that the shell found about one changed file
 *
 * @intent Gives unit-score what it scores
 * @see urn:urn-smith-tools:risk-scan:definition:unit-facts
 */
export type UnitFactsFields = {
  path: string;
  surface: Surface;
  tier: Tier;
  lockfile: boolean;
  companion: boolean;
  reversible: boolean;
  effect: Effect;
  verification?: Verification;
  "dependency-occurrence"?: Score;
  "lockfile-alone": boolean;
  logic: Count;
  complexity: rt.Decimal;
  hotspots: Count;
  "concurrency-patterns": Values;
  "added-texts": Values;
  coverage?: rt.Decimal;
  "flag-gated": boolean;
  "risk-map": boolean;
  "map-valid": boolean;
  suite: Suite;
  "registry-values-only": boolean;
  canary: boolean;
  "schema-check": SchemaCheck;
  "runs-on-pull-request": boolean;
  "loaded-by-tested-code": boolean;
  script: boolean;
  thresholds: Thresholds;
};

/**
 * Every fact that the shell found about one changed file
 *
 * @intent Gives unit-score what it scores
 * @see urn:urn-smith-tools:risk-scan:definition:unit-facts
 */
export type UnitFacts = UnitFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:unit-facts">;

/** Every fact that the shell found about one changed file, before URN Smith checks it */
export type UncheckedUnitFacts = {
  path: string;
  surface: UncheckedSurface;
  tier: UncheckedTier;
  lockfile: boolean;
  companion: boolean;
  reversible: boolean;
  effect: UncheckedEffect;
  verification?: UncheckedVerification;
  "dependency-occurrence"?: UncheckedScore;
  "lockfile-alone": boolean;
  logic: UncheckedCount;
  complexity: rt.Decimal;
  hotspots: UncheckedCount;
  "concurrency-patterns": UncheckedValues;
  "added-texts": UncheckedValues;
  coverage?: rt.Decimal;
  "flag-gated": boolean;
  "risk-map": boolean;
  "map-valid": boolean;
  suite: UncheckedSuite;
  "registry-values-only": boolean;
  canary: boolean;
  "schema-check": UncheckedSchemaCheck;
  "runs-on-pull-request": boolean;
  "loaded-by-tested-code": boolean;
  script: boolean;
  thresholds: UncheckedThresholds;
};

/**
 * Every fact that the shell found about one changed file
 *
 * @intent Gives unit-score what it scores
 * @see urn:urn-smith-tools:risk-scan:definition:unit-facts
 */
export const UnitFactsSchema: v.GenericSchema<unknown, UnitFacts> = rt.define<UnitFacts>("urn:urn-smith-tools:risk-scan:definition:unit-facts", rt.object({ path: rt.string(), surface: SurfaceSchema, tier: TierSchema, lockfile: rt.boolean(), companion: rt.boolean(), reversible: rt.boolean(), effect: EffectSchema, verification: VerificationSchema, "dependency-occurrence": ScoreSchema, "lockfile-alone": rt.boolean(), logic: CountSchema, complexity: rt.decimal(), hotspots: CountSchema, "concurrency-patterns": ValuesSchema, "added-texts": ValuesSchema, coverage: rt.decimal(), "flag-gated": rt.boolean(), "risk-map": rt.boolean(), "map-valid": rt.boolean(), suite: SuiteSchema, "registry-values-only": rt.boolean(), canary: rt.boolean(), "schema-check": SchemaCheckSchema, "runs-on-pull-request": rt.boolean(), "loaded-by-tested-code": rt.boolean(), script: rt.boolean(), thresholds: ThresholdsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "surface", "tier", "lockfile", "companion", "reversible", "effect", "lockfile-alone", "logic", "complexity", "hotspots", "concurrency-patterns", "added-texts", "flag-gated", "risk-map", "map-valid", "suite", "registry-values-only", "canary", "schema-check", "runs-on-pull-request", "loaded-by-tested-code", "script", "thresholds"] }));

/**
 * Why a file has its Occurrence or its Detection
 *
 * @intent Holds the one list of reasons that the scan gives and that the summary of a pull request puts in plain words
 * @see urn:urn-smith-tools:risk-scan:definition:reason-name
 */
export type ReasonName = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reason-name">;

/** Why a file has its Occurrence or its Detection, before URN Smith checks it */
export type UncheckedReasonName = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:reason-name">>;

/**
 * Why a file has its Occurrence or its Detection
 *
 * @intent Holds the one list of reasons that the scan gives and that the summary of a pull request puts in plain words
 * @see urn:urn-smith-tools:risk-scan:definition:reason-name
 */
export const ReasonNameSchema: v.GenericSchema<unknown, ReasonName> = rt.define<ReasonName>("urn:urn-smith-tools:risk-scan:definition:reason-name", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["with-manifest", "companion-file", "none-mechanical", "none-test-backed", "additive-verified", "dependency-changes", "lockfile-alone", "logic-lines", "logic-lines-unproven", "complexity", "hotspot", "concurrency-pattern", "docs-only", "mechanical-check", "full-coverage-behind-flag", "run-by-ci", "instruction", "risk-map-valid", "risk-map-invalid", "registry-values", "deps-failing", "deps-canary", "deps-passing", "schema-pass", "schema-fail", "schema-unchecked", "workflow-on-pull-request", "loaded-passing", "loaded-failing", "no-coverage-data", "not-executable", "no-coverage", "no-coverage-no-logic", "coverage", "coverage-with-control"] }));

/**
 * The name of a reason, with the Surface, the Effect, the count or the pattern that it speaks of
 *
 * @intent Lets a tool act on a reason with no search in its text
 * @see urn:urn-smith-tools:risk-scan:definition:reason
 */
export type ReasonFields = {
  name: ReasonName;
  surface?: Surface;
  effect?: Effect;
  count?: rt.Decimal;
  pattern?: string;
};

/**
 * The name of a reason, with the Surface, the Effect, the count or the pattern that it speaks of
 *
 * @intent Lets a tool act on a reason with no search in its text
 * @see urn:urn-smith-tools:risk-scan:definition:reason
 */
export type Reason = ReasonFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reason">;

/** The name of a reason, with the Surface, the Effect, the count or the pattern that it speaks of, before URN Smith checks it */
export type UncheckedReason = {
  name: UncheckedReasonName;
  surface?: UncheckedSurface;
  effect?: UncheckedEffect;
  count?: rt.Decimal;
  pattern?: string;
};

/**
 * The name of a reason, with the Surface, the Effect, the count or the pattern that it speaks of
 *
 * @intent Lets a tool act on a reason with no search in its text
 * @see urn:urn-smith-tools:risk-scan:definition:reason
 */
export const ReasonSchema: v.GenericSchema<unknown, Reason> = rt.define<Reason>("urn:urn-smith-tools:risk-scan:definition:reason", rt.object({ name: ReasonNameSchema, surface: SurfaceSchema, effect: EffectSchema, count: rt.decimal(), pattern: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name"] }));

/**
 * The Severity, Occurrence and Detection of a changed file, their product, whether a flag or a canary controls its rollout, the reason for its Occurrence, the reason for its Detection, and the text of each reason
 *
 * @intent Scores one changed file by the FMEA method
 * @see urn:urn-smith-tools:risk-scan:definition:unit-score
 */
export type UnitScoreFields = {
  s: Score;
  o: Score;
  d: Score;
  rpn: Count;
  rollout: boolean;
  bug: Reason;
  miss: Reason;
  reasons: Values;
};

/**
 * The Severity, Occurrence and Detection of a changed file, their product, whether a flag or a canary controls its rollout, the reason for its Occurrence, the reason for its Detection, and the text of each reason
 *
 * @intent Scores one changed file by the FMEA method
 * @see urn:urn-smith-tools:risk-scan:definition:unit-score
 */
export type UnitScore = UnitScoreFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:unit-score">;

/** The Severity, Occurrence and Detection of a changed file, their product, whether a flag or a canary controls its rollout, the reason for its Occurrence, the reason for its Detection, and the text of each reason, before URN Smith checks it */
export type UncheckedUnitScore = {
  s: UncheckedScore;
  o: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedCount;
  rollout: boolean;
  bug: UncheckedReason;
  miss: UncheckedReason;
  reasons: UncheckedValues;
};

/**
 * The Severity, Occurrence and Detection of a changed file, their product, whether a flag or a canary controls its rollout, the reason for its Occurrence, the reason for its Detection, and the text of each reason
 *
 * @intent Scores one changed file by the FMEA method
 * @see urn:urn-smith-tools:risk-scan:definition:unit-score
 */
export const UnitScoreSchema: v.GenericSchema<unknown, UnitScore> = rt.define<UnitScore>("urn:urn-smith-tools:risk-scan:definition:unit-score", rt.object({ s: ScoreSchema, o: ScoreSchema, d: ScoreSchema, rpn: CountSchema, rollout: rt.boolean(), bug: ReasonSchema, miss: ReasonSchema, reasons: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["s", "o", "d", "rpn", "rollout", "bug", "miss", "reasons"] }));

/**
 * Whether a file is executable, whether a coverage report was given, the coverage that it measured, and whether the file holds only types
 *
 * @intent Gives coverage-value its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-facts
 */
export type CoverageFactsFields = {
  executable: boolean;
  report: boolean;
  measured?: rt.Decimal;
  "type-only": boolean;
};

/**
 * Whether a file is executable, whether a coverage report was given, the coverage that it measured, and whether the file holds only types
 *
 * @intent Gives coverage-value its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-facts
 */
export type CoverageFacts = CoverageFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage-facts">;

/** Whether a file is executable, whether a coverage report was given, the coverage that it measured, and whether the file holds only types, before URN Smith checks it */
export type UncheckedCoverageFacts = {
  executable: boolean;
  report: boolean;
  measured?: rt.Decimal;
  "type-only": boolean;
};

/**
 * Whether a file is executable, whether a coverage report was given, the coverage that it measured, and whether the file holds only types
 *
 * @intent Gives coverage-value its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-facts
 */
export const CoverageFactsSchema: v.GenericSchema<unknown, CoverageFacts> = rt.define<CoverageFacts>("urn:urn-smith-tools:risk-scan:definition:coverage-facts", rt.object({ executable: rt.boolean(), report: rt.boolean(), measured: rt.decimal(), "type-only": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["executable", "report", "type-only"] }));

/**
 * Whether a coverage value is known, and the value
 *
 * @intent Gives unit-score the coverage of a file, or no value when the scan has no signal
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-value
 */
export type CoverageValueFields = {
  known: boolean;
  value: rt.Decimal;
};

/**
 * Whether a coverage value is known, and the value
 *
 * @intent Gives unit-score the coverage of a file, or no value when the scan has no signal
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-value
 */
export type CoverageValue = CoverageValueFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:coverage-value">;

/** Whether a coverage value is known, and the value, before URN Smith checks it */
export type UncheckedCoverageValue = {
  known: boolean;
  value: rt.Decimal;
};

/**
 * Whether a coverage value is known, and the value
 *
 * @intent Gives unit-score the coverage of a file, or no value when the scan has no signal
 * @see urn:urn-smith-tools:risk-scan:definition:coverage-value
 */
export const CoverageValueSchema: v.GenericSchema<unknown, CoverageValue> = rt.define<CoverageValue>("urn:urn-smith-tools:risk-scan:definition:coverage-value", rt.object({ known: rt.boolean(), value: rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["known", "value"] }));

/**
 * A risk score, from 1 to 125
 *
 * @intent Holds one end of the range of a band
 * @see urn:urn-smith-tools:risk-scan:definition:risk-bound
 */
export type RiskBound = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:risk-bound">;

/** A risk score, from 1 to 125, before URN Smith checks it */
export type UncheckedRiskBound = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:risk-bound">>;

/**
 * A risk score, from 1 to 125
 *
 * @intent Holds one end of the range of a band
 * @see urn:urn-smith-tools:risk-scan:definition:risk-bound
 */
export const RiskBoundSchema: v.GenericSchema<unknown, RiskBound> = rt.define<RiskBound>("urn:urn-smith-tools:risk-scan:definition:risk-bound", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("125") }));

/**
 * The lowest and the highest risk score of a band
 *
 * @intent Holds the scores that one band covers
 * @see urn:urn-smith-tools:risk-scan:definition:range
 */
export type Range = RiskBound[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:range">;

/** The lowest and the highest risk score of a band, before URN Smith checks it */
export type UncheckedRange = UncheckedRiskBound[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:range">>;

/**
 * The lowest and the highest risk score of a band
 *
 * @intent Holds the scores that one band covers
 * @see urn:urn-smith-tools:risk-scan:definition:range
 */
export const RangeSchema: v.GenericSchema<unknown, Range> = rt.define<Range>("urn:urn-smith-tools:risk-scan:definition:range", rt.list(RiskBoundSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("2") }), rt.ruleCheck(core.atMostItemsRule, core.atMostItemsCheck$, { count: rt.Decimal.of("2") }));

/**
 * The range of each band of the risk map
 *
 * @intent Maps a risk score to its band
 * @see urn:urn-smith-tools:risk-scan:definition:bands
 */
export type BandsFields = {
  auto: Range;
  review: Range;
  elevated: Range;
  blocked: Range;
};

/**
 * The range of each band of the risk map
 *
 * @intent Maps a risk score to its band
 * @see urn:urn-smith-tools:risk-scan:definition:bands
 */
export type Bands = BandsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:bands">;

/** The range of each band of the risk map, before URN Smith checks it */
export type UncheckedBands = {
  auto: UncheckedRange;
  review: UncheckedRange;
  elevated: UncheckedRange;
  blocked: UncheckedRange;
};

/**
 * The range of each band of the risk map
 *
 * @intent Maps a risk score to its band
 * @see urn:urn-smith-tools:risk-scan:definition:bands
 */
export const BandsSchema: v.GenericSchema<unknown, Bands> = rt.define<Bands>("urn:urn-smith-tools:risk-scan:definition:bands", rt.object({ auto: RangeSchema, review: RangeSchema, elevated: RangeSchema, blocked: RangeSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["auto", "review", "elevated", "blocked"] }));

/**
 * The bands of the map and a risk score
 *
 * @intent Gives band-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:band-query
 */
export type BandQueryFields = {
  bands: Bands;
  rpn: Count;
};

/**
 * The bands of the map and a risk score
 *
 * @intent Gives band-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:band-query
 */
export type BandQuery = BandQueryFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:band-query">;

/** The bands of the map and a risk score, before URN Smith checks it */
export type UncheckedBandQuery = {
  bands: UncheckedBands;
  rpn: UncheckedCount;
};

/**
 * The bands of the map and a risk score
 *
 * @intent Gives band-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:band-query
 */
export const BandQuerySchema: v.GenericSchema<unknown, BandQuery> = rt.define<BandQuery>("urn:urn-smith-tools:risk-scan:definition:band-query", rt.object({ bands: BandsSchema, rpn: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["bands", "rpn"] }));

/**
 * The Severity, the Detection and the risk score of one changed file
 *
 * @intent Gives score-group one file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-unit
 */
export type ScoredUnitFields = {
  s: Score;
  d: Score;
  rpn: Count;
};

/**
 * The Severity, the Detection and the risk score of one changed file
 *
 * @intent Gives score-group one file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-unit
 */
export type ScoredUnit = ScoredUnitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-unit">;

/** The Severity, the Detection and the risk score of one changed file, before URN Smith checks it */
export type UncheckedScoredUnit = {
  s: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedCount;
};

/**
 * The Severity, the Detection and the risk score of one changed file
 *
 * @intent Gives score-group one file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-unit
 */
export const ScoredUnitSchema: v.GenericSchema<unknown, ScoredUnit> = rt.define<ScoredUnit>("urn:urn-smith-tools:risk-scan:definition:scored-unit", rt.object({ s: ScoreSchema, d: ScoreSchema, rpn: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["s", "d", "rpn"] }));

/**
 * The scored files of a pull request or of one group of a split
 *
 * @intent Lists the files that a group score reads
 * @see urn:urn-smith-tools:risk-scan:definition:scored-units
 */
export type ScoredUnits = ScoredUnit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-units">;

/** The scored files of a pull request or of one group of a split, before URN Smith checks it */
export type UncheckedScoredUnits = UncheckedScoredUnit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-units">>;

/**
 * The scored files of a pull request or of one group of a split
 *
 * @intent Lists the files that a group score reads
 * @see urn:urn-smith-tools:risk-scan:definition:scored-units
 */
export const ScoredUnitsSchema: v.GenericSchema<unknown, ScoredUnits> = rt.define<ScoredUnits>("urn:urn-smith-tools:risk-scan:definition:scored-units", rt.list(ScoredUnitSchema));

/**
 * The scored files of a group and the bands of the map
 *
 * @intent Gives score-group its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:group-input
 */
export type GroupInputFields = {
  units: ScoredUnits;
  bands: Bands;
};

/**
 * The scored files of a group and the bands of the map
 *
 * @intent Gives score-group its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:group-input
 */
export type GroupInput = GroupInputFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:group-input">;

/** The scored files of a group and the bands of the map, before URN Smith checks it */
export type UncheckedGroupInput = {
  units: UncheckedScoredUnits;
  bands: UncheckedBands;
};

/**
 * The scored files of a group and the bands of the map
 *
 * @intent Gives score-group its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:group-input
 */
export const GroupInputSchema: v.GenericSchema<unknown, GroupInput> = rt.define<GroupInput>("urn:urn-smith-tools:risk-scan:definition:group-input", rt.object({ units: ScoredUnitsSchema, bands: BandsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "bands"] }));

/**
 * The highest risk score of a group, its band after the overrides, and the overrides that apply
 *
 * @intent Scores a whole pull request by its riskiest file, with floors for severe changes
 * @see urn:urn-smith-tools:risk-scan:definition:group-score
 */
export type GroupScoreFields = {
  risk: Count;
  band: Band;
  overrides: Values;
};

/**
 * The highest risk score of a group, its band after the overrides, and the overrides that apply
 *
 * @intent Scores a whole pull request by its riskiest file, with floors for severe changes
 * @see urn:urn-smith-tools:risk-scan:definition:group-score
 */
export type GroupScore = GroupScoreFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:group-score">;

/** The highest risk score of a group, its band after the overrides, and the overrides that apply, before URN Smith checks it */
export type UncheckedGroupScore = {
  risk: UncheckedCount;
  band: UncheckedBand;
  overrides: UncheckedValues;
};

/**
 * The highest risk score of a group, its band after the overrides, and the overrides that apply
 *
 * @intent Scores a whole pull request by its riskiest file, with floors for severe changes
 * @see urn:urn-smith-tools:risk-scan:definition:group-score
 */
export const GroupScoreSchema: v.GenericSchema<unknown, GroupScore> = rt.define<GroupScore>("urn:urn-smith-tools:risk-scan:definition:group-score", rt.object({ risk: CountSchema, band: BandSchema, overrides: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["risk", "band", "overrides"] }));

/**
 * The number of failed checks, whether the pull request must split, whether an atomicity check failed, and its band
 *
 * @intent Gives verdict-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-input
 */
export type VerdictInputFields = {
  invalid: Count;
  split: boolean;
  atomicity: boolean;
  band: Band;
};

/**
 * The number of failed checks, whether the pull request must split, whether an atomicity check failed, and its band
 *
 * @intent Gives verdict-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-input
 */
export type VerdictInput = VerdictInputFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verdict-input">;

/** The number of failed checks, whether the pull request must split, whether an atomicity check failed, and its band, before URN Smith checks it */
export type UncheckedVerdictInput = {
  invalid: UncheckedCount;
  split: boolean;
  atomicity: boolean;
  band: UncheckedBand;
};

/**
 * The number of failed checks, whether the pull request must split, whether an atomicity check failed, and its band
 *
 * @intent Gives verdict-of its inputs
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-input
 */
export const VerdictInputSchema: v.GenericSchema<unknown, VerdictInput> = rt.define<VerdictInput>("urn:urn-smith-tools:risk-scan:definition:verdict-input", rt.object({ invalid: CountSchema, split: rt.boolean(), atomicity: rt.boolean(), band: BandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["invalid", "split", "atomicity", "band"] }));

/**
 * The verdict and the exit code of the scan, 2 for invalid, 1 for split or blocked and 0 otherwise
 *
 * @intent Gives the shell the verdict and how to exit
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-result
 */
export type VerdictResultFields = {
  verdict: Verdict;
  "exit-code": rt.Decimal;
};

/**
 * The verdict and the exit code of the scan, 2 for invalid, 1 for split or blocked and 0 otherwise
 *
 * @intent Gives the shell the verdict and how to exit
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-result
 */
export type VerdictResult = VerdictResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verdict-result">;

/** The verdict and the exit code of the scan, 2 for invalid, 1 for split or blocked and 0 otherwise, before URN Smith checks it */
export type UncheckedVerdictResult = {
  verdict: UncheckedVerdict;
  "exit-code": rt.Decimal;
};

/**
 * The verdict and the exit code of the scan, 2 for invalid, 1 for split or blocked and 0 otherwise
 *
 * @intent Gives the shell the verdict and how to exit
 * @see urn:urn-smith-tools:risk-scan:definition:verdict-result
 */
export const VerdictResultSchema: v.GenericSchema<unknown, VerdictResult> = rt.define<VerdictResult>("urn:urn-smith-tools:risk-scan:definition:verdict-result", rt.object({ verdict: VerdictSchema, "exit-code": rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "exit-code"] }));

/**
 * The Effects that the commits of a file declare, in their order
 *
 * @intent Lists each Effect that a file takes from its commits
 * @see urn:urn-smith-tools:risk-scan:definition:effects
 */
export type Effects = Effect[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:effects">;

/** The Effects that the commits of a file declare, in their order, before URN Smith checks it */
export type UncheckedEffects = UncheckedEffect[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:effects">>;

/**
 * The Effects that the commits of a file declare, in their order
 *
 * @intent Lists each Effect that a file takes from its commits
 * @see urn:urn-smith-tools:risk-scan:definition:effects
 */
export const EffectsSchema: v.GenericSchema<unknown, Effects> = rt.define<Effects>("urn:urn-smith-tools:risk-scan:definition:effects", rt.list(EffectSchema));

/**
 * The Surfaces of the files that a commit changes
 *
 * @intent Tells which kinds of file one commit touches
 * @see urn:urn-smith-tools:risk-scan:definition:surfaces
 */
export type Surfaces = Surface[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:surfaces">;

/** The Surfaces of the files that a commit changes, before URN Smith checks it */
export type UncheckedSurfaces = UncheckedSurface[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:surfaces">>;

/**
 * The Surfaces of the files that a commit changes
 *
 * @intent Tells which kinds of file one commit touches
 * @see urn:urn-smith-tools:risk-scan:definition:surfaces
 */
export const SurfacesSchema: v.GenericSchema<unknown, Surfaces> = rt.define<Surfaces>("urn:urn-smith-tools:risk-scan:definition:surfaces", rt.list(SurfaceSchema));

/**
 * The Surface of a file, whether it is a lockfile that comes with its manifest, and the Effects of its commits
 *
 * @intent Gives unit-effect what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:effect-facts
 */
export type EffectFactsFields = {
  surface: Surface;
  lockfile: boolean;
  effects: Effects;
};

/**
 * The Surface of a file, whether it is a lockfile that comes with its manifest, and the Effects of its commits
 *
 * @intent Gives unit-effect what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:effect-facts
 */
export type EffectFacts = EffectFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:effect-facts">;

/** The Surface of a file, whether it is a lockfile that comes with its manifest, and the Effects of its commits, before URN Smith checks it */
export type UncheckedEffectFacts = {
  surface: UncheckedSurface;
  lockfile: boolean;
  effects: UncheckedEffects;
};

/**
 * The Surface of a file, whether it is a lockfile that comes with its manifest, and the Effects of its commits
 *
 * @intent Gives unit-effect what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:effect-facts
 */
export const EffectFactsSchema: v.GenericSchema<unknown, EffectFacts> = rt.define<EffectFacts>("urn:urn-smith-tools:risk-scan:definition:effect-facts", rt.object({ surface: SurfaceSchema, lockfile: rt.boolean(), effects: EffectsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "lockfile", "effects"] }));

/**
 * The strongest Effect that the commits of a file declare, the Effect that the scan checks, and whether the file only comes with a change
 *
 * @intent Holds the Effect of one file before its checks
 * @see urn:urn-smith-tools:risk-scan:definition:unit-effect
 */
export type UnitEffectFields = {
  declared: Effect;
  effect: Effect;
  companion: boolean;
};

/**
 * The strongest Effect that the commits of a file declare, the Effect that the scan checks, and whether the file only comes with a change
 *
 * @intent Holds the Effect of one file before its checks
 * @see urn:urn-smith-tools:risk-scan:definition:unit-effect
 */
export type UnitEffect = UnitEffectFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:unit-effect">;

/** The strongest Effect that the commits of a file declare, the Effect that the scan checks, and whether the file only comes with a change, before URN Smith checks it */
export type UncheckedUnitEffect = {
  declared: UncheckedEffect;
  effect: UncheckedEffect;
  companion: boolean;
};

/**
 * The strongest Effect that the commits of a file declare, the Effect that the scan checks, and whether the file only comes with a change
 *
 * @intent Holds the Effect of one file before its checks
 * @see urn:urn-smith-tools:risk-scan:definition:unit-effect
 */
export const UnitEffectSchema: v.GenericSchema<unknown, UnitEffect> = rt.define<UnitEffect>("urn:urn-smith-tools:risk-scan:definition:unit-effect", rt.object({ declared: EffectSchema, effect: EffectSchema, companion: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["declared", "effect", "companion"] }));

/**
 * The check that a failure comes from, lint for the form of a commit and verify for the proof of its claims
 *
 * @intent Names the two checks that make a pull request invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-kind
 */
export type CheckKind = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:check-kind">;

/** The check that a failure comes from, lint for the form of a commit and verify for the proof of its claims, before URN Smith checks it */
export type UncheckedCheckKind = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:check-kind">>;

/**
 * The check that a failure comes from, lint for the form of a commit and verify for the proof of its claims
 *
 * @intent Names the two checks that make a pull request invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-kind
 */
export const CheckKindSchema: v.GenericSchema<unknown, CheckKind> = rt.define<CheckKind>("urn:urn-smith-tools:risk-scan:definition:check-kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["lint", "verify"] }));

/**
 * The rule that a pull request breaks, which is also the rule of a commit message for a failure of the lint check
 *
 * @intent Names each reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:failure-name
 */
export type FailureName = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:failure-name">;

/** The rule that a pull request breaks, which is also the rule of a commit message for a failure of the lint check, before URN Smith checks it */
export type UncheckedFailureName = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:failure-name">>;

/**
 * The rule that a pull request breaks, which is also the rule of a commit message for a failure of the lint check
 *
 * @intent Names each reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:failure-name
 */
export const FailureNameSchema: v.GenericSchema<unknown, FailureName> = rt.define<FailureName>("urn:urn-smith-tools:risk-scan:definition:failure-name", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["trailer-effect-companion", "trailer-effect-type-compat", "flag-registered-off", "effect-none", "effect-additive", "effect-under-declared", "reversible"] }));

/**
 * A failed check, the rule that it breaks and the message that tells how
 *
 * @intent Reports one reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-failure
 */
export type CheckFailureFields = {
  check: CheckKind;
  rule: FailureName;
  message: string;
};

/**
 * A failed check, the rule that it breaks and the message that tells how
 *
 * @intent Reports one reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-failure
 */
export type CheckFailure = CheckFailureFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:check-failure">;

/** A failed check, the rule that it breaks and the message that tells how, before URN Smith checks it */
export type UncheckedCheckFailure = {
  check: UncheckedCheckKind;
  rule: UncheckedFailureName;
  message: string;
};

/**
 * A failed check, the rule that it breaks and the message that tells how
 *
 * @intent Reports one reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-failure
 */
export const CheckFailureSchema: v.GenericSchema<unknown, CheckFailure> = rt.define<CheckFailure>("urn:urn-smith-tools:risk-scan:definition:check-failure", rt.object({ check: CheckKindSchema, rule: FailureNameSchema, message: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["check", "rule", "message"] }));

/**
 * Failed checks, in the order of the checks
 *
 * @intent Lists every reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-failures
 */
export type CheckFailures = CheckFailure[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:check-failures">;

/** Failed checks, in the order of the checks, before URN Smith checks it */
export type UncheckedCheckFailures = UncheckedCheckFailure[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:check-failures">>;

/**
 * Failed checks, in the order of the checks
 *
 * @intent Lists every reason that a pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:check-failures
 */
export const CheckFailuresSchema: v.GenericSchema<unknown, CheckFailures> = rt.define<CheckFailures>("urn:urn-smith-tools:risk-scan:definition:check-failures", rt.list(CheckFailureSchema));

/**
 * The type and Effect of a commit, the Surfaces of the files it changes, its Flag trailers and the flags that the registry turns off
 *
 * @intent Gives commit-checks what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:commit-facts
 */
export type CommitFactsFields = {
  type: string;
  effect?: Effect;
  surfaces: Surfaces;
  flags: Values;
  "off-flags": Values;
};

/**
 * The type and Effect of a commit, the Surfaces of the files it changes, its Flag trailers and the flags that the registry turns off
 *
 * @intent Gives commit-checks what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:commit-facts
 */
export type CommitFacts = CommitFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:commit-facts">;

/** The type and Effect of a commit, the Surfaces of the files it changes, its Flag trailers and the flags that the registry turns off, before URN Smith checks it */
export type UncheckedCommitFacts = {
  type: string;
  effect?: UncheckedEffect;
  surfaces: UncheckedSurfaces;
  flags: UncheckedValues;
  "off-flags": UncheckedValues;
};

/**
 * The type and Effect of a commit, the Surfaces of the files it changes, its Flag trailers and the flags that the registry turns off
 *
 * @intent Gives commit-checks what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:commit-facts
 */
export const CommitFactsSchema: v.GenericSchema<unknown, CommitFacts> = rt.define<CommitFacts>("urn:urn-smith-tools:risk-scan:definition:commit-facts", rt.object({ type: rt.string(), effect: EffectSchema, surfaces: SurfacesSchema, flags: ValuesSchema, "off-flags": ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["type", "surfaces", "flags", "off-flags"] }));

/**
 * Every fact that the shell found about a file whose commits declare Effect additive
 *
 * @intent Gives additive-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:additive-facts
 */
export type AdditiveFactsFields = {
  "tests-touched": boolean;
  surface: Surface;
  status: Status;
  "schema-additive": boolean;
  "dependencies-narrowed": boolean;
  parsed: boolean;
  "lines-deleted": boolean;
  head: boolean;
  script: boolean;
  offending: LineNumbers;
  structured: boolean;
  subset: boolean;
};

/**
 * Every fact that the shell found about a file whose commits declare Effect additive
 *
 * @intent Gives additive-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:additive-facts
 */
export type AdditiveFacts = AdditiveFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:additive-facts">;

/** Every fact that the shell found about a file whose commits declare Effect additive, before URN Smith checks it */
export type UncheckedAdditiveFacts = {
  "tests-touched": boolean;
  surface: UncheckedSurface;
  status: UncheckedStatus;
  "schema-additive": boolean;
  "dependencies-narrowed": boolean;
  parsed: boolean;
  "lines-deleted": boolean;
  head: boolean;
  script: boolean;
  offending: UncheckedLineNumbers;
  structured: boolean;
  subset: boolean;
};

/**
 * Every fact that the shell found about a file whose commits declare Effect additive
 *
 * @intent Gives additive-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:additive-facts
 */
export const AdditiveFactsSchema: v.GenericSchema<unknown, AdditiveFacts> = rt.define<AdditiveFacts>("urn:urn-smith-tools:risk-scan:definition:additive-facts", rt.object({ "tests-touched": rt.boolean(), surface: SurfaceSchema, status: StatusSchema, "schema-additive": rt.boolean(), "dependencies-narrowed": rt.boolean(), parsed: rt.boolean(), "lines-deleted": rt.boolean(), head: rt.boolean(), script: rt.boolean(), offending: LineNumbersSchema, structured: rt.boolean(), subset: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tests-touched", "surface", "status", "schema-additive", "dependencies-narrowed", "parsed", "lines-deleted", "head", "script", "offending", "structured", "subset"] }));

/**
 * Every fact that the shell found to check the Effect of one file
 *
 * @intent Gives effect-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:verify-facts
 */
export type VerifyFactsFields = {
  surface: Surface;
  effect: Effect;
  companion: boolean;
  mechanical: boolean;
  "tests-touched": boolean;
  suite: Suite;
  coverage?: rt.Decimal;
  "d2-min-coverage": rt.Decimal;
  "additive-problems": Values;
  deleted: boolean;
  "exports-unreadable": boolean;
  "gone-exports": Values;
  "removed-flags": Values;
  destructive: Values;
  "removed-dependencies": Values;
};

/**
 * Every fact that the shell found to check the Effect of one file
 *
 * @intent Gives effect-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:verify-facts
 */
export type VerifyFacts = VerifyFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verify-facts">;

/** Every fact that the shell found to check the Effect of one file, before URN Smith checks it */
export type UncheckedVerifyFacts = {
  surface: UncheckedSurface;
  effect: UncheckedEffect;
  companion: boolean;
  mechanical: boolean;
  "tests-touched": boolean;
  suite: UncheckedSuite;
  coverage?: rt.Decimal;
  "d2-min-coverage": rt.Decimal;
  "additive-problems": UncheckedValues;
  deleted: boolean;
  "exports-unreadable": boolean;
  "gone-exports": UncheckedValues;
  "removed-flags": UncheckedValues;
  destructive: UncheckedValues;
  "removed-dependencies": UncheckedValues;
};

/**
 * Every fact that the shell found to check the Effect of one file
 *
 * @intent Gives effect-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:verify-facts
 */
export const VerifyFactsSchema: v.GenericSchema<unknown, VerifyFacts> = rt.define<VerifyFacts>("urn:urn-smith-tools:risk-scan:definition:verify-facts", rt.object({ surface: SurfaceSchema, effect: EffectSchema, companion: rt.boolean(), mechanical: rt.boolean(), "tests-touched": rt.boolean(), suite: SuiteSchema, coverage: rt.decimal(), "d2-min-coverage": rt.decimal(), "additive-problems": ValuesSchema, deleted: rt.boolean(), "exports-unreadable": rt.boolean(), "gone-exports": ValuesSchema, "removed-flags": ValuesSchema, destructive: ValuesSchema, "removed-dependencies": ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "effect", "companion", "mechanical", "tests-touched", "suite", "d2-min-coverage", "additive-problems", "deleted", "exports-unreadable", "gone-exports", "removed-flags", "destructive", "removed-dependencies"] }));

/**
 * The Effect of a file after its checks, how the scan proved it, whether the additive checks ran, and the checks that failed
 *
 * @intent Holds what the scan learned about the Effect of one file
 * @see urn:urn-smith-tools:risk-scan:definition:verify-result
 */
export type VerifyResultFields = {
  effect: Effect;
  verification?: Verification;
  "additive-checked": boolean;
  failures: CheckFailures;
};

/**
 * The Effect of a file after its checks, how the scan proved it, whether the additive checks ran, and the checks that failed
 *
 * @intent Holds what the scan learned about the Effect of one file
 * @see urn:urn-smith-tools:risk-scan:definition:verify-result
 */
export type VerifyResult = VerifyResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:verify-result">;

/** The Effect of a file after its checks, how the scan proved it, whether the additive checks ran, and the checks that failed, before URN Smith checks it */
export type UncheckedVerifyResult = {
  effect: UncheckedEffect;
  verification?: UncheckedVerification;
  "additive-checked": boolean;
  failures: UncheckedCheckFailures;
};

/**
 * The Effect of a file after its checks, how the scan proved it, whether the additive checks ran, and the checks that failed
 *
 * @intent Holds what the scan learned about the Effect of one file
 * @see urn:urn-smith-tools:risk-scan:definition:verify-result
 */
export const VerifyResultSchema: v.GenericSchema<unknown, VerifyResult> = rt.define<VerifyResult>("urn:urn-smith-tools:risk-scan:definition:verify-result", rt.object({ effect: EffectSchema, verification: VerificationSchema, "additive-checked": rt.boolean(), failures: CheckFailuresSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["effect", "additive-checked", "failures"] }));

/**
 * The added lines of a file, the lines behind its flag, and the modules and names that additive changes add
 *
 * @intent Gives call-site what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:call-site-facts
 */
export type CallSiteFactsFields = {
  path: string;
  status: Status;
  companion: boolean;
  verified: boolean;
  added: Lines;
  guarded: LineNumbers;
  "new-modules": Values;
  "new-names": Values;
};

/**
 * The added lines of a file, the lines behind its flag, and the modules and names that additive changes add
 *
 * @intent Gives call-site what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:call-site-facts
 */
export type CallSiteFacts = CallSiteFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:call-site-facts">;

/** The added lines of a file, the lines behind its flag, and the modules and names that additive changes add, before URN Smith checks it */
export type UncheckedCallSiteFacts = {
  path: string;
  status: UncheckedStatus;
  companion: boolean;
  verified: boolean;
  added: UncheckedLines;
  guarded: UncheckedLineNumbers;
  "new-modules": UncheckedValues;
  "new-names": UncheckedValues;
};

/**
 * The added lines of a file, the lines behind its flag, and the modules and names that additive changes add
 *
 * @intent Gives call-site what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:call-site-facts
 */
export const CallSiteFactsSchema: v.GenericSchema<unknown, CallSiteFacts> = rt.define<CallSiteFacts>("urn:urn-smith-tools:risk-scan:definition:call-site-facts", rt.object({ path: rt.string(), status: StatusSchema, companion: rt.boolean(), verified: rt.boolean(), added: LinesSchema, guarded: LineNumbersSchema, "new-modules": ValuesSchema, "new-names": ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "status", "companion", "verified", "added", "guarded", "new-modules", "new-names"] }));

/**
 * The Surface and Effect of a file, its destructive schema lines, whether the risk map marks its path irreversible, and its Reversible trailers
 *
 * @intent Gives reversible-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-facts
 */
export type ReversibleFactsFields = {
  surface: Surface;
  effect: Effect;
  destructive: Values;
  "irreversible-path": boolean;
  declared: Values;
};

/**
 * The Surface and Effect of a file, its destructive schema lines, whether the risk map marks its path irreversible, and its Reversible trailers
 *
 * @intent Gives reversible-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-facts
 */
export type ReversibleFacts = ReversibleFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reversible-facts">;

/** The Surface and Effect of a file, its destructive schema lines, whether the risk map marks its path irreversible, and its Reversible trailers, before URN Smith checks it */
export type UncheckedReversibleFacts = {
  surface: UncheckedSurface;
  effect: UncheckedEffect;
  destructive: UncheckedValues;
  "irreversible-path": boolean;
  declared: UncheckedValues;
};

/**
 * The Surface and Effect of a file, its destructive schema lines, whether the risk map marks its path irreversible, and its Reversible trailers
 *
 * @intent Gives reversible-check what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-facts
 */
export const ReversibleFactsSchema: v.GenericSchema<unknown, ReversibleFacts> = rt.define<ReversibleFacts>("urn:urn-smith-tools:risk-scan:definition:reversible-facts", rt.object({ surface: SurfaceSchema, effect: EffectSchema, destructive: ValuesSchema, "irreversible-path": rt.boolean(), declared: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "effect", "destructive", "irreversible-path", "declared"] }));

/**
 * Whether a deploy of the file can be undone, and the checks that failed
 *
 * @intent Holds the reversibility of one file
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-result
 */
export type ReversibleResultFields = {
  reversible: boolean;
  failures: CheckFailures;
};

/**
 * Whether a deploy of the file can be undone, and the checks that failed
 *
 * @intent Holds the reversibility of one file
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-result
 */
export type ReversibleResult = ReversibleResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reversible-result">;

/** Whether a deploy of the file can be undone, and the checks that failed, before URN Smith checks it */
export type UncheckedReversibleResult = {
  reversible: boolean;
  failures: UncheckedCheckFailures;
};

/**
 * Whether a deploy of the file can be undone, and the checks that failed
 *
 * @intent Holds the reversibility of one file
 * @see urn:urn-smith-tools:risk-scan:definition:reversible-result
 */
export const ReversibleResultSchema: v.GenericSchema<unknown, ReversibleResult> = rt.define<ReversibleResult>("urn:urn-smith-tools:risk-scan:definition:reversible-result", rt.object({ reversible: rt.boolean(), failures: CheckFailuresSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["reversible", "failures"] }));

/**
 * One changed file as the homogeneity checks see it, with the contract paths that its head text names
 *
 * @intent Gives the homogeneity checks the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:mix-unit
 */
export type MixUnitFields = {
  path: string;
  companion: boolean;
  effect: Effect;
  band: Band;
  surface: Surface;
  logic: Count;
  "moved-unchanged": boolean;
  references: Values;
};

/**
 * One changed file as the homogeneity checks see it, with the contract paths that its head text names
 *
 * @intent Gives the homogeneity checks the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:mix-unit
 */
export type MixUnit = MixUnitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:mix-unit">;

/** One changed file as the homogeneity checks see it, with the contract paths that its head text names, before URN Smith checks it */
export type UncheckedMixUnit = {
  path: string;
  companion: boolean;
  effect: UncheckedEffect;
  band: UncheckedBand;
  surface: UncheckedSurface;
  logic: UncheckedCount;
  "moved-unchanged": boolean;
  references: UncheckedValues;
};

/**
 * One changed file as the homogeneity checks see it, with the contract paths that its head text names
 *
 * @intent Gives the homogeneity checks the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:mix-unit
 */
export const MixUnitSchema: v.GenericSchema<unknown, MixUnit> = rt.define<MixUnit>("urn:urn-smith-tools:risk-scan:definition:mix-unit", rt.object({ path: rt.string(), companion: rt.boolean(), effect: EffectSchema, band: BandSchema, surface: SurfaceSchema, logic: CountSchema, "moved-unchanged": rt.boolean(), references: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "companion", "effect", "band", "surface", "logic", "moved-unchanged", "references"] }));

/**
 * The changed files of a pull request
 *
 * @intent Lists every file that the homogeneity checks read
 * @see urn:urn-smith-tools:risk-scan:definition:mix-units
 */
export type MixUnits = MixUnit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:mix-units">;

/** The changed files of a pull request, before URN Smith checks it */
export type UncheckedMixUnits = UncheckedMixUnit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:mix-units">>;

/**
 * The changed files of a pull request
 *
 * @intent Lists every file that the homogeneity checks read
 * @see urn:urn-smith-tools:risk-scan:definition:mix-units
 */
export const MixUnitsSchema: v.GenericSchema<unknown, MixUnits> = rt.define<MixUnits>("urn:urn-smith-tools:risk-scan:definition:mix-units", rt.list(MixUnitSchema));

/**
 * The changed files of a pull request and the dilution limits of the risk map
 *
 * @intent Gives homogeneity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:mix-facts
 */
export type MixFactsFields = {
  units: MixUnits;
  "dilution-share": rt.Decimal;
  "dilution-min-lines": Count;
};

/**
 * The changed files of a pull request and the dilution limits of the risk map
 *
 * @intent Gives homogeneity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:mix-facts
 */
export type MixFacts = MixFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:mix-facts">;

/** The changed files of a pull request and the dilution limits of the risk map, before URN Smith checks it */
export type UncheckedMixFacts = {
  units: UncheckedMixUnits;
  "dilution-share": rt.Decimal;
  "dilution-min-lines": UncheckedCount;
};

/**
 * The changed files of a pull request and the dilution limits of the risk map
 *
 * @intent Gives homogeneity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:mix-facts
 */
export const MixFactsSchema: v.GenericSchema<unknown, MixFacts> = rt.define<MixFacts>("urn:urn-smith-tools:risk-scan:definition:mix-facts", rt.object({ units: MixUnitsSchema, "dilution-share": rt.decimal(), "dilution-min-lines": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "dilution-share", "dilution-min-lines"] }));

/**
 * The homogeneity rules that a pull request breaks, its Effects from weakest to strongest, and the share of logic lines in its top band
 *
 * @intent Holds why a pull request must split
 * @see urn:urn-smith-tools:risk-scan:definition:mix-result
 */
export type MixResultFields = {
  failed: Values;
  effects: Effects;
  "top-band-share"?: rt.Decimal;
};

/**
 * The homogeneity rules that a pull request breaks, its Effects from weakest to strongest, and the share of logic lines in its top band
 *
 * @intent Holds why a pull request must split
 * @see urn:urn-smith-tools:risk-scan:definition:mix-result
 */
export type MixResult = MixResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:mix-result">;

/** The homogeneity rules that a pull request breaks, its Effects from weakest to strongest, and the share of logic lines in its top band, before URN Smith checks it */
export type UncheckedMixResult = {
  failed: UncheckedValues;
  effects: UncheckedEffects;
  "top-band-share"?: rt.Decimal;
};

/**
 * The homogeneity rules that a pull request breaks, its Effects from weakest to strongest, and the share of logic lines in its top band
 *
 * @intent Holds why a pull request must split
 * @see urn:urn-smith-tools:risk-scan:definition:mix-result
 */
export const MixResultSchema: v.GenericSchema<unknown, MixResult> = rt.define<MixResult>("urn:urn-smith-tools:risk-scan:definition:mix-result", rt.object({ failed: ValuesSchema, effects: EffectsSchema, "top-band-share": rt.decimal() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["failed", "effects"] }));

/**
 * Numbers of pull requests
 *
 * @intent Lists the open pull requests of a repository
 * @see urn:urn-smith-tools:risk-scan:definition:pr-numbers
 */
export type PrNumbers = Count[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:pr-numbers">;

/** Numbers of pull requests, before URN Smith checks it */
export type UncheckedPrNumbers = UncheckedCount[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:pr-numbers">>;

/**
 * Numbers of pull requests
 *
 * @intent Lists the open pull requests of a repository
 * @see urn:urn-smith-tools:risk-scan:definition:pr-numbers
 */
export const PrNumbersSchema: v.GenericSchema<unknown, PrNumbers> = rt.define<PrNumbers>("urn:urn-smith-tools:risk-scan:definition:pr-numbers", rt.list(CountSchema));

/**
 * The Effect of a contract file and whether code outside it still names one of its exports
 *
 * @intent Tells whether a removed contract still has consumers
 * @see urn:urn-smith-tools:risk-scan:definition:contract-use
 */
export type ContractUseFields = {
  effect: Effect;
  consumed: boolean;
};

/**
 * The Effect of a contract file and whether code outside it still names one of its exports
 *
 * @intent Tells whether a removed contract still has consumers
 * @see urn:urn-smith-tools:risk-scan:definition:contract-use
 */
export type ContractUse = ContractUseFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:contract-use">;

/** The Effect of a contract file and whether code outside it still names one of its exports, before URN Smith checks it */
export type UncheckedContractUse = {
  effect: UncheckedEffect;
  consumed: boolean;
};

/**
 * The Effect of a contract file and whether code outside it still names one of its exports
 *
 * @intent Tells whether a removed contract still has consumers
 * @see urn:urn-smith-tools:risk-scan:definition:contract-use
 */
export const ContractUseSchema: v.GenericSchema<unknown, ContractUse> = rt.define<ContractUse>("urn:urn-smith-tools:risk-scan:definition:contract-use", rt.object({ effect: EffectSchema, consumed: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["effect", "consumed"] }));

/**
 * The contract files of a change
 *
 * @intent Lists each contract file that the safe-consumers check reads
 * @see urn:urn-smith-tools:risk-scan:definition:contract-uses
 */
export type ContractUses = ContractUse[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:contract-uses">;

/** The contract files of a change, before URN Smith checks it */
export type UncheckedContractUses = UncheckedContractUse[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:contract-uses">>;

/**
 * The contract files of a change
 *
 * @intent Lists each contract file that the safe-consumers check reads
 * @see urn:urn-smith-tools:risk-scan:definition:contract-uses
 */
export const ContractUsesSchema: v.GenericSchema<unknown, ContractUses> = rt.define<ContractUses>("urn:urn-smith-tools:risk-scan:definition:contract-uses", rt.list(ContractUseSchema));

/**
 * Whether a flag that a change turns on is named on main outside the registry, and whether the change itself adds a line that names it
 *
 * @intent Tells whether a flag flip comes after its code
 * @see urn:urn-smith-tools:risk-scan:definition:flip-use
 */
export type FlipUseFields = {
  "on-main": boolean;
  "added-here": boolean;
};

/**
 * Whether a flag that a change turns on is named on main outside the registry, and whether the change itself adds a line that names it
 *
 * @intent Tells whether a flag flip comes after its code
 * @see urn:urn-smith-tools:risk-scan:definition:flip-use
 */
export type FlipUse = FlipUseFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:flip-use">;

/** Whether a flag that a change turns on is named on main outside the registry, and whether the change itself adds a line that names it, before URN Smith checks it */
export type UncheckedFlipUse = {
  "on-main": boolean;
  "added-here": boolean;
};

/**
 * Whether a flag that a change turns on is named on main outside the registry, and whether the change itself adds a line that names it
 *
 * @intent Tells whether a flag flip comes after its code
 * @see urn:urn-smith-tools:risk-scan:definition:flip-use
 */
export const FlipUseSchema: v.GenericSchema<unknown, FlipUse> = rt.define<FlipUse>("urn:urn-smith-tools:risk-scan:definition:flip-use", rt.object({ "on-main": rt.boolean(), "added-here": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["on-main", "added-here"] }));

/**
 * The flags that a change turns on
 *
 * @intent Lists each flag that the flag-flips-last check reads
 * @see urn:urn-smith-tools:risk-scan:definition:flip-uses
 */
export type FlipUses = FlipUse[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:flip-uses">;

/** The flags that a change turns on, before URN Smith checks it */
export type UncheckedFlipUses = UncheckedFlipUse[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:flip-uses">>;

/**
 * The flags that a change turns on
 *
 * @intent Lists each flag that the flag-flips-last check reads
 * @see urn:urn-smith-tools:risk-scan:definition:flip-uses
 */
export const FlipUsesSchema: v.GenericSchema<unknown, FlipUses> = rt.define<FlipUses>("urn:urn-smith-tools:risk-scan:definition:flip-uses", rt.list(FlipUseSchema));

/**
 * The added lines of the schema files of a change
 *
 * @intent Gives dropped-names the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:schema-lines
 */
export type SchemaLinesFields = {
  lines: Values;
};

/**
 * The added lines of the schema files of a change
 *
 * @intent Gives dropped-names the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:schema-lines
 */
export type SchemaLines = SchemaLinesFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:schema-lines">;

/** The added lines of the schema files of a change, before URN Smith checks it */
export type UncheckedSchemaLines = {
  lines: UncheckedValues;
};

/**
 * The added lines of the schema files of a change
 *
 * @intent Gives dropped-names the lines that it reads
 * @see urn:urn-smith-tools:risk-scan:definition:schema-lines
 */
export const SchemaLinesSchema: v.GenericSchema<unknown, SchemaLines> = rt.define<SchemaLines>("urn:urn-smith-tools:risk-scan:definition:schema-lines", rt.object({ lines: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lines"] }));

/**
 * Every fact that the atomicity checks read about a pull request that does not split
 *
 * @intent Gives atomicity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-facts
 */
export type AtomicityFactsFields = {
  split: boolean;
  suite: Suite;
  body: string;
  "open-prs"?: PrNumbers;
  effects: Effects;
  "schema-lines": Values;
  "dropped-used": boolean;
  contracts: ContractUses;
  flips: FlipUses;
};

/**
 * Every fact that the atomicity checks read about a pull request that does not split
 *
 * @intent Gives atomicity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-facts
 */
export type AtomicityFacts = AtomicityFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:atomicity-facts">;

/** Every fact that the atomicity checks read about a pull request that does not split, before URN Smith checks it */
export type UncheckedAtomicityFacts = {
  split: boolean;
  suite: UncheckedSuite;
  body: string;
  "open-prs"?: UncheckedPrNumbers;
  effects: UncheckedEffects;
  "schema-lines": UncheckedValues;
  "dropped-used": boolean;
  contracts: UncheckedContractUses;
  flips: UncheckedFlipUses;
};

/**
 * Every fact that the atomicity checks read about a pull request that does not split
 *
 * @intent Gives atomicity what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-facts
 */
export const AtomicityFactsSchema: v.GenericSchema<unknown, AtomicityFacts> = rt.define<AtomicityFacts>("urn:urn-smith-tools:risk-scan:definition:atomicity-facts", rt.object({ split: rt.boolean(), suite: SuiteSchema, body: rt.string(), "open-prs": PrNumbersSchema, effects: EffectsSchema, "schema-lines": ValuesSchema, "dropped-used": rt.boolean(), contracts: ContractUsesSchema, flips: FlipUsesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["split", "suite", "body", "effects", "schema-lines", "dropped-used", "contracts", "flips"] }));

/**
 * One changed file as the split plan sees it, with the head text of a docs file
 *
 * @intent Gives the split plan the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:split-unit
 */
export type SplitUnitFields = {
  path: string;
  effect: Effect;
  surface: Surface;
  band: Band;
  companion: boolean;
  s: Score;
  d: Score;
  rpn: Count;
  text?: string;
};

/**
 * One changed file as the split plan sees it, with the head text of a docs file
 *
 * @intent Gives the split plan the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:split-unit
 */
export type SplitUnit = SplitUnitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-unit">;

/** One changed file as the split plan sees it, with the head text of a docs file, before URN Smith checks it */
export type UncheckedSplitUnit = {
  path: string;
  effect: UncheckedEffect;
  surface: UncheckedSurface;
  band: UncheckedBand;
  companion: boolean;
  s: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedCount;
  text?: string;
};

/**
 * One changed file as the split plan sees it, with the head text of a docs file
 *
 * @intent Gives the split plan the facts of one file
 * @see urn:urn-smith-tools:risk-scan:definition:split-unit
 */
export const SplitUnitSchema: v.GenericSchema<unknown, SplitUnit> = rt.define<SplitUnit>("urn:urn-smith-tools:risk-scan:definition:split-unit", rt.object({ path: rt.string(), effect: EffectSchema, surface: SurfaceSchema, band: BandSchema, companion: rt.boolean(), s: ScoreSchema, d: ScoreSchema, rpn: CountSchema, text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "effect", "surface", "band", "companion", "s", "d", "rpn"] }));

/**
 * The changed files of a pull request, in the order of the diff
 *
 * @intent Lists every file that the split plan places
 * @see urn:urn-smith-tools:risk-scan:definition:split-units
 */
export type SplitUnits = SplitUnit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-units">;

/** The changed files of a pull request, in the order of the diff, before URN Smith checks it */
export type UncheckedSplitUnits = UncheckedSplitUnit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-units">>;

/**
 * The changed files of a pull request, in the order of the diff
 *
 * @intent Lists every file that the split plan places
 * @see urn:urn-smith-tools:risk-scan:definition:split-units
 */
export const SplitUnitsSchema: v.GenericSchema<unknown, SplitUnits> = rt.define<SplitUnits>("urn:urn-smith-tools:risk-scan:definition:split-units", rt.list(SplitUnitSchema));

/**
 * A commit and the paths that it changes
 *
 * @intent Tells the split plan which group each commit belongs to
 * @see urn:urn-smith-tools:risk-scan:definition:commit-paths
 */
export type CommitPathsFields = {
  sha: string;
  paths: Values;
};

/**
 * A commit and the paths that it changes
 *
 * @intent Tells the split plan which group each commit belongs to
 * @see urn:urn-smith-tools:risk-scan:definition:commit-paths
 */
export type CommitPaths = CommitPathsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:commit-paths">;

/** A commit and the paths that it changes, before URN Smith checks it */
export type UncheckedCommitPaths = {
  sha: string;
  paths: UncheckedValues;
};

/**
 * A commit and the paths that it changes
 *
 * @intent Tells the split plan which group each commit belongs to
 * @see urn:urn-smith-tools:risk-scan:definition:commit-paths
 */
export const CommitPathsSchema: v.GenericSchema<unknown, CommitPaths> = rt.define<CommitPaths>("urn:urn-smith-tools:risk-scan:definition:commit-paths", rt.object({ sha: rt.string(), paths: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["sha", "paths"] }));

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists every commit that the split plan places
 * @see urn:urn-smith-tools:risk-scan:definition:commit-path-list
 */
export type CommitPathList = CommitPaths[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:commit-path-list">;

/** The commits of a pull request, oldest first, before URN Smith checks it */
export type UncheckedCommitPathList = UncheckedCommitPaths[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:commit-path-list">>;

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists every commit that the split plan places
 * @see urn:urn-smith-tools:risk-scan:definition:commit-path-list
 */
export const CommitPathListSchema: v.GenericSchema<unknown, CommitPathList> = rt.define<CommitPathList>("urn:urn-smith-tools:risk-scan:definition:commit-path-list", rt.list(CommitPathsSchema));

/**
 * The files and commits of a pull request, its base and head, the flag registry that it flips, and the bands of the risk map
 *
 * @intent Gives split-plan what it plans
 * @see urn:urn-smith-tools:risk-scan:definition:split-facts
 */
export type SplitFactsFields = {
  units: SplitUnits;
  commits: CommitPathList;
  "merge-base": string;
  head: string;
  flips?: string;
  bands: Bands;
};

/**
 * The files and commits of a pull request, its base and head, the flag registry that it flips, and the bands of the risk map
 *
 * @intent Gives split-plan what it plans
 * @see urn:urn-smith-tools:risk-scan:definition:split-facts
 */
export type SplitFacts = SplitFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-facts">;

/** The files and commits of a pull request, its base and head, the flag registry that it flips, and the bands of the risk map, before URN Smith checks it */
export type UncheckedSplitFacts = {
  units: UncheckedSplitUnits;
  commits: UncheckedCommitPathList;
  "merge-base": string;
  head: string;
  flips?: string;
  bands: UncheckedBands;
};

/**
 * The files and commits of a pull request, its base and head, the flag registry that it flips, and the bands of the risk map
 *
 * @intent Gives split-plan what it plans
 * @see urn:urn-smith-tools:risk-scan:definition:split-facts
 */
export const SplitFactsSchema: v.GenericSchema<unknown, SplitFacts> = rt.define<SplitFacts>("urn:urn-smith-tools:risk-scan:definition:split-facts", rt.object({ units: SplitUnitsSchema, commits: CommitPathListSchema, "merge-base": rt.string(), head: rt.string(), flips: rt.string(), bands: BandsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "commits", "merge-base", "head", "bands"] }));

/**
 * The step of a safe rollout that a group of files belongs to
 *
 * @intent Orders the groups of a split from safest to riskiest
 * @see urn:urn-smith-tools:risk-scan:definition:split-step
 */
export type SplitStep = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-step">;

/** The step of a safe rollout that a group of files belongs to, before URN Smith checks it */
export type UncheckedSplitStep = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-step">>;

/**
 * The step of a safe rollout that a group of files belongs to
 *
 * @intent Orders the groups of a split from safest to riskiest
 * @see urn:urn-smith-tools:risk-scan:definition:split-step
 */
export const SplitStepSchema: v.GenericSchema<unknown, SplitStep> = rt.define<SplitStep>("urn:urn-smith-tools:risk-scan:definition:split-step", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["prepare", "expand-schema", "add-dark", "flip", "modify", "contract"] }));

/**
 * How to rebuild each group, by cherry-pick when each commit fits one group, and file by file otherwise
 *
 * @intent Names the two ways to split a pull request
 * @see urn:urn-smith-tools:risk-scan:definition:strategy
 */
export type Strategy = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:strategy">;

/** How to rebuild each group, by cherry-pick when each commit fits one group, and file by file otherwise, before URN Smith checks it */
export type UncheckedStrategy = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:strategy">>;

/**
 * How to rebuild each group, by cherry-pick when each commit fits one group, and file by file otherwise
 *
 * @intent Names the two ways to split a pull request
 * @see urn:urn-smith-tools:risk-scan:definition:strategy
 */
export const StrategySchema: v.GenericSchema<unknown, Strategy> = rt.define<Strategy>("urn:urn-smith-tools:risk-scan:definition:strategy", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["cherry-pick", "file-level"] }));

/**
 * One pull request of a split, with its step, Effect, risk, band, paths and commits
 *
 * @intent Holds one part of a split plan
 * @see urn:urn-smith-tools:risk-scan:definition:split-group
 */
export type SplitGroupFields = {
  step: SplitStep;
  effect: Effect;
  risk: Count;
  band: Band;
  paths: Values;
  commits: Values;
};

/**
 * One pull request of a split, with its step, Effect, risk, band, paths and commits
 *
 * @intent Holds one part of a split plan
 * @see urn:urn-smith-tools:risk-scan:definition:split-group
 */
export type SplitGroup = SplitGroupFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-group">;

/** One pull request of a split, with its step, Effect, risk, band, paths and commits, before URN Smith checks it */
export type UncheckedSplitGroup = {
  step: UncheckedSplitStep;
  effect: UncheckedEffect;
  risk: UncheckedCount;
  band: UncheckedBand;
  paths: UncheckedValues;
  commits: UncheckedValues;
};

/**
 * One pull request of a split, with its step, Effect, risk, band, paths and commits
 *
 * @intent Holds one part of a split plan
 * @see urn:urn-smith-tools:risk-scan:definition:split-group
 */
export const SplitGroupSchema: v.GenericSchema<unknown, SplitGroup> = rt.define<SplitGroup>("urn:urn-smith-tools:risk-scan:definition:split-group", rt.object({ step: SplitStepSchema, effect: EffectSchema, risk: CountSchema, band: BandSchema, paths: ValuesSchema, commits: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["step", "effect", "risk", "band", "paths", "commits"] }));

/**
 * The pull requests of a split, in the order to merge them
 *
 * @intent Lists every part of a split plan
 * @see urn:urn-smith-tools:risk-scan:definition:split-groups
 */
export type SplitGroups = SplitGroup[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-groups">;

/** The pull requests of a split, in the order to merge them, before URN Smith checks it */
export type UncheckedSplitGroups = UncheckedSplitGroup[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-groups">>;

/**
 * The pull requests of a split, in the order to merge them
 *
 * @intent Lists every part of a split plan
 * @see urn:urn-smith-tools:risk-scan:definition:split-groups
 */
export const SplitGroupsSchema: v.GenericSchema<unknown, SplitGroups> = rt.define<SplitGroups>("urn:urn-smith-tools:risk-scan:definition:split-groups", rt.list(SplitGroupSchema));

/**
 * The strategy, groups, commits that span groups, and git commands of a split
 *
 * @intent Tells the author how to split a pull request
 * @see urn:urn-smith-tools:risk-scan:definition:split-plan
 */
export type SplitPlanFields = {
  strategy: Strategy;
  groups: SplitGroups;
  manual: Values;
  commands: Values;
};

/**
 * The strategy, groups, commits that span groups, and git commands of a split
 *
 * @intent Tells the author how to split a pull request
 * @see urn:urn-smith-tools:risk-scan:definition:split-plan
 */
export type SplitPlan = SplitPlanFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-plan">;

/** The strategy, groups, commits that span groups, and git commands of a split, before URN Smith checks it */
export type UncheckedSplitPlan = {
  strategy: UncheckedStrategy;
  groups: UncheckedSplitGroups;
  manual: UncheckedValues;
  commands: UncheckedValues;
};

/**
 * The strategy, groups, commits that span groups, and git commands of a split
 *
 * @intent Tells the author how to split a pull request
 * @see urn:urn-smith-tools:risk-scan:definition:split-plan
 */
export const SplitPlanSchema: v.GenericSchema<unknown, SplitPlan> = rt.define<SplitPlan>("urn:urn-smith-tools:risk-scan:definition:split-plan", rt.object({ strategy: StrategySchema, groups: SplitGroupsSchema, manual: ValuesSchema, commands: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["strategy", "groups", "manual", "commands"] }));

/**
 * A failed check as the comment shows it, with its commit and path when it has them
 *
 * @intent Gives the comment one line of the failed checks
 * @see urn:urn-smith-tools:risk-scan:definition:report-failure
 */
export type ReportFailureFields = {
  rule: string;
  message: string;
  commit?: string;
  path?: string;
};

/**
 * A failed check as the comment shows it, with its commit and path when it has them
 *
 * @intent Gives the comment one line of the failed checks
 * @see urn:urn-smith-tools:risk-scan:definition:report-failure
 */
export type ReportFailure = ReportFailureFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-failure">;

/** A failed check as the comment shows it, with its commit and path when it has them, before URN Smith checks it */
export type UncheckedReportFailure = {
  rule: string;
  message: string;
  commit?: string;
  path?: string;
};

/**
 * A failed check as the comment shows it, with its commit and path when it has them
 *
 * @intent Gives the comment one line of the failed checks
 * @see urn:urn-smith-tools:risk-scan:definition:report-failure
 */
export const ReportFailureSchema: v.GenericSchema<unknown, ReportFailure> = rt.define<ReportFailure>("urn:urn-smith-tools:risk-scan:definition:report-failure", rt.object({ rule: rt.string(), message: rt.string(), commit: rt.string(), path: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "message"] }));

/**
 * The failed checks of a pull request, in their order
 *
 * @intent Lists each failed check that the comment shows
 * @see urn:urn-smith-tools:risk-scan:definition:report-failures
 */
export type ReportFailures = ReportFailure[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-failures">;

/** The failed checks of a pull request, in their order, before URN Smith checks it */
export type UncheckedReportFailures = UncheckedReportFailure[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-failures">>;

/**
 * The failed checks of a pull request, in their order
 *
 * @intent Lists each failed check that the comment shows
 * @see urn:urn-smith-tools:risk-scan:definition:report-failures
 */
export const ReportFailuresSchema: v.GenericSchema<unknown, ReportFailures> = rt.define<ReportFailures>("urn:urn-smith-tools:risk-scan:definition:report-failures", rt.list(ReportFailureSchema));

/**
 * One scored file as the comment shows it
 *
 * @intent Gives the comment one row of its table
 * @see urn:urn-smith-tools:risk-scan:definition:report-unit
 */
export type ReportUnitFields = {
  path: string;
  s: Score;
  o: Score;
  d: Score;
  rpn: Count;
  reasons: Values;
};

/**
 * One scored file as the comment shows it
 *
 * @intent Gives the comment one row of its table
 * @see urn:urn-smith-tools:risk-scan:definition:report-unit
 */
export type ReportUnit = ReportUnitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-unit">;

/** One scored file as the comment shows it, before URN Smith checks it */
export type UncheckedReportUnit = {
  path: string;
  s: UncheckedScore;
  o: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedCount;
  reasons: UncheckedValues;
};

/**
 * One scored file as the comment shows it
 *
 * @intent Gives the comment one row of its table
 * @see urn:urn-smith-tools:risk-scan:definition:report-unit
 */
export const ReportUnitSchema: v.GenericSchema<unknown, ReportUnit> = rt.define<ReportUnit>("urn:urn-smith-tools:risk-scan:definition:report-unit", rt.object({ path: rt.string(), s: ScoreSchema, o: ScoreSchema, d: ScoreSchema, rpn: CountSchema, reasons: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "s", "o", "d", "rpn", "reasons"] }));

/**
 * The scored files of a pull request
 *
 * @intent Lists each file that the comment can show
 * @see urn:urn-smith-tools:risk-scan:definition:report-units
 */
export type ReportUnits = ReportUnit[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-units">;

/** The scored files of a pull request, before URN Smith checks it */
export type UncheckedReportUnits = UncheckedReportUnit[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-units">>;

/**
 * The scored files of a pull request
 *
 * @intent Lists each file that the comment can show
 * @see urn:urn-smith-tools:risk-scan:definition:report-units
 */
export const ReportUnitsSchema: v.GenericSchema<unknown, ReportUnits> = rt.define<ReportUnits>("urn:urn-smith-tools:risk-scan:definition:report-units", rt.list(ReportUnitSchema));

/**
 * The homogeneity rules that a pull request breaks and the plan that splits it
 *
 * @intent Gives the comment its split section
 * @see urn:urn-smith-tools:risk-scan:definition:report-split
 */
export type ReportSplitFields = {
  failed: Values;
  plan: SplitPlan;
};

/**
 * The homogeneity rules that a pull request breaks and the plan that splits it
 *
 * @intent Gives the comment its split section
 * @see urn:urn-smith-tools:risk-scan:definition:report-split
 */
export type ReportSplit = ReportSplitFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-split">;

/** The homogeneity rules that a pull request breaks and the plan that splits it, before URN Smith checks it */
export type UncheckedReportSplit = {
  failed: UncheckedValues;
  plan: UncheckedSplitPlan;
};

/**
 * The homogeneity rules that a pull request breaks and the plan that splits it
 *
 * @intent Gives the comment its split section
 * @see urn:urn-smith-tools:risk-scan:definition:report-split
 */
export const ReportSplitSchema: v.GenericSchema<unknown, ReportSplit> = rt.define<ReportSplit>("urn:urn-smith-tools:risk-scan:definition:report-split", rt.object({ failed: ValuesSchema, plan: SplitPlanSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["failed", "plan"] }));

/**
 * The verdict, risk, band and overrides of a pull request, its failed checks, its split, its atomicity, its scored files, and whether the scan runs in shadow mode
 *
 * @intent Gives risk-comment what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:comment-facts
 */
export type CommentFactsFields = {
  verdict: Verdict;
  risk: Count;
  band: Band;
  overrides: Values;
  shadow: boolean;
  failures: ReportFailures;
  split?: ReportSplit;
  atomicity: Values;
  unmatched: Values;
  units: ReportUnits;
};

/**
 * The verdict, risk, band and overrides of a pull request, its failed checks, its split, its atomicity, its scored files, and whether the scan runs in shadow mode
 *
 * @intent Gives risk-comment what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:comment-facts
 */
export type CommentFacts = CommentFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:comment-facts">;

/** The verdict, risk, band and overrides of a pull request, its failed checks, its split, its atomicity, its scored files, and whether the scan runs in shadow mode, before URN Smith checks it */
export type UncheckedCommentFacts = {
  verdict: UncheckedVerdict;
  risk: UncheckedCount;
  band: UncheckedBand;
  overrides: UncheckedValues;
  shadow: boolean;
  failures: UncheckedReportFailures;
  split?: UncheckedReportSplit;
  atomicity: UncheckedValues;
  unmatched: UncheckedValues;
  units: UncheckedReportUnits;
};

/**
 * The verdict, risk, band and overrides of a pull request, its failed checks, its split, its atomicity, its scored files, and whether the scan runs in shadow mode
 *
 * @intent Gives risk-comment what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:comment-facts
 */
export const CommentFactsSchema: v.GenericSchema<unknown, CommentFacts> = rt.define<CommentFacts>("urn:urn-smith-tools:risk-scan:definition:comment-facts", rt.object({ verdict: VerdictSchema, risk: CountSchema, band: BandSchema, overrides: ValuesSchema, shadow: rt.boolean(), failures: ReportFailuresSchema, split: ReportSplitSchema, atomicity: ValuesSchema, unmatched: ValuesSchema, units: ReportUnitsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "risk", "band", "overrides", "shadow", "failures", "atomicity", "unmatched", "units"] }));

/**
 * The Effects, risk and band of a pull request
 *
 * @intent Gives squash-trailers what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:squash-facts
 */
export type SquashFactsFields = {
  effects: Effects;
  risk: Count;
  band: Band;
};

/**
 * The Effects, risk and band of a pull request
 *
 * @intent Gives squash-trailers what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:squash-facts
 */
export type SquashFacts = SquashFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:squash-facts">;

/** The Effects, risk and band of a pull request, before URN Smith checks it */
export type UncheckedSquashFacts = {
  effects: UncheckedEffects;
  risk: UncheckedCount;
  band: UncheckedBand;
};

/**
 * The Effects, risk and band of a pull request
 *
 * @intent Gives squash-trailers what it writes
 * @see urn:urn-smith-tools:risk-scan:definition:squash-facts
 */
export const SquashFactsSchema: v.GenericSchema<unknown, SquashFacts> = rt.define<SquashFacts>("urn:urn-smith-tools:risk-scan:definition:squash-facts", rt.object({ effects: EffectsSchema, risk: CountSchema, band: BandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["effects", "risk", "band"] }));

/**
 * The git log of a file, one record for each commit with its time, subject and Incident trailers, and the window of time that counts
 *
 * @intent Gives hotspot-count what it counts
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-facts
 */
export type HotspotFactsFields = {
  log: string;
  until: Count;
  "lookback-days": Count;
};

/**
 * The git log of a file, one record for each commit with its time, subject and Incident trailers, and the window of time that counts
 *
 * @intent Gives hotspot-count what it counts
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-facts
 */
export type HotspotFacts = HotspotFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:hotspot-facts">;

/** The git log of a file, one record for each commit with its time, subject and Incident trailers, and the window of time that counts, before URN Smith checks it */
export type UncheckedHotspotFacts = {
  log: string;
  until: UncheckedCount;
  "lookback-days": UncheckedCount;
};

/**
 * The git log of a file, one record for each commit with its time, subject and Incident trailers, and the window of time that counts
 *
 * @intent Gives hotspot-count what it counts
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-facts
 */
export const HotspotFactsSchema: v.GenericSchema<unknown, HotspotFacts> = rt.define<HotspotFacts>("urn:urn-smith-tools:risk-scan:definition:hotspot-facts", rt.object({ log: rt.string(), until: CountSchema, "lookback-days": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["log", "until", "lookback-days"] }));

/**
 * The text of a file, its path, and the contract files that it can import
 *
 * @intent Gives contract-references what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:reference-facts
 */
export type ReferenceFactsFields = {
  text?: string;
  from: string;
  targets: Values;
};

/**
 * The text of a file, its path, and the contract files that it can import
 *
 * @intent Gives contract-references what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:reference-facts
 */
export type ReferenceFacts = ReferenceFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reference-facts">;

/** The text of a file, its path, and the contract files that it can import, before URN Smith checks it */
export type UncheckedReferenceFacts = {
  text?: string;
  from: string;
  targets: UncheckedValues;
};

/**
 * The text of a file, its path, and the contract files that it can import
 *
 * @intent Gives contract-references what it reads
 * @see urn:urn-smith-tools:risk-scan:definition:reference-facts
 */
export const ReferenceFactsSchema: v.GenericSchema<unknown, ReferenceFacts> = rt.define<ReferenceFacts>("urn:urn-smith-tools:risk-scan:definition:reference-facts", rt.object({ text: rt.string(), from: rt.string(), targets: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["from", "targets"] }));

/**
 * The path of a file, and the JSON of its base and head when the shell could read them as JSON or YAML
 *
 * @intent Gives structure-compare what it compares
 * @see urn:urn-smith-tools:risk-scan:definition:structure-facts
 */
export type StructureFactsFields = {
  path: string;
  base?: string;
  head?: string;
};

/**
 * The path of a file, and the JSON of its base and head when the shell could read them as JSON or YAML
 *
 * @intent Gives structure-compare what it compares
 * @see urn:urn-smith-tools:risk-scan:definition:structure-facts
 */
export type StructureFacts = StructureFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:structure-facts">;

/** The path of a file, and the JSON of its base and head when the shell could read them as JSON or YAML, before URN Smith checks it */
export type UncheckedStructureFacts = {
  path: string;
  base?: string;
  head?: string;
};

/**
 * The path of a file, and the JSON of its base and head when the shell could read them as JSON or YAML
 *
 * @intent Gives structure-compare what it compares
 * @see urn:urn-smith-tools:risk-scan:definition:structure-facts
 */
export const StructureFactsSchema: v.GenericSchema<unknown, StructureFacts> = rt.define<StructureFacts>("urn:urn-smith-tools:risk-scan:definition:structure-facts", rt.object({ path: rt.string(), base: rt.string(), head: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path"] }));

/**
 * Whether a file holds JSON or YAML, whether its base and head hold the same data, and whether its head keeps every value of its base
 *
 * @intent Tells the Effect checks how the data of a file changed
 * @see urn:urn-smith-tools:risk-scan:definition:structure-result
 */
export type StructureResultFields = {
  structured: boolean;
  equal: boolean;
  subset: boolean;
};

/**
 * Whether a file holds JSON or YAML, whether its base and head hold the same data, and whether its head keeps every value of its base
 *
 * @intent Tells the Effect checks how the data of a file changed
 * @see urn:urn-smith-tools:risk-scan:definition:structure-result
 */
export type StructureResult = StructureResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:structure-result">;

/** Whether a file holds JSON or YAML, whether its base and head hold the same data, and whether its head keeps every value of its base, before URN Smith checks it */
export type UncheckedStructureResult = {
  structured: boolean;
  equal: boolean;
  subset: boolean;
};

/**
 * Whether a file holds JSON or YAML, whether its base and head hold the same data, and whether its head keeps every value of its base
 *
 * @intent Tells the Effect checks how the data of a file changed
 * @see urn:urn-smith-tools:risk-scan:definition:structure-result
 */
export const StructureResultSchema: v.GenericSchema<unknown, StructureResult> = rt.define<StructureResult>("urn:urn-smith-tools:risk-scan:definition:structure-result", rt.object({ structured: rt.boolean(), equal: rt.boolean(), subset: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["structured", "equal", "subset"] }));

/**
 * How far the scan enforces its verdict, from a shadow report to automatic merges
 *
 * @intent Names the four stages of the rollout of the scan
 * @see urn:urn-smith-tools:risk-scan:definition:rollout
 */
export type Rollout = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:rollout">;

/** How far the scan enforces its verdict, from a shadow report to automatic merges, before URN Smith checks it */
export type UncheckedRollout = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:rollout">>;

/**
 * How far the scan enforces its verdict, from a shadow report to automatic merges
 *
 * @intent Names the four stages of the rollout of the scan
 * @see urn:urn-smith-tools:risk-scan:definition:rollout
 */
export const RolloutSchema: v.GenericSchema<unknown, Rollout> = rt.define<Rollout>("urn:urn-smith-tools:risk-scan:definition:rollout", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["shadow", "hygiene", "bands", "auto"] }));

/**
 * The verdict, risk and rollout of a scan, and the labels of its pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:risk-scan:definition:status-facts
 */
export type StatusFactsFields = {
  verdict: Verdict;
  risk: Count;
  rollout: Rollout;
  labels: Values;
};

/**
 * The verdict, risk and rollout of a scan, and the labels of its pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:risk-scan:definition:status-facts
 */
export type StatusFacts = StatusFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:status-facts">;

/** The verdict, risk and rollout of a scan, and the labels of its pull request, before URN Smith checks it */
export type UncheckedStatusFacts = {
  verdict: UncheckedVerdict;
  risk: UncheckedCount;
  rollout: UncheckedRollout;
  labels: UncheckedValues;
};

/**
 * The verdict, risk and rollout of a scan, and the labels of its pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:risk-scan:definition:status-facts
 */
export const StatusFactsSchema: v.GenericSchema<unknown, StatusFacts> = rt.define<StatusFacts>("urn:urn-smith-tools:risk-scan:definition:status-facts", rt.object({ verdict: VerdictSchema, risk: CountSchema, rollout: RolloutSchema, labels: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "risk", "rollout", "labels"] }));

/**
 * The state of the commit status of the scan
 *
 * @intent Names the two states that the scan sets
 * @see urn:urn-smith-tools:risk-scan:definition:status-state
 */
export type StatusState = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:status-state">;

/** The state of the commit status of the scan, before URN Smith checks it */
export type UncheckedStatusState = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:status-state">>;

/**
 * The state of the commit status of the scan
 *
 * @intent Names the two states that the scan sets
 * @see urn:urn-smith-tools:risk-scan:definition:status-state
 */
export const StatusStateSchema: v.GenericSchema<unknown, StatusState> = rt.define<StatusState>("urn:urn-smith-tools:risk-scan:definition:status-state", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["success", "failure"] }));

/**
 * The risk label of a pull request, its stale risk labels, the state and description of its commit status, the verdict before this scan, and whether to clear approvals and merge on its own
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:risk-scan:definition:pr-status
 */
export type PrStatusFields = {
  label: string;
  stale: Values;
  state: StatusState;
  description: string;
  previous?: Verdict;
  dismiss: boolean;
  automerge: boolean;
};

/**
 * The risk label of a pull request, its stale risk labels, the state and description of its commit status, the verdict before this scan, and whether to clear approvals and merge on its own
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:risk-scan:definition:pr-status
 */
export type PrStatus = PrStatusFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:pr-status">;

/** The risk label of a pull request, its stale risk labels, the state and description of its commit status, the verdict before this scan, and whether to clear approvals and merge on its own, before URN Smith checks it */
export type UncheckedPrStatus = {
  label: string;
  stale: UncheckedValues;
  state: UncheckedStatusState;
  description: string;
  previous?: UncheckedVerdict;
  dismiss: boolean;
  automerge: boolean;
};

/**
 * The risk label of a pull request, its stale risk labels, the state and description of its commit status, the verdict before this scan, and whether to clear approvals and merge on its own
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:risk-scan:definition:pr-status
 */
export const PrStatusSchema: v.GenericSchema<unknown, PrStatus> = rt.define<PrStatus>("urn:urn-smith-tools:risk-scan:definition:pr-status", rt.object({ label: rt.string(), stale: ValuesSchema, state: StatusStateSchema, description: rt.string(), previous: VerdictSchema, dismiss: rt.boolean(), automerge: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["label", "stale", "state", "description", "dismiss", "automerge"] }));

/**
 * One reason of a risk score
 *
 * @intent Gives reason-words its one input
 * @see urn:urn-smith-tools:risk-scan:definition:reason-query
 */
export type ReasonQueryFields = {
  reason: Reason;
};

/**
 * One reason of a risk score
 *
 * @intent Gives reason-words its one input
 * @see urn:urn-smith-tools:risk-scan:definition:reason-query
 */
export type ReasonQuery = ReasonQueryFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:reason-query">;

/** One reason of a risk score, before URN Smith checks it */
export type UncheckedReasonQuery = {
  reason: UncheckedReason;
};

/**
 * One reason of a risk score
 *
 * @intent Gives reason-words its one input
 * @see urn:urn-smith-tools:risk-scan:definition:reason-query
 */
export const ReasonQuerySchema: v.GenericSchema<unknown, ReasonQuery> = rt.define<ReasonQuery>("urn:urn-smith-tools:risk-scan:definition:reason-query", rt.object({ reason: ReasonSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["reason"] }));

/**
 * The type of a commit, when its header has one, and whether it is a breaking change
 *
 * @intent Gives allowed-effects what decides
 * @see urn:urn-smith-tools:risk-scan:definition:commit-kind
 */
export type CommitKindFields = {
  type?: string;
  breaking: boolean;
};

/**
 * The type of a commit, when its header has one, and whether it is a breaking change
 *
 * @intent Gives allowed-effects what decides
 * @see urn:urn-smith-tools:risk-scan:definition:commit-kind
 */
export type CommitKind = CommitKindFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:commit-kind">;

/** The type of a commit, when its header has one, and whether it is a breaking change, before URN Smith checks it */
export type UncheckedCommitKind = {
  type?: string;
  breaking: boolean;
};

/**
 * The type of a commit, when its header has one, and whether it is a breaking change
 *
 * @intent Gives allowed-effects what decides
 * @see urn:urn-smith-tools:risk-scan:definition:commit-kind
 */
export const CommitKindSchema: v.GenericSchema<unknown, CommitKind> = rt.define<CommitKind>("urn:urn-smith-tools:risk-scan:definition:commit-kind", rt.object({ type: rt.string(), breaking: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["breaking"] }));

/**
 * The four-digit number at the start of the file name of a decision record
 *
 * @intent Names one record
 * @see urn:urn-smith-tools:risk-scan:definition:decision-number
 */
export type DecisionNumber = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:decision-number">;

/** The four-digit number at the start of the file name of a decision record, before URN Smith checks it */
export type UncheckedDecisionNumber = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:decision-number">>;

/**
 * The four-digit number at the start of the file name of a decision record
 *
 * @intent Names one record
 * @see urn:urn-smith-tools:risk-scan:definition:decision-number
 */
export const DecisionNumberSchema: v.GenericSchema<unknown, DecisionNumber> = rt.define<DecisionNumber>("urn:urn-smith-tools:risk-scan:definition:decision-number", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[0-9]{4}" }));

/**
 * The numbers of the decision records that exist
 *
 * @intent Tells a real record from a number that names none
 * @see urn:urn-smith-tools:risk-scan:definition:decision-numbers
 */
export type DecisionNumbers = DecisionNumber[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:decision-numbers">;

/** The numbers of the decision records that exist, before URN Smith checks it */
export type UncheckedDecisionNumbers = UncheckedDecisionNumber[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:decision-numbers">>;

/**
 * The numbers of the decision records that exist
 *
 * @intent Tells a real record from a number that names none
 * @see urn:urn-smith-tools:risk-scan:definition:decision-numbers
 */
export const DecisionNumbersSchema: v.GenericSchema<unknown, DecisionNumbers> = rt.define<DecisionNumbers>("urn:urn-smith-tools:risk-scan:definition:decision-numbers", rt.list(DecisionNumberSchema));

/**
 * The text of a commit message, the folder of the decision records, when docs-map.yml names one, and the numbers of the records in it
 *
 * @intent Gives decision-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:decision-facts
 */
export type DecisionFactsFields = {
  raw: RawMessage;
  folder?: string;
  records: DecisionNumbers;
};

/**
 * The text of a commit message, the folder of the decision records, when docs-map.yml names one, and the numbers of the records in it
 *
 * @intent Gives decision-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:decision-facts
 */
export type DecisionFacts = DecisionFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:decision-facts">;

/** The text of a commit message, the folder of the decision records, when docs-map.yml names one, and the numbers of the records in it, before URN Smith checks it */
export type UncheckedDecisionFacts = {
  raw: UncheckedRawMessage;
  folder?: string;
  records: UncheckedDecisionNumbers;
};

/**
 * The text of a commit message, the folder of the decision records, when docs-map.yml names one, and the numbers of the records in it
 *
 * @intent Gives decision-problems what it checks
 * @see urn:urn-smith-tools:risk-scan:definition:decision-facts
 */
export const DecisionFactsSchema: v.GenericSchema<unknown, DecisionFacts> = rt.define<DecisionFacts>("urn:urn-smith-tools:risk-scan:definition:decision-facts", rt.object({ raw: RawMessageSchema, folder: rt.string(), records: DecisionNumbersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw", "records"] }));

/**
 * Whether the base and the head of a pull request each have the file of the settings
 *
 * @intent Gives settings-source what decides
 * @see urn:urn-smith-tools:risk-scan:definition:settings-copies
 */
export type SettingsCopiesFields = {
  "on-base": boolean;
  "on-head": boolean;
};

/**
 * Whether the base and the head of a pull request each have the file of the settings
 *
 * @intent Gives settings-source what decides
 * @see urn:urn-smith-tools:risk-scan:definition:settings-copies
 */
export type SettingsCopies = SettingsCopiesFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:settings-copies">;

/** Whether the base and the head of a pull request each have the file of the settings, before URN Smith checks it */
export type UncheckedSettingsCopies = {
  "on-base": boolean;
  "on-head": boolean;
};

/**
 * Whether the base and the head of a pull request each have the file of the settings
 *
 * @intent Gives settings-source what decides
 * @see urn:urn-smith-tools:risk-scan:definition:settings-copies
 */
export const SettingsCopiesSchema: v.GenericSchema<unknown, SettingsCopies> = rt.define<SettingsCopies>("urn:urn-smith-tools:risk-scan:definition:settings-copies", rt.object({ "on-base": rt.boolean(), "on-head": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["on-base", "on-head"] }));

/**
 * The commit whose copy of the settings a check reads, or none when no commit has one
 *
 * @intent Names where the settings come from
 * @see urn:urn-smith-tools:risk-scan:definition:settings-source
 */
export type SettingsSource = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:settings-source">;

/** The commit whose copy of the settings a check reads, or none when no commit has one, before URN Smith checks it */
export type UncheckedSettingsSource = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:settings-source">>;

/**
 * The commit whose copy of the settings a check reads, or none when no commit has one
 *
 * @intent Names where the settings come from
 * @see urn:urn-smith-tools:risk-scan:definition:settings-source
 */
export const SettingsSourceSchema: v.GenericSchema<unknown, SettingsSource> = rt.define<SettingsSource>("urn:urn-smith-tools:risk-scan:definition:settings-source", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["base", "head", "none"] }));

/**
 * The old and the new name of an identifier in a file whose structure is the same
 *
 * @intent Holds one name that changed
 * @see urn:urn-smith-tools:risk-scan:definition:rename
 */
export type RenameFields = {
  from: string;
  to: string;
};

/**
 * The old and the new name of an identifier in a file whose structure is the same
 *
 * @intent Holds one name that changed
 * @see urn:urn-smith-tools:risk-scan:definition:rename
 */
export type Rename = RenameFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:rename">;

/** The old and the new name of an identifier in a file whose structure is the same, before URN Smith checks it */
export type UncheckedRename = {
  from: string;
  to: string;
};

/**
 * The old and the new name of an identifier in a file whose structure is the same
 *
 * @intent Holds one name that changed
 * @see urn:urn-smith-tools:risk-scan:definition:rename
 */
export const RenameSchema: v.GenericSchema<unknown, Rename> = rt.define<Rename>("urn:urn-smith-tools:risk-scan:definition:rename", rt.object({ from: rt.string(), to: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["from", "to"] }));

/**
 * The names that changed, in the order of the files
 *
 * @intent Lists each identifier that has another name
 * @see urn:urn-smith-tools:risk-scan:definition:renames
 */
export type Renames = Rename[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:renames">;

/** The names that changed, in the order of the files, before URN Smith checks it */
export type UncheckedRenames = UncheckedRename[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:renames">>;

/**
 * The names that changed, in the order of the files
 *
 * @intent Lists each identifier that has another name
 * @see urn:urn-smith-tools:risk-scan:definition:renames
 */
export const RenamesSchema: v.GenericSchema<unknown, Renames> = rt.define<Renames>("urn:urn-smith-tools:risk-scan:definition:renames", rt.list(RenameSchema));

/**
 * The names that changed in all files of a pull request
 *
 * @intent Gives rename-conflicts its one input
 * @see urn:urn-smith-tools:risk-scan:definition:rename-list
 */
export type RenameListFields = {
  renames: Renames;
};

/**
 * The names that changed in all files of a pull request
 *
 * @intent Gives rename-conflicts its one input
 * @see urn:urn-smith-tools:risk-scan:definition:rename-list
 */
export type RenameList = RenameListFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:rename-list">;

/** The names that changed in all files of a pull request, before URN Smith checks it */
export type UncheckedRenameList = {
  renames: UncheckedRenames;
};

/**
 * The names that changed in all files of a pull request
 *
 * @intent Gives rename-conflicts its one input
 * @see urn:urn-smith-tools:risk-scan:definition:rename-list
 */
export const RenameListSchema: v.GenericSchema<unknown, RenameList> = rt.define<RenameList>("urn:urn-smith-tools:risk-scan:definition:rename-list", rt.object({ renames: RenamesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["renames"] }));

/**
 * The status of a file, whether both of its versions have a text, whether the texts are the same, whether it is a script, whether its structure is the same, the names that changed in it, and the names whose new name differs between files
 *
 * @intent Gives mechanical-change what decides
 * @see urn:urn-smith-tools:risk-scan:definition:mechanical-facts
 */
export type MechanicalFactsFields = {
  status: Status;
  "both-texts": boolean;
  "same-text": boolean;
  script: boolean;
  "same-structure": boolean;
  renames: Renames;
  conflicts: Values;
};

/**
 * The status of a file, whether both of its versions have a text, whether the texts are the same, whether it is a script, whether its structure is the same, the names that changed in it, and the names whose new name differs between files
 *
 * @intent Gives mechanical-change what decides
 * @see urn:urn-smith-tools:risk-scan:definition:mechanical-facts
 */
export type MechanicalFacts = MechanicalFactsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:mechanical-facts">;

/** The status of a file, whether both of its versions have a text, whether the texts are the same, whether it is a script, whether its structure is the same, the names that changed in it, and the names whose new name differs between files, before URN Smith checks it */
export type UncheckedMechanicalFacts = {
  status: UncheckedStatus;
  "both-texts": boolean;
  "same-text": boolean;
  script: boolean;
  "same-structure": boolean;
  renames: UncheckedRenames;
  conflicts: UncheckedValues;
};

/**
 * The status of a file, whether both of its versions have a text, whether the texts are the same, whether it is a script, whether its structure is the same, the names that changed in it, and the names whose new name differs between files
 *
 * @intent Gives mechanical-change what decides
 * @see urn:urn-smith-tools:risk-scan:definition:mechanical-facts
 */
export const MechanicalFactsSchema: v.GenericSchema<unknown, MechanicalFacts> = rt.define<MechanicalFacts>("urn:urn-smith-tools:risk-scan:definition:mechanical-facts", rt.object({ status: StatusSchema, "both-texts": rt.boolean(), "same-text": rt.boolean(), script: rt.boolean(), "same-structure": rt.boolean(), renames: RenamesSchema, conflicts: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["status", "both-texts", "same-text", "script", "same-structure", "renames", "conflicts"] }));

/**
 * The version of the format of risk-map.yml and of the report
 *
 * @intent Refuses a file of a format that the scan does not know
 * @see urn:urn-smith-tools:risk-scan:definition:format-version
 */
export type FormatVersion = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:format-version">;

/** The version of the format of risk-map.yml and of the report, before URN Smith checks it */
export type UncheckedFormatVersion = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:format-version">>;

/**
 * The version of the format of risk-map.yml and of the report
 *
 * @intent Refuses a file of a format that the scan does not know
 * @see urn:urn-smith-tools:risk-scan:definition:format-version
 */
export const FormatVersionSchema: v.GenericSchema<unknown, FormatVersion> = rt.define<FormatVersion>("urn:urn-smith-tools:risk-scan:definition:format-version", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * A pattern of risk-map.yml in the style of .gitignore, with one character or more
 *
 * @intent Refuses an empty pattern
 * @see urn:urn-smith-tools:risk-scan:definition:map-pattern
 */
export type MapPattern = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:map-pattern">;

/** A pattern of risk-map.yml in the style of .gitignore, with one character or more, before URN Smith checks it */
export type UncheckedMapPattern = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:map-pattern">>;

/**
 * A pattern of risk-map.yml in the style of .gitignore, with one character or more
 *
 * @intent Refuses an empty pattern
 * @see urn:urn-smith-tools:risk-scan:definition:map-pattern
 */
export const MapPatternSchema: v.GenericSchema<unknown, MapPattern> = rt.define<MapPattern>("urn:urn-smith-tools:risk-scan:definition:map-pattern", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck$, { count: rt.Decimal.of("1") }));

/**
 * The patterns of one entry of risk-map.yml, in their order
 *
 * @intent Lets a later pattern win over an earlier one
 * @see urn:urn-smith-tools:risk-scan:definition:map-patterns
 */
export type MapPatterns = MapPattern[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:map-patterns">;

/** The patterns of one entry of risk-map.yml, in their order, before URN Smith checks it */
export type UncheckedMapPatterns = UncheckedMapPattern[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:map-patterns">>;

/**
 * The patterns of one entry of risk-map.yml, in their order
 *
 * @intent Lets a later pattern win over an earlier one
 * @see urn:urn-smith-tools:risk-scan:definition:map-patterns
 */
export const MapPatternsSchema: v.GenericSchema<unknown, MapPatterns> = rt.define<MapPatterns>("urn:urn-smith-tools:risk-scan:definition:map-patterns", rt.list(MapPatternSchema));

/**
 * A tier from 1 to 5, as a key of risk-map.yml
 *
 * @intent Refuses a tier that does not exist
 * @see urn:urn-smith-tools:risk-scan:definition:tier-name
 */
export type TierName = string & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-name">;

/** A tier from 1 to 5, as a key of risk-map.yml, before URN Smith checks it */
export type UncheckedTierName = string & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-name">>;

/**
 * A tier from 1 to 5, as a key of risk-map.yml
 *
 * @intent Refuses a tier that does not exist
 * @see urn:urn-smith-tools:risk-scan:definition:tier-name
 */
export const TierNameSchema: v.GenericSchema<unknown, TierName> = rt.define<TierName>("urn:urn-smith-tools:risk-scan:definition:tier-name", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[1-5]" }));

/**
 * The patterns of each Surface
 *
 * @intent Sorts each path into its Surface
 * @see urn:urn-smith-tools:risk-scan:definition:surface-patterns
 */
export type SurfacePatterns = { [key: string]: MapPatterns } & v.Brand<"urn:urn-smith-tools:risk-scan:definition:surface-patterns">;

/** The patterns of each Surface, before URN Smith checks it */
export type UncheckedSurfacePatterns = { [key: string]: UncheckedMapPatterns };

/**
 * The patterns of each Surface
 *
 * @intent Sorts each path into its Surface
 * @see urn:urn-smith-tools:risk-scan:definition:surface-patterns
 */
export const SurfacePatternsSchema: v.GenericSchema<unknown, SurfacePatterns> = rt.define<SurfacePatterns>("urn:urn-smith-tools:risk-scan:definition:surface-patterns", rt.map(SurfaceSchema, MapPatternsSchema));

/**
 * The patterns of each tier
 *
 * @intent Gives each path its tier
 * @see urn:urn-smith-tools:risk-scan:definition:tier-patterns
 */
export type TierPatterns = { [key: string]: MapPatterns } & v.Brand<"urn:urn-smith-tools:risk-scan:definition:tier-patterns">;

/** The patterns of each tier, before URN Smith checks it */
export type UncheckedTierPatterns = { [key: string]: UncheckedMapPatterns };

/**
 * The patterns of each tier
 *
 * @intent Gives each path its tier
 * @see urn:urn-smith-tools:risk-scan:definition:tier-patterns
 */
export const TierPatternsSchema: v.GenericSchema<unknown, TierPatterns> = rt.define<TierPatterns>("urn:urn-smith-tools:risk-scan:definition:tier-patterns", rt.map(TierNameSchema, MapPatternsSchema));

/**
 * A whole number, which can be negative
 *
 * @intent Holds a limit of a change in complexity
 * @see urn:urn-smith-tools:risk-scan:definition:whole-number
 */
export type WholeNumber = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:whole-number">;

/** A whole number, which can be negative, before URN Smith checks it */
export type UncheckedWholeNumber = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:whole-number">>;

/**
 * A whole number, which can be negative
 *
 * @intent Holds a limit of a change in complexity
 * @see urn:urn-smith-tools:risk-scan:definition:whole-number
 */
export const WholeNumberSchema: v.GenericSchema<unknown, WholeNumber> = rt.define<WholeNumber>("urn:urn-smith-tools:risk-scan:definition:whole-number", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }));

/**
 * A count of incidents, from 1
 *
 * @intent Keeps a file with no incident from counting as a hotspot
 * @see urn:urn-smith-tools:risk-scan:definition:incident-count
 */
export type IncidentCount = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:incident-count">;

/** A count of incidents, from 1, before URN Smith checks it */
export type UncheckedIncidentCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:incident-count">>;

/**
 * A count of incidents, from 1
 *
 * @intent Keeps a file with no incident from counting as a hotspot
 * @see urn:urn-smith-tools:risk-scan:definition:incident-count
 */
export const IncidentCountSchema: v.GenericSchema<unknown, IncidentCount> = rt.define<IncidentCount>("urn:urn-smith-tools:risk-scan:definition:incident-count", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * A share of 100
 *
 * @intent Holds a limit of test coverage
 * @see urn:urn-smith-tools:risk-scan:definition:percent
 */
export type Percent = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:percent">;

/** A share of 100, before URN Smith checks it */
export type UncheckedPercent = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:percent">>;

/**
 * A share of 100
 *
 * @intent Holds a limit of test coverage
 * @see urn:urn-smith-tools:risk-scan:definition:percent
 */
export const PercentSchema: v.GenericSchema<unknown, Percent> = rt.define<Percent>("urn:urn-smith-tools:risk-scan:definition:percent", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("100") }));

/**
 * A share of 1
 *
 * @intent Holds a limit of a part of a change
 * @see urn:urn-smith-tools:risk-scan:definition:share
 */
export type Share = rt.Decimal & v.Brand<"urn:urn-smith-tools:risk-scan:definition:share">;

/** A share of 1, before URN Smith checks it */
export type UncheckedShare = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:share">>;

/**
 * A share of 1
 *
 * @intent Holds a limit of a part of a change
 * @see urn:urn-smith-tools:risk-scan:definition:share
 */
export const ShareSchema: v.GenericSchema<unknown, Share> = rt.define<Share>("urn:urn-smith-tools:risk-scan:definition:share", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The Surface and the tier of a path that no pattern matches
 *
 * @intent Gives each path a Surface and a tier
 * @see urn:urn-smith-tools:risk-scan:definition:map-defaults
 */
export type MapDefaultsFields = {
  surface: Surface;
  tier: Tier;
};

/**
 * The Surface and the tier of a path that no pattern matches
 *
 * @intent Gives each path a Surface and a tier
 * @see urn:urn-smith-tools:risk-scan:definition:map-defaults
 */
export type MapDefaults = MapDefaultsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:map-defaults">;

/** The Surface and the tier of a path that no pattern matches, before URN Smith checks it */
export type UncheckedMapDefaults = {
  surface: UncheckedSurface;
  tier: UncheckedTier;
};

/**
 * The Surface and the tier of a path that no pattern matches
 *
 * @intent Gives each path a Surface and a tier
 * @see urn:urn-smith-tools:risk-scan:definition:map-defaults
 */
export const MapDefaultsSchema: v.GenericSchema<unknown, MapDefaults> = rt.define<MapDefaults>("urn:urn-smith-tools:risk-scan:definition:map-defaults", rt.object({ surface: SurfaceSchema, tier: TierSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "tier"] }));

/**
 * The most logic lines of a change with an Occurrence of 3, and with an Occurrence of 4
 *
 * @intent Scales the Occurrence by the size of a change
 * @see urn:urn-smith-tools:risk-scan:definition:logic-limits
 */
export type LogicLimitsFields = {
  "o3-max": Count;
  "o4-max": Count;
};

/**
 * The most logic lines of a change with an Occurrence of 3, and with an Occurrence of 4
 *
 * @intent Scales the Occurrence by the size of a change
 * @see urn:urn-smith-tools:risk-scan:definition:logic-limits
 */
export type LogicLimits = LogicLimitsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:logic-limits">;

/** The most logic lines of a change with an Occurrence of 3, and with an Occurrence of 4, before URN Smith checks it */
export type UncheckedLogicLimits = {
  "o3-max": UncheckedCount;
  "o4-max": UncheckedCount;
};

/**
 * The most logic lines of a change with an Occurrence of 3, and with an Occurrence of 4
 *
 * @intent Scales the Occurrence by the size of a change
 * @see urn:urn-smith-tools:risk-scan:definition:logic-limits
 */
export const LogicLimitsSchema: v.GenericSchema<unknown, LogicLimits> = rt.define<LogicLimits>("urn:urn-smith-tools:risk-scan:definition:logic-limits", rt.object({ "o3-max": CountSchema, "o4-max": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["o3-max", "o4-max"] }));

/**
 * The most added complexity that does not raise the Occurrence, and the most that raises it to 4
 *
 * @intent Scales the Occurrence by the branches that a change adds
 * @see urn:urn-smith-tools:risk-scan:definition:complexity-limits
 */
export type ComplexityLimitsFields = {
  "o3-max": WholeNumber;
  "o4-max": WholeNumber;
};

/**
 * The most added complexity that does not raise the Occurrence, and the most that raises it to 4
 *
 * @intent Scales the Occurrence by the branches that a change adds
 * @see urn:urn-smith-tools:risk-scan:definition:complexity-limits
 */
export type ComplexityLimits = ComplexityLimitsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:complexity-limits">;

/** The most added complexity that does not raise the Occurrence, and the most that raises it to 4, before URN Smith checks it */
export type UncheckedComplexityLimits = {
  "o3-max": UncheckedWholeNumber;
  "o4-max": UncheckedWholeNumber;
};

/**
 * The most added complexity that does not raise the Occurrence, and the most that raises it to 4
 *
 * @intent Scales the Occurrence by the branches that a change adds
 * @see urn:urn-smith-tools:risk-scan:definition:complexity-limits
 */
export const ComplexityLimitsSchema: v.GenericSchema<unknown, ComplexityLimits> = rt.define<ComplexityLimits>("urn:urn-smith-tools:risk-scan:definition:complexity-limits", rt.object({ "o3-max": WholeNumberSchema, "o4-max": WholeNumberSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["o3-max", "o4-max"] }));

/**
 * The days that the scan looks back for fixes, and the incidents that raise the Occurrence to 4 and to 5
 *
 * @intent Scales the Occurrence by the past of a file
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-limits
 */
export type HotspotLimitsFields = {
  "lookback-days": Count;
  "o4-incidents": IncidentCount;
  "o5-incidents": IncidentCount;
};

/**
 * The days that the scan looks back for fixes, and the incidents that raise the Occurrence to 4 and to 5
 *
 * @intent Scales the Occurrence by the past of a file
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-limits
 */
export type HotspotLimits = HotspotLimitsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:hotspot-limits">;

/** The days that the scan looks back for fixes, and the incidents that raise the Occurrence to 4 and to 5, before URN Smith checks it */
export type UncheckedHotspotLimits = {
  "lookback-days": UncheckedCount;
  "o4-incidents": UncheckedIncidentCount;
  "o5-incidents": UncheckedIncidentCount;
};

/**
 * The days that the scan looks back for fixes, and the incidents that raise the Occurrence to 4 and to 5
 *
 * @intent Scales the Occurrence by the past of a file
 * @see urn:urn-smith-tools:risk-scan:definition:hotspot-limits
 */
export const HotspotLimitsSchema: v.GenericSchema<unknown, HotspotLimits> = rt.define<HotspotLimits>("urn:urn-smith-tools:risk-scan:definition:hotspot-limits", rt.object({ "lookback-days": CountSchema, "o4-incidents": IncidentCountSchema, "o5-incidents": IncidentCountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lookback-days", "o4-incidents", "o5-incidents"] }));

/**
 * The limits of the logic lines, the complexity and the incidents of a file, and the patterns of concurrent code
 *
 * @intent Sets how likely a bug is
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-settings
 */
export type OccurrenceSettingsFields = {
  "logic-lines": LogicLimits;
  "complexity-delta": ComplexityLimits;
  hotspot: HotspotLimits;
  "concurrency-patterns": Values;
};

/**
 * The limits of the logic lines, the complexity and the incidents of a file, and the patterns of concurrent code
 *
 * @intent Sets how likely a bug is
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-settings
 */
export type OccurrenceSettings = OccurrenceSettingsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:occurrence-settings">;

/** The limits of the logic lines, the complexity and the incidents of a file, and the patterns of concurrent code, before URN Smith checks it */
export type UncheckedOccurrenceSettings = {
  "logic-lines": UncheckedLogicLimits;
  "complexity-delta": UncheckedComplexityLimits;
  hotspot: UncheckedHotspotLimits;
  "concurrency-patterns": UncheckedValues;
};

/**
 * The limits of the logic lines, the complexity and the incidents of a file, and the patterns of concurrent code
 *
 * @intent Sets how likely a bug is
 * @see urn:urn-smith-tools:risk-scan:definition:occurrence-settings
 */
export const OccurrenceSettingsSchema: v.GenericSchema<unknown, OccurrenceSettings> = rt.define<OccurrenceSettings>("urn:urn-smith-tools:risk-scan:definition:occurrence-settings", rt.object({ "logic-lines": LogicLimitsSchema, "complexity-delta": ComplexityLimitsSchema, hotspot: HotspotLimitsSchema, "concurrency-patterns": ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["logic-lines", "complexity-delta", "hotspot", "concurrency-patterns"] }));

/**
 * The path of the registry of feature flags
 *
 * @intent Tells the scan where to read which flags are off
 * @see urn:urn-smith-tools:risk-scan:definition:flag-settings
 */
export type FlagSettingsFields = {
  registry: string;
};

/**
 * The path of the registry of feature flags
 *
 * @intent Tells the scan where to read which flags are off
 * @see urn:urn-smith-tools:risk-scan:definition:flag-settings
 */
export type FlagSettings = FlagSettingsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:flag-settings">;

/** The path of the registry of feature flags, before URN Smith checks it */
export type UncheckedFlagSettings = {
  registry: string;
};

/**
 * The path of the registry of feature flags
 *
 * @intent Tells the scan where to read which flags are off
 * @see urn:urn-smith-tools:risk-scan:definition:flag-settings
 */
export const FlagSettingsSchema: v.GenericSchema<unknown, FlagSettings> = rt.define<FlagSettings>("urn:urn-smith-tools:risk-scan:definition:flag-settings", rt.object({ registry: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["registry"] }));

/**
 * The path of the coverage report, the coverage that a Detection of 2 and of 3 needs, the registry of the flags, and the patterns of the services with a canary
 *
 * @intent Sets how likely a check finds a bug
 * @see urn:urn-smith-tools:risk-scan:definition:detection-settings
 */
export type DetectionSettingsFields = {
  "coverage-report": string;
  "d2-min-coverage": Percent;
  "d3-min-coverage": Percent;
  flags?: FlagSettings;
  "canary-services"?: MapPatterns;
};

/**
 * The path of the coverage report, the coverage that a Detection of 2 and of 3 needs, the registry of the flags, and the patterns of the services with a canary
 *
 * @intent Sets how likely a check finds a bug
 * @see urn:urn-smith-tools:risk-scan:definition:detection-settings
 */
export type DetectionSettings = DetectionSettingsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:detection-settings">;

/** The path of the coverage report, the coverage that a Detection of 2 and of 3 needs, the registry of the flags, and the patterns of the services with a canary, before URN Smith checks it */
export type UncheckedDetectionSettings = {
  "coverage-report": string;
  "d2-min-coverage": UncheckedPercent;
  "d3-min-coverage": UncheckedPercent;
  flags?: UncheckedFlagSettings;
  "canary-services"?: UncheckedMapPatterns;
};

/**
 * The path of the coverage report, the coverage that a Detection of 2 and of 3 needs, the registry of the flags, and the patterns of the services with a canary
 *
 * @intent Sets how likely a check finds a bug
 * @see urn:urn-smith-tools:risk-scan:definition:detection-settings
 */
export const DetectionSettingsSchema: v.GenericSchema<unknown, DetectionSettings> = rt.define<DetectionSettings>("urn:urn-smith-tools:risk-scan:definition:detection-settings", rt.object({ "coverage-report": rt.string(), "d2-min-coverage": PercentSchema, "d3-min-coverage": PercentSchema, flags: FlagSettingsSchema, "canary-services": MapPatternsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["coverage-report", "d2-min-coverage", "d3-min-coverage"] }));

/**
 * The share of the riskiest band under which it counts as buried, and the lines of other changes that it takes
 *
 * @intent Sets when a pull request hides its riskiest part
 * @see urn:urn-smith-tools:risk-scan:definition:split-settings
 */
export type SplitSettingsFields = {
  "dilution-share": Share;
  "dilution-min-lines": Count;
};

/**
 * The share of the riskiest band under which it counts as buried, and the lines of other changes that it takes
 *
 * @intent Sets when a pull request hides its riskiest part
 * @see urn:urn-smith-tools:risk-scan:definition:split-settings
 */
export type SplitSettings = SplitSettingsFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:split-settings">;

/** The share of the riskiest band under which it counts as buried, and the lines of other changes that it takes, before URN Smith checks it */
export type UncheckedSplitSettings = {
  "dilution-share": UncheckedShare;
  "dilution-min-lines": UncheckedCount;
};

/**
 * The share of the riskiest band under which it counts as buried, and the lines of other changes that it takes
 *
 * @intent Sets when a pull request hides its riskiest part
 * @see urn:urn-smith-tools:risk-scan:definition:split-settings
 */
export const SplitSettingsSchema: v.GenericSchema<unknown, SplitSettings> = rt.define<SplitSettings>("urn:urn-smith-tools:risk-scan:definition:split-settings", rt.object({ "dilution-share": ShareSchema, "dilution-min-lines": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dilution-share", "dilution-min-lines"] }));

/**
 * The settings of risk-map.yml, with a hyphen for each underscore in a name. A file with no rollout is in shadow mode
 *
 * @intent Refuses a file that the scan cannot read, and names each problem in it
 * @see urn:urn-smith-tools:risk-scan:definition:risk-map
 */
export type RiskMapFields = {
  version: FormatVersion;
  rollout?: Rollout;
  defaults: MapDefaults;
  surfaces: SurfacePatterns;
  "instruction-imports"?: boolean;
  tiers: TierPatterns;
  "irreversible-paths"?: MapPatterns;
  occurrence: OccurrenceSettings;
  detection: DetectionSettings;
  bands: Bands;
  split: SplitSettings;
};

/**
 * The settings of risk-map.yml, with a hyphen for each underscore in a name. A file with no rollout is in shadow mode
 *
 * @intent Refuses a file that the scan cannot read, and names each problem in it
 * @see urn:urn-smith-tools:risk-scan:definition:risk-map
 */
export type RiskMap = RiskMapFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:risk-map">;

/** The settings of risk-map.yml, with a hyphen for each underscore in a name. A file with no rollout is in shadow mode, before URN Smith checks it */
export type UncheckedRiskMap = {
  version: UncheckedFormatVersion;
  rollout?: UncheckedRollout;
  defaults: UncheckedMapDefaults;
  surfaces: UncheckedSurfacePatterns;
  "instruction-imports"?: boolean;
  tiers: UncheckedTierPatterns;
  "irreversible-paths"?: UncheckedMapPatterns;
  occurrence: UncheckedOccurrenceSettings;
  detection: UncheckedDetectionSettings;
  bands: UncheckedBands;
  split: UncheckedSplitSettings;
};

/**
 * The settings of risk-map.yml, with a hyphen for each underscore in a name. A file with no rollout is in shadow mode
 *
 * @intent Refuses a file that the scan cannot read, and names each problem in it
 * @see urn:urn-smith-tools:risk-scan:definition:risk-map
 */
export const RiskMapSchema: v.GenericSchema<unknown, RiskMap> = rt.define<RiskMap>("urn:urn-smith-tools:risk-scan:definition:risk-map", rt.object({ version: FormatVersionSchema, rollout: RolloutSchema, defaults: MapDefaultsSchema, surfaces: SurfacePatternsSchema, "instruction-imports": rt.boolean(), tiers: TierPatternsSchema, "irreversible-paths": MapPatternsSchema, occurrence: OccurrenceSettingsSchema, detection: DetectionSettingsSchema, bands: BandsSchema, split: SplitSettingsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version", "defaults", "surfaces", "tiers", "occurrence", "detection", "bands", "split"] }));

/**
 * The patterns of concurrent code of risk-map.yml
 *
 * @intent Gives unreadable-patterns its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-list
 */
export type PatternListFields = {
  patterns: Values;
};

/**
 * The patterns of concurrent code of risk-map.yml
 *
 * @intent Gives unreadable-patterns its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-list
 */
export type PatternList = PatternListFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:pattern-list">;

/** The patterns of concurrent code of risk-map.yml, before URN Smith checks it */
export type UncheckedPatternList = {
  patterns: UncheckedValues;
};

/**
 * The patterns of concurrent code of risk-map.yml
 *
 * @intent Gives unreadable-patterns its one input
 * @see urn:urn-smith-tools:risk-scan:definition:pattern-list
 */
export const PatternListSchema: v.GenericSchema<unknown, PatternList> = rt.define<PatternList>("urn:urn-smith-tools:risk-scan:definition:pattern-list", rt.object({ patterns: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["patterns"] }));

/**
 * One changed file of the report, with its old path, its status, its Surface, tier and Effect, what the scan measured, its scores and band, the reasons for them, and the commits that change it
 *
 * @intent Tells the next step all that the scan knows about a file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-file
 */
export type ScoredFileFields = {
  path: string;
  "old-path"?: string;
  status: Status;
  surface: Surface;
  tier: Tier;
  effect: Effect;
  reversible: boolean;
  companion: boolean;
  lockfile: boolean;
  "logic-lines": Count;
  "complexity-delta": WholeNumber;
  "hotspot-incidents": Count;
  "diff-coverage"?: Percent;
  "rollout-control": boolean;
  verification?: Verification;
  s: Score;
  o: Score;
  d: Score;
  rpn: RiskBound;
  band: Band;
  "chance-of-a-bug": string;
  "chance-we-miss-it": string;
  reasons: Values;
  commits: Values;
};

/**
 * One changed file of the report, with its old path, its status, its Surface, tier and Effect, what the scan measured, its scores and band, the reasons for them, and the commits that change it
 *
 * @intent Tells the next step all that the scan knows about a file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-file
 */
export type ScoredFile = ScoredFileFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-file">;

/** One changed file of the report, with its old path, its status, its Surface, tier and Effect, what the scan measured, its scores and band, the reasons for them, and the commits that change it, before URN Smith checks it */
export type UncheckedScoredFile = {
  path: string;
  "old-path"?: string;
  status: UncheckedStatus;
  surface: UncheckedSurface;
  tier: UncheckedTier;
  effect: UncheckedEffect;
  reversible: boolean;
  companion: boolean;
  lockfile: boolean;
  "logic-lines": UncheckedCount;
  "complexity-delta": UncheckedWholeNumber;
  "hotspot-incidents": UncheckedCount;
  "diff-coverage"?: UncheckedPercent;
  "rollout-control": boolean;
  verification?: UncheckedVerification;
  s: UncheckedScore;
  o: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedRiskBound;
  band: UncheckedBand;
  "chance-of-a-bug": string;
  "chance-we-miss-it": string;
  reasons: UncheckedValues;
  commits: UncheckedValues;
};

/**
 * One changed file of the report, with its old path, its status, its Surface, tier and Effect, what the scan measured, its scores and band, the reasons for them, and the commits that change it
 *
 * @intent Tells the next step all that the scan knows about a file
 * @see urn:urn-smith-tools:risk-scan:definition:scored-file
 */
export const ScoredFileSchema: v.GenericSchema<unknown, ScoredFile> = rt.define<ScoredFile>("urn:urn-smith-tools:risk-scan:definition:scored-file", rt.object({ path: rt.string(), "old-path": rt.string(), status: StatusSchema, surface: SurfaceSchema, tier: TierSchema, effect: EffectSchema, reversible: rt.boolean(), companion: rt.boolean(), lockfile: rt.boolean(), "logic-lines": CountSchema, "complexity-delta": WholeNumberSchema, "hotspot-incidents": CountSchema, "diff-coverage": PercentSchema, "rollout-control": rt.boolean(), verification: VerificationSchema, s: ScoreSchema, o: ScoreSchema, d: ScoreSchema, rpn: RiskBoundSchema, band: BandSchema, "chance-of-a-bug": rt.string(), "chance-we-miss-it": rt.string(), reasons: ValuesSchema, commits: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "status", "surface", "tier", "effect", "reversible", "companion", "lockfile", "logic-lines", "complexity-delta", "hotspot-incidents", "rollout-control", "s", "o", "d", "rpn", "band", "chance-of-a-bug", "chance-we-miss-it", "reasons", "commits"] }));

/**
 * The changed files of the report
 *
 * @intent Holds each file of the pull request
 * @see urn:urn-smith-tools:risk-scan:definition:scored-files
 */
export type ScoredFiles = ScoredFile[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-files">;

/** The changed files of the report, before URN Smith checks it */
export type UncheckedScoredFiles = UncheckedScoredFile[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:scored-files">>;

/**
 * The changed files of the report
 *
 * @intent Holds each file of the pull request
 * @see urn:urn-smith-tools:risk-scan:definition:scored-files
 */
export const ScoredFilesSchema: v.GenericSchema<unknown, ScoredFiles> = rt.define<ScoredFiles>("urn:urn-smith-tools:risk-scan:definition:scored-files", rt.list(ScoredFileSchema));

/**
 * A failed check of the report, its rule, its message, and the path or the commit that it is about
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:risk-scan:definition:report-problem
 */
export type ReportProblemFields = {
  check: CheckKind;
  rule: string;
  message: string;
  path?: string;
  commit?: string;
};

/**
 * A failed check of the report, its rule, its message, and the path or the commit that it is about
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:risk-scan:definition:report-problem
 */
export type ReportProblem = ReportProblemFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-problem">;

/** A failed check of the report, its rule, its message, and the path or the commit that it is about, before URN Smith checks it */
export type UncheckedReportProblem = {
  check: UncheckedCheckKind;
  rule: string;
  message: string;
  path?: string;
  commit?: string;
};

/**
 * A failed check of the report, its rule, its message, and the path or the commit that it is about
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:risk-scan:definition:report-problem
 */
export const ReportProblemSchema: v.GenericSchema<unknown, ReportProblem> = rt.define<ReportProblem>("urn:urn-smith-tools:risk-scan:definition:report-problem", rt.object({ check: CheckKindSchema, rule: rt.string(), message: rt.string(), path: rt.string(), commit: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["check", "rule", "message"] }));

/**
 * The failed checks of the report
 *
 * @intent Holds each reason that the pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:report-problems
 */
export type ReportProblems = ReportProblem[] & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-problems">;

/** The failed checks of the report, before URN Smith checks it */
export type UncheckedReportProblems = UncheckedReportProblem[] & Partial<v.Brand<"urn:urn-smith-tools:risk-scan:definition:report-problems">>;

/**
 * The failed checks of the report
 *
 * @intent Holds each reason that the pull request is invalid
 * @see urn:urn-smith-tools:risk-scan:definition:report-problems
 */
export const ReportProblemsSchema: v.GenericSchema<unknown, ReportProblems> = rt.define<ReportProblems>("urn:urn-smith-tools:risk-scan:definition:report-problems", rt.list(ReportProblemSchema));

/**
 * The checks that say the pull request is not safe to merge alone
 *
 * @intent Holds the checks that failed
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-result
 */
export type AtomicityResultFields = {
  failed: Values;
};

/**
 * The checks that say the pull request is not safe to merge alone
 *
 * @intent Holds the checks that failed
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-result
 */
export type AtomicityResult = AtomicityResultFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:atomicity-result">;

/** The checks that say the pull request is not safe to merge alone, before URN Smith checks it */
export type UncheckedAtomicityResult = {
  failed: UncheckedValues;
};

/**
 * The checks that say the pull request is not safe to merge alone
 *
 * @intent Holds the checks that failed
 * @see urn:urn-smith-tools:risk-scan:definition:atomicity-result
 */
export const AtomicityResultSchema: v.GenericSchema<unknown, AtomicityResult> = rt.define<AtomicityResult>("urn:urn-smith-tools:risk-scan:definition:atomicity-result", rt.object({ failed: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["failed"] }));

/**
 * The file that the scan writes for the next step, with a hyphen for each underscore in a name and with no empty value
 *
 * @intent Lets the next step read only a report that the scan wrote
 * @see urn:urn-smith-tools:risk-scan:definition:report
 */
export type ReportFields = {
  "schema-version": FormatVersion;
  rollout: Rollout;
  base: string;
  head: string;
  verdict: Verdict;
  risk: Count;
  band: Band;
  overrides: Values;
  units: ScoredFiles;
  unmatched: Paths;
  invalid: ReportProblems;
  homogeneity: MixResult;
  atomicity: AtomicityResult;
  "split-plan"?: SplitPlan;
};

/**
 * The file that the scan writes for the next step, with a hyphen for each underscore in a name and with no empty value
 *
 * @intent Lets the next step read only a report that the scan wrote
 * @see urn:urn-smith-tools:risk-scan:definition:report
 */
export type Report = ReportFields & v.Brand<"urn:urn-smith-tools:risk-scan:definition:report">;

/** The file that the scan writes for the next step, with a hyphen for each underscore in a name and with no empty value, before URN Smith checks it */
export type UncheckedReport = {
  "schema-version": UncheckedFormatVersion;
  rollout: UncheckedRollout;
  base: string;
  head: string;
  verdict: UncheckedVerdict;
  risk: UncheckedCount;
  band: UncheckedBand;
  overrides: UncheckedValues;
  units: UncheckedScoredFiles;
  unmatched: UncheckedPaths;
  invalid: UncheckedReportProblems;
  homogeneity: UncheckedMixResult;
  atomicity: UncheckedAtomicityResult;
  "split-plan"?: UncheckedSplitPlan;
};

/**
 * The file that the scan writes for the next step, with a hyphen for each underscore in a name and with no empty value
 *
 * @intent Lets the next step read only a report that the scan wrote
 * @see urn:urn-smith-tools:risk-scan:definition:report
 */
export const ReportSchema: v.GenericSchema<unknown, Report> = rt.define<Report>("urn:urn-smith-tools:risk-scan:definition:report", rt.object({ "schema-version": FormatVersionSchema, rollout: RolloutSchema, base: rt.string(), head: rt.string(), verdict: VerdictSchema, risk: CountSchema, band: BandSchema, overrides: ValuesSchema, units: ScoredFilesSchema, unmatched: PathsSchema, invalid: ReportProblemsSchema, homogeneity: MixResultSchema, atomicity: AtomicityResultSchema, "split-plan": SplitPlanSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["schema-version", "rollout", "base", "head", "verdict", "risk", "band", "overrides", "units", "unmatched", "invalid", "homogeneity", "atomicity"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface RiskScanImplementation {
  /**
   * Reads a message into its header, its type, scope and bang, its body and the trailers of its last paragraph
   *
   * @intent Reads every commit message the same way, after carriage returns and comment lines are gone
   * @see urn:urn-smith-tools:risk-scan:operation:parse-message
   */
  parseMessage(input: MessageTextFields): UncheckedMessage;
  /**
   * The values of the trailers whose key is the given key in any case, in their order
   *
   * @intent Finds what a message says under one trailer, as git reads trailer keys
   * @see urn:urn-smith-tools:risk-scan:operation:trailer-values
   */
  trailerValues(input: TrailerKeyFields): UncheckedValues;
  /**
   * True when the message has exactly one Effect trailer, and its value is one of the four Effects
   *
   * @intent Tells a clear claim of an Effect from a missing, repeated or unknown one
   * @see urn:urn-smith-tools:risk-scan:operation:has-declared-effect
   */
  hasDeclaredEffect(input: ReadMessageFields): boolean;
  /**
   * The Effect of the one Effect trailer, or an empty text when the message has none, more than one or an unknown value
   *
   * @intent Gives the risk scan the Effect that a commit claims, only when the claim is clear
   * @see urn:urn-smith-tools:risk-scan:operation:declared-effect
   */
  declaredEffect(input: ReadMessageFields): string;
  /**
   * The problems of the Effect, Flag, Reversible, Docs and Decision trailers of a message
   *
   * @intent Keeps each commit to one Effect that allowed-effects gives for its type, and each trailer to its form
   * @see urn:urn-smith-tools:risk-scan:operation:lint-trailers
   */
  lintTrailers(input: MessageTextFields): UncheckedProblems;
  /**
   * A problem for each trailer whose key is not one of the trailers that the tools read
   *
   * @intent Keeps trailers to the keys that the risk scan and the other tools know
   * @see urn:urn-smith-tools:risk-scan:operation:lint-footer
   */
  lintFooter(input: MessageTextFields): UncheckedProblems;
  /**
   * A problem when the body of a message is empty
   *
   * @intent Makes each commit say why the change matters
   * @see urn:urn-smith-tools:risk-scan:operation:lint-body
   */
  lintBody(input: MessageTextFields): UncheckedProblems;
  /**
   * The negation of a pattern, and its glob, with no slash at the end, no slash at the start, and **\/ before a pattern with no slash
   *
   * @intent Reads a pattern as .gitignore does, rooted when it starts with a slash and matched at any depth when it has no slash
   * @see urn:urn-smith-tools:risk-scan:operation:glob-rule
   */
  globRule(input: PatternTextFields): UncheckedGlobRule;
  /**
   * True when the last pattern that hits the path is not a negation
   *
   * @intent Lets a later negation, such as !*.test.ts, take a path back out of a list
   * @see urn:urn-smith-tools:risk-scan:operation:globs-match
   */
  globsMatch(input: HitsInputFields): boolean;
  /**
   * The first Surface in the order schema, contract, instruction, config, deps, code, build, test and docs that matches the path, or the fallback
   *
   * @intent Gives each path one Surface, the earliest that its globs name
   * @see urn:urn-smith-tools:risk-scan:operation:pick-surface
   */
  pickSurface(input: SurfaceHitsFields): UncheckedSurfacePick;
  /**
   * The highest tier whose globs match the path, or the fallback
   *
   * @intent Gives each path the tier of the most important part that names it
   * @see urn:urn-smith-tools:risk-scan:operation:pick-tier
   */
  pickTier(input: TierFactsFields): UncheckedTierPick;
  /**
   * Adds each file of the head that a line of the form @path in the texts names, relative to the folder of its file, to the files found
   *
   * @intent Treats each file that an instruction file imports as an instruction too
   * @see urn:urn-smith-tools:risk-scan:operation:import-step
   */
  importStep(input: ImportStateFields): UncheckedImportNext;
  /**
   * Each added line, trimmed, that drops, renames, updates or deletes, changes a column type, or adds NOT NULL with no DEFAULT
   *
   * @intent Finds the schema changes that lose data or break the code that reads them
   * @see urn:urn-smith-tools:risk-scan:operation:destructive-schema
   */
  destructiveSchema(input: SqlLinesFields): UncheckedValues;
  /**
   * True when each statement of the file, after comments, creates a table, adds a column that is not NOT NULL with no DEFAULT, or creates an index concurrently
   *
   * @intent Lets a schema change that only adds count as additive
   * @see urn:urn-smith-tools:risk-scan:operation:additive-schema
   */
  additiveSchema(input: SqlTextFields): boolean;
  /**
   * The added and deleted lines of a patch, numbered from the start of each hunk
   *
   * @intent Reads which lines of a file a change touches
   * @see urn:urn-smith-tools:risk-scan:operation:parse-hunks
   */
  parseHunks(input: PatchTextFields): UncheckedHunks;
  /**
   * Each changed file of the fields, with R for a rename and its two paths, and M for each code that is not A, D or R
   *
   * @intent Reads which files a change touches, and how
   * @see urn:urn-smith-tools:risk-scan:operation:parse-name-status
   */
  parseNameStatus(input: NameStatusFields): UncheckedChangeEntries;
  /**
   * The coverage of each file of an LCOV report, with paths relative to the root, and the most hits of each line
   *
   * @intent Reads which lines the tests ran
   * @see urn:urn-smith-tools:risk-scan:operation:parse-lcov
   */
  parseLcov(input: LcovTextFields): UncheckedCoverage;
  /**
   * The share of the added lines that the report knows that tests ran, rounded down, or 100 when it knows none of them
   *
   * @intent Gives Detection credit for added code that a test runs
   * @see urn:urn-smith-tools:risk-scan:operation:diff-coverage
   */
  diffCoverage(input: CoverageQueryFields): UncheckedCoverageResult;
  /**
   * The manifest next to a lockfile, such as package.json for package-lock.json, or an empty text for another file
   *
   * @intent Scores a lockfile change through the dependencies of its manifest
   * @see urn:urn-smith-tools:risk-scan:operation:manifest-of
   */
  manifestOf(input: PathTextFields): string;
  /**
   * The direct dependencies of a package.json that a change adds, removes and moves to another range, each sorted by name
   *
   * @intent Finds the dependency changes that need review
   * @see urn:urn-smith-tools:risk-scan:operation:dependency-diff
   */
  dependencyDiff(input: ManifestTextsFields): UncheckedDependencyDiff;
  /**
   * 5 for more than five changes, 4 for more than one, an added dependency or a major bump, 3 otherwise, and no score for none
   *
   * @intent Scores how often a dependency change goes wrong
   * @see urn:urn-smith-tools:risk-scan:operation:dependency-occurrence
   */
  dependencyOccurrence(input: DependencyChangesFields): UncheckedOccurrenceResult;
  /**
   * The added and deleted lines that hold code or text that is not a comment, minus the pairs that differ only in white space
   *
   * @intent Scores a change by the logic that it adds or removes
   * @see urn:urn-smith-tools:risk-scan:operation:logic-lines
   */
  logicLines(input: LogicInputFields): UncheckedLogicResult;
  /**
   * Each flag of the registry, on when its value, or the default of an object value, is true, on or the text true
   *
   * @intent Reads which flags are on by default
   * @see urn:urn-smith-tools:risk-scan:operation:read-registry
   */
  readRegistry(input: RegistryTextFields): UncheckedRegistry;
  /**
   * The flags that are off at the base and on at the head, sorted
   *
   * @intent Finds the changes that turn a flag on for everyone
   * @see urn:urn-smith-tools:risk-scan:operation:flag-flips
   */
  flagFlips(input: RegistryPairFields): UncheckedValues;
  /**
   * The flags of the base that the head does not have, sorted
   *
   * @intent Finds the flags that a change removes
   * @see urn:urn-smith-tools:risk-scan:operation:removed-flags
   */
  removedFlags(input: RegistryPairFields): UncheckedValues;
  /**
   * True when the base and the head have the same flags, in any order
   *
   * @intent Tells a change of flag values from a change of which flags exist
   * @see urn:urn-smith-tools:risk-scan:operation:only-values-changed
   */
  onlyValuesChanged(input: RegistryPairFields): boolean;
  /**
   * The Severity from the Surface, tier and reversibility, the highest Occurrence signal, and the Detection from the strongest check of a file
   *
   * @intent Scores one changed file by the FMEA method of the risk map
   * @see urn:urn-smith-tools:risk-scan:operation:unit-score
   */
  unitScore(input: UnitFactsFields): UncheckedUnitScore;
  /**
   * The measured coverage, or 100 for a file of only types, or 0 for an executable file that a given report lacks, or no value
   *
   * @intent Tells a file with no coverage signal from a file that no test runs
   * @see urn:urn-smith-tools:risk-scan:operation:coverage-value
   */
  coverageValue(input: CoverageFactsFields): UncheckedCoverageValue;
  /**
   * The band whose range holds the score, or blocked when no range holds it
   *
   * @intent Maps a risk score to the band that sets the review
   * @see urn:urn-smith-tools:risk-scan:operation:band-of
   */
  bandOf(input: BandQueryFields): UncheckedBand;
  /**
   * The highest risk score of the files, with review for a Severity of 4, elevated for 5, and blocked for a Severity of 4 or more with a Detection of 5
   *
   * @intent Scores a whole pull request by its riskiest file, with floors for severe changes
   * @see urn:urn-smith-tools:risk-scan:operation:score-group
   */
  scoreGroup(input: GroupInputFields): UncheckedGroupScore;
  /**
   * Invalid when a check failed, then split, then blocked when atomicity failed, and otherwise the band
   *
   * @intent Decides what happens to a pull request, from the worst problem down
   * @see urn:urn-smith-tools:risk-scan:operation:verdict-of
   */
  verdictOf(input: VerdictInputFields): UncheckedVerdictResult;
  /**
   * The strongest Effect of the commits of a file, and none for a test, a docs file or a lockfile that comes with its manifest
   *
   * @intent Finds the Effect that the scan checks for each file
   * @see urn:urn-smith-tools:risk-scan:operation:unit-effect
   */
  unitEffect(input: EffectFactsFields): UncheckedUnitEffect;
  /**
   * The failures of a commit that claims an Effect on only test or docs files, a chore that changes more than dependencies, or a Flag that the registry does not turn off
   *
   * @intent Keeps each commit to an Effect and a Flag that its files allow
   * @see urn:urn-smith-tools:risk-scan:operation:commit-checks
   */
  commitChecks(input: CommitFactsFields): UncheckedCheckFailures;
  /**
   * The reasons that a file of Effect additive may change existing behavior, in the order of the checks
   *
   * @intent Proves that an additive change only adds
   * @see urn:urn-smith-tools:risk-scan:operation:additive-problems
   */
  additiveProblems(input: AdditiveFactsFields): UncheckedValues;
  /**
   * How the scan proves the Effect of a file, and the failures of an Effect none or additive that no check proves, or of a removal under a weaker Effect
   *
   * @intent Checks that each file does no more than its Effect says
   * @see urn:urn-smith-tools:risk-scan:operation:effect-check
   */
  effectCheck(input: VerifyFactsFields): UncheckedVerifyResult;
  /**
   * The failure of the first added line that calls a new module or a new name outside a flag check
   *
   * @intent Keeps new code unreachable until its flag turns on
   * @see urn:urn-smith-tools:risk-scan:operation:call-site
   */
  callSite(input: CallSiteFactsFields): UncheckedCheckFailures;
  /**
   * False when a detector or a Reversible trailer marks the file irreversible, with a failure for Reversible yes on a file that a detector marks
   *
   * @intent Finds each change that a deploy cannot undo
   * @see urn:urn-smith-tools:risk-scan:operation:reversible-check
   */
  reversibleCheck(input: ReversibleFactsFields): UncheckedReversibleResult;
  /**
   * H1 for more than one Effect, H2 for a top band diluted by other lines, H3 for schema with other files, and H4 for code that names a contract that changes
   *
   * @intent Finds a pull request that must split into safer parts
   * @see urn:urn-smith-tools:risk-scan:operation:homogeneity
   */
  homogeneity(input: MixFactsFields): UncheckedMixResult;
  /**
   * The tables and columns that DROP TABLE and DROP COLUMN lines drop, in their order
   *
   * @intent Names what a migration drops so the shell can find code that still reads it
   * @see urn:urn-smith-tools:risk-scan:operation:dropped-names
   */
  droppedNames(input: SchemaLinesFields): UncheckedValues;
  /**
   * The atomicity checks that a pull request fails, once each in their order, and none for a pull request that must split
   *
   * @intent Keeps each pull request safe to merge and deploy on its own
   * @see urn:urn-smith-tools:risk-scan:operation:atomicity
   */
  atomicity(input: AtomicityFactsFields): UncheckedValues;
  /**
   * Groups the files by rollout step, band and Effect, places each test, docs file and lockfile with the code it names, and writes the git commands of each group
   *
   * @intent Shows how to split a pull request into parts that are each safe to merge
   * @see urn:urn-smith-tools:risk-scan:operation:split-plan
   */
  splitPlan(input: SplitFactsFields): UncheckedSplitPlan;
  /**
   * The Markdown comment of a scan, with its verdict line, shadow note, failed checks, split plan, atomicity, unmatched paths and the ten riskiest files
   *
   * @intent Tells the author of a pull request its risk and what to fix
   * @see urn:urn-smith-tools:risk-scan:operation:risk-comment
   */
  riskComment(input: CommentFactsFields): string;
  /**
   * The Effect, Risk-Score and Risk-Band trailers of the squash commit, with the strongest Effect of the pull request
   *
   * @intent Carries the scan into the history of main
   * @see urn:urn-smith-tools:risk-scan:operation:squash-trailers
   */
  squashTrailers(input: SquashFactsFields): string;
  /**
   * The number of commits in the window that fix, revert or carry an Incident trailer
   *
   * @intent Finds how often a file broke before
   * @see urn:urn-smith-tools:risk-scan:operation:hotspot-count
   */
  hotspotCount(input: HotspotFactsFields): UncheckedCount;
  /**
   * The contract files that the text of a file imports, by a relative or a bare specifier, with or without its extension
   *
   * @intent Finds which files use a contract
   * @see urn:urn-smith-tools:risk-scan:operation:contract-references
   */
  contractReferences(input: ReferenceFactsFields): UncheckedValues;
  /**
   * Whether a JSON or YAML file holds the same data at its base and head, and whether its head keeps every value of its base
   *
   * @intent Tells a change of values from a change of shape
   * @see urn:urn-smith-tools:risk-scan:operation:structure-compare
   */
  structureCompare(input: StructureFactsFields): UncheckedStructureResult;
  /**
   * The label, commit status, approvals and automatic merge that a scan sets on its pull request, by its rollout
   *
   * @intent Applies the verdict to the pull request
   * @see urn:urn-smith-tools:risk-scan:operation:pr-status
   */
  prStatus(input: StatusFactsFields): UncheckedPrStatus;
  /**
   * The Effects that a commit can declare: none for style, refactor, docs, test, build and ci; none, modify and remove for chore; additive and modify for feat; modify for fix; none and modify for perf; modify and remove for instruction; each Effect for revert; modify and remove for each other breaking change; and no Effect for any other type. A chore can declare modify or remove only when it changes dependencies alone, which commit-checks checks
   *
   * @intent Ties what a commit says about behavior to its type
   * @see urn:urn-smith-tools:risk-scan:operation:allowed-effects
   */
  allowedEffects(input: CommitKindFields): UncheckedEffects;
  /**
   * A problem for each Decision trailer with a four-digit number that no record has, or one problem when docs-map.yml names no folder of records
   *
   * @intent Keeps each Decision trailer pointed at a record that a reader can open
   * @see urn:urn-smith-tools:risk-scan:operation:decision-problems
   */
  decisionProblems(input: DecisionFactsFields): UncheckedProblems;
  /**
   * The copy of the base when the base has one, then the copy of the head
   *
   * @intent Keeps a pull request from loosening the rules that check it
   * @see urn:urn-smith-tools:risk-scan:operation:settings-source
   */
  settingsSource(input: SettingsCopiesFields): UncheckedSettingsSource;
  /**
   * Each old name that got another new name than before, or whose new name was already the new name of another
   *
   * @intent Finds a rename that is not the same in every file
   * @see urn:urn-smith-tools:risk-scan:operation:rename-conflicts
   */
  renameConflicts(input: RenameListFields): UncheckedValues;
  /**
   * Yes for a modified or renamed file with a text in both versions, when the texts are the same, when a script has the same structure and none of its renames is a conflict, or when another file has the same structure
   *
   * @intent Proves that a change has no effect on behavior, whatever its commit declares
   * @see urn:urn-smith-tools:risk-scan:operation:mechanical-change
   */
  mechanicalChange(input: MechanicalFactsFields): boolean;
  /**
   * The patterns that are not regular expressions, in their order
   *
   * @intent Refuses a pattern that would match nothing with no word about it
   * @see urn:urn-smith-tools:risk-scan:operation:unreadable-patterns
   */
  unreadablePatterns(input: PatternListFields): UncheckedValues;
  /**
   * The reason in plain words, as the end of a sentence that starts with the file
   *
   * @intent Tells a reviewer who does not know the scan why a file has its score
   * @see urn:urn-smith-tools:risk-scan:operation:reason-words
   */
  reasonWords(input: ReasonQueryFields): string;
}

const parseMessage$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw"] }))];

/**
 * Reads a message into its header, its type, scope and bang, its body and the trailers of its last paragraph
 *
 * @intent Reads every commit message the same way, after carriage returns and comment lines are gone
 * @see urn:urn-smith-tools:risk-scan:operation:parse-message
 */
export function parseMessage(input: MessageTextFields): Message {
  input = rt.received(MessageTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:parse-message", ...parseMessage$rules);
  return rt.returned(MessageSchema, implementation.parseMessage(input), "urn:urn-smith-tools:risk-scan:operation:parse-message");
}

const trailerValues$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message", "key"] }))];

/**
 * The values of the trailers whose key is the given key in any case, in their order
 *
 * @intent Finds what a message says under one trailer, as git reads trailer keys
 * @see urn:urn-smith-tools:risk-scan:operation:trailer-values
 */
export function trailerValues(input: TrailerKeyFields): Values {
  input = rt.received(TrailerKeySchema, input, "urn:urn-smith-tools:risk-scan:operation:trailer-values", ...trailerValues$rules);
  return rt.returned(ValuesSchema, implementation.trailerValues(input), "urn:urn-smith-tools:risk-scan:operation:trailer-values");
}

const hasDeclaredEffect$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message"] }))];

/**
 * True when the message has exactly one Effect trailer, and its value is one of the four Effects
 *
 * @intent Tells a clear claim of an Effect from a missing, repeated or unknown one
 * @see urn:urn-smith-tools:risk-scan:operation:has-declared-effect
 */
export function hasDeclaredEffect(input: ReadMessageFields): boolean {
  input = rt.received(ReadMessageSchema, input, "urn:urn-smith-tools:risk-scan:operation:has-declared-effect", ...hasDeclaredEffect$rules);
  return rt.returned(rt.boolean(), implementation.hasDeclaredEffect(input), "urn:urn-smith-tools:risk-scan:operation:has-declared-effect");
}

const declaredEffect$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message"] }))];

/**
 * The Effect of the one Effect trailer, or an empty text when the message has none, more than one or an unknown value
 *
 * @intent Gives the risk scan the Effect that a commit claims, only when the claim is clear
 * @see urn:urn-smith-tools:risk-scan:operation:declared-effect
 */
export function declaredEffect(input: ReadMessageFields): string {
  input = rt.received(ReadMessageSchema, input, "urn:urn-smith-tools:risk-scan:operation:declared-effect", ...declaredEffect$rules);
  return rt.returned(rt.string(), implementation.declaredEffect(input), "urn:urn-smith-tools:risk-scan:operation:declared-effect");
}

const lintTrailers$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw"] }))];

/**
 * The problems of the Effect, Flag, Reversible, Docs and Decision trailers of a message
 *
 * @intent Keeps each commit to one Effect that allowed-effects gives for its type, and each trailer to its form
 * @see urn:urn-smith-tools:risk-scan:operation:lint-trailers
 */
export function lintTrailers(input: MessageTextFields): Problems {
  input = rt.received(MessageTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:lint-trailers", ...lintTrailers$rules);
  return rt.returned(ProblemsSchema, implementation.lintTrailers(input), "urn:urn-smith-tools:risk-scan:operation:lint-trailers");
}

const lintFooter$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw"] }))];

/**
 * A problem for each trailer whose key is not one of the trailers that the tools read
 *
 * @intent Keeps trailers to the keys that the risk scan and the other tools know
 * @see urn:urn-smith-tools:risk-scan:operation:lint-footer
 */
export function lintFooter(input: MessageTextFields): Problems {
  input = rt.received(MessageTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:lint-footer", ...lintFooter$rules);
  return rt.returned(ProblemsSchema, implementation.lintFooter(input), "urn:urn-smith-tools:risk-scan:operation:lint-footer");
}

const lintBody$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw"] }))];

/**
 * A problem when the body of a message is empty
 *
 * @intent Makes each commit say why the change matters
 * @see urn:urn-smith-tools:risk-scan:operation:lint-body
 */
export function lintBody(input: MessageTextFields): Problems {
  input = rt.received(MessageTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:lint-body", ...lintBody$rules);
  return rt.returned(ProblemsSchema, implementation.lintBody(input), "urn:urn-smith-tools:risk-scan:operation:lint-body");
}

const globRule$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["pattern"] }))];

/**
 * The negation of a pattern, and its glob, with no slash at the end, no slash at the start, and **\/ before a pattern with no slash
 *
 * @intent Reads a pattern as .gitignore does, rooted when it starts with a slash and matched at any depth when it has no slash
 * @see urn:urn-smith-tools:risk-scan:operation:glob-rule
 */
export function globRule(input: PatternTextFields): GlobRule {
  input = rt.received(PatternTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:glob-rule", ...globRule$rules);
  return rt.returned(GlobRuleSchema, implementation.globRule(input), "urn:urn-smith-tools:risk-scan:operation:glob-rule");
}

const globsMatch$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["hits"] }))];

/**
 * True when the last pattern that hits the path is not a negation
 *
 * @intent Lets a later negation, such as !*.test.ts, take a path back out of a list
 * @see urn:urn-smith-tools:risk-scan:operation:globs-match
 */
export function globsMatch(input: HitsInputFields): boolean {
  input = rt.received(HitsInputSchema, input, "urn:urn-smith-tools:risk-scan:operation:globs-match", ...globsMatch$rules);
  return rt.returned(rt.boolean(), implementation.globsMatch(input), "urn:urn-smith-tools:risk-scan:operation:globs-match");
}

const pickSurface$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["matched", "fallback"] }))];

/**
 * The first Surface in the order schema, contract, instruction, config, deps, code, build, test and docs that matches the path, or the fallback
 *
 * @intent Gives each path one Surface, the earliest that its globs name
 * @see urn:urn-smith-tools:risk-scan:operation:pick-surface
 */
export function pickSurface(input: SurfaceHitsFields): SurfacePick {
  input = rt.received(SurfaceHitsSchema, input, "urn:urn-smith-tools:risk-scan:operation:pick-surface", ...pickSurface$rules);
  return rt.returned(SurfacePickSchema, implementation.pickSurface(input), "urn:urn-smith-tools:risk-scan:operation:pick-surface");
}

const pickTier$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tiers", "fallback"] }))];

/**
 * The highest tier whose globs match the path, or the fallback
 *
 * @intent Gives each path the tier of the most important part that names it
 * @see urn:urn-smith-tools:risk-scan:operation:pick-tier
 */
export function pickTier(input: TierFactsFields): TierPick {
  input = rt.received(TierFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:pick-tier", ...pickTier$rules);
  return rt.returned(TierPickSchema, implementation.pickTier(input), "urn:urn-smith-tools:risk-scan:operation:pick-tier");
}

const importStep$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["existing", "found", "texts"] }))];

/**
 * Adds each file of the head that a line of the form @path in the texts names, relative to the folder of its file, to the files found
 *
 * @intent Treats each file that an instruction file imports as an instruction too
 * @see urn:urn-smith-tools:risk-scan:operation:import-step
 */
export function importStep(input: ImportStateFields): ImportNext {
  input = rt.received(ImportStateSchema, input, "urn:urn-smith-tools:risk-scan:operation:import-step", ...importStep$rules);
  return rt.returned(ImportNextSchema, implementation.importStep(input), "urn:urn-smith-tools:risk-scan:operation:import-step");
}

const destructiveSchema$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lines"] }))];

/**
 * Each added line, trimmed, that drops, renames, updates or deletes, changes a column type, or adds NOT NULL with no DEFAULT
 *
 * @intent Finds the schema changes that lose data or break the code that reads them
 * @see urn:urn-smith-tools:risk-scan:operation:destructive-schema
 */
export function destructiveSchema(input: SqlLinesFields): Values {
  input = rt.received(SqlLinesSchema, input, "urn:urn-smith-tools:risk-scan:operation:destructive-schema", ...destructiveSchema$rules);
  return rt.returned(ValuesSchema, implementation.destructiveSchema(input), "urn:urn-smith-tools:risk-scan:operation:destructive-schema");
}

const additiveSchema$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text"] }))];

/**
 * True when each statement of the file, after comments, creates a table, adds a column that is not NOT NULL with no DEFAULT, or creates an index concurrently
 *
 * @intent Lets a schema change that only adds count as additive
 * @see urn:urn-smith-tools:risk-scan:operation:additive-schema
 */
export function additiveSchema(input: SqlTextFields): boolean {
  input = rt.received(SqlTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:additive-schema", ...additiveSchema$rules);
  return rt.returned(rt.boolean(), implementation.additiveSchema(input), "urn:urn-smith-tools:risk-scan:operation:additive-schema");
}

const parseHunks$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["patch"] }))];

/**
 * The added and deleted lines of a patch, numbered from the start of each hunk
 *
 * @intent Reads which lines of a file a change touches
 * @see urn:urn-smith-tools:risk-scan:operation:parse-hunks
 */
export function parseHunks(input: PatchTextFields): Hunks {
  input = rt.received(PatchTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:parse-hunks", ...parseHunks$rules);
  return rt.returned(HunksSchema, implementation.parseHunks(input), "urn:urn-smith-tools:risk-scan:operation:parse-hunks");
}

const parseNameStatus$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["fields"] }))];

/**
 * Each changed file of the fields, with R for a rename and its two paths, and M for each code that is not A, D or R
 *
 * @intent Reads which files a change touches, and how
 * @see urn:urn-smith-tools:risk-scan:operation:parse-name-status
 */
export function parseNameStatus(input: NameStatusFields): ChangeEntries {
  input = rt.received(NameStatusSchema, input, "urn:urn-smith-tools:risk-scan:operation:parse-name-status", ...parseNameStatus$rules);
  return rt.returned(ChangeEntriesSchema, implementation.parseNameStatus(input), "urn:urn-smith-tools:risk-scan:operation:parse-name-status");
}

const parseLcov$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text", "root"] }))];

/**
 * The coverage of each file of an LCOV report, with paths relative to the root, and the most hits of each line
 *
 * @intent Reads which lines the tests ran
 * @see urn:urn-smith-tools:risk-scan:operation:parse-lcov
 */
export function parseLcov(input: LcovTextFields): Coverage {
  input = rt.received(LcovTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:parse-lcov", ...parseLcov$rules);
  return rt.returned(CoverageSchema, implementation.parseLcov(input), "urn:urn-smith-tools:risk-scan:operation:parse-lcov");
}

const diffCoverage$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["coverage", "path", "added"] }))];

/**
 * The share of the added lines that the report knows that tests ran, rounded down, or 100 when it knows none of them
 *
 * @intent Gives Detection credit for added code that a test runs
 * @see urn:urn-smith-tools:risk-scan:operation:diff-coverage
 */
export function diffCoverage(input: CoverageQueryFields): CoverageResult {
  input = rt.received(CoverageQuerySchema, input, "urn:urn-smith-tools:risk-scan:operation:diff-coverage", ...diffCoverage$rules);
  return rt.returned(CoverageResultSchema, implementation.diffCoverage(input), "urn:urn-smith-tools:risk-scan:operation:diff-coverage");
}

const manifestOf$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path"] }))];

/**
 * The manifest next to a lockfile, such as package.json for package-lock.json, or an empty text for another file
 *
 * @intent Scores a lockfile change through the dependencies of its manifest
 * @see urn:urn-smith-tools:risk-scan:operation:manifest-of
 */
export function manifestOf(input: PathTextFields): string {
  input = rt.received(PathTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:manifest-of", ...manifestOf$rules);
  return rt.returned(rt.string(), implementation.manifestOf(input), "urn:urn-smith-tools:risk-scan:operation:manifest-of");
}

const dependencyDiff$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: [] }))];

/**
 * The direct dependencies of a package.json that a change adds, removes and moves to another range, each sorted by name
 *
 * @intent Finds the dependency changes that need review
 * @see urn:urn-smith-tools:risk-scan:operation:dependency-diff
 */
export function dependencyDiff(input: ManifestTextsFields): DependencyDiff {
  input = rt.received(ManifestTextsSchema, input, "urn:urn-smith-tools:risk-scan:operation:dependency-diff", ...dependencyDiff$rules);
  return rt.returned(DependencyDiffSchema, implementation.dependencyDiff(input), "urn:urn-smith-tools:risk-scan:operation:dependency-diff");
}

const dependencyOccurrence$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["added", "removed", "bumped"] }))];

/**
 * 5 for more than five changes, 4 for more than one, an added dependency or a major bump, 3 otherwise, and no score for none
 *
 * @intent Scores how often a dependency change goes wrong
 * @see urn:urn-smith-tools:risk-scan:operation:dependency-occurrence
 */
export function dependencyOccurrence(input: DependencyChangesFields): OccurrenceResult {
  input = rt.received(DependencyChangesSchema, input, "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence", ...dependencyOccurrence$rules);
  return rt.returned(OccurrenceResultSchema, implementation.dependencyOccurrence(input), "urn:urn-smith-tools:risk-scan:operation:dependency-occurrence");
}

const logicLines$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "old-path", "added", "deleted"] }))];

/**
 * The added and deleted lines that hold code or text that is not a comment, minus the pairs that differ only in white space
 *
 * @intent Scores a change by the logic that it adds or removes
 * @see urn:urn-smith-tools:risk-scan:operation:logic-lines
 */
export function logicLines(input: LogicInputFields): LogicResult {
  input = rt.received(LogicInputSchema, input, "urn:urn-smith-tools:risk-scan:operation:logic-lines", ...logicLines$rules);
  return rt.returned(LogicResultSchema, implementation.logicLines(input), "urn:urn-smith-tools:risk-scan:operation:logic-lines");
}

const readRegistry$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["entries"] }))];

/**
 * Each flag of the registry, on when its value, or the default of an object value, is true, on or the text true
 *
 * @intent Reads which flags are on by default
 * @see urn:urn-smith-tools:risk-scan:operation:read-registry
 */
export function readRegistry(input: RegistryTextFields): Registry {
  input = rt.received(RegistryTextSchema, input, "urn:urn-smith-tools:risk-scan:operation:read-registry", ...readRegistry$rules);
  return rt.returned(RegistrySchema, implementation.readRegistry(input), "urn:urn-smith-tools:risk-scan:operation:read-registry");
}

const flagFlips$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "head"] }))];

/**
 * The flags that are off at the base and on at the head, sorted
 *
 * @intent Finds the changes that turn a flag on for everyone
 * @see urn:urn-smith-tools:risk-scan:operation:flag-flips
 */
export function flagFlips(input: RegistryPairFields): Values {
  input = rt.received(RegistryPairSchema, input, "urn:urn-smith-tools:risk-scan:operation:flag-flips", ...flagFlips$rules);
  return rt.returned(ValuesSchema, implementation.flagFlips(input), "urn:urn-smith-tools:risk-scan:operation:flag-flips");
}

const removedFlags$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "head"] }))];

/**
 * The flags of the base that the head does not have, sorted
 *
 * @intent Finds the flags that a change removes
 * @see urn:urn-smith-tools:risk-scan:operation:removed-flags
 */
export function removedFlags(input: RegistryPairFields): Values {
  input = rt.received(RegistryPairSchema, input, "urn:urn-smith-tools:risk-scan:operation:removed-flags", ...removedFlags$rules);
  return rt.returned(ValuesSchema, implementation.removedFlags(input), "urn:urn-smith-tools:risk-scan:operation:removed-flags");
}

const onlyValuesChanged$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "head"] }))];

/**
 * True when the base and the head have the same flags, in any order
 *
 * @intent Tells a change of flag values from a change of which flags exist
 * @see urn:urn-smith-tools:risk-scan:operation:only-values-changed
 */
export function onlyValuesChanged(input: RegistryPairFields): boolean {
  input = rt.received(RegistryPairSchema, input, "urn:urn-smith-tools:risk-scan:operation:only-values-changed", ...onlyValuesChanged$rules);
  return rt.returned(rt.boolean(), implementation.onlyValuesChanged(input), "urn:urn-smith-tools:risk-scan:operation:only-values-changed");
}

const unitScore$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "surface", "tier", "lockfile", "companion", "reversible", "effect", "lockfile-alone", "logic", "complexity", "hotspots", "concurrency-patterns", "added-texts", "flag-gated", "risk-map", "map-valid", "suite", "registry-values-only", "canary", "schema-check", "runs-on-pull-request", "loaded-by-tested-code", "script", "thresholds"] }))];

/**
 * The Severity from the Surface, tier and reversibility, the highest Occurrence signal, and the Detection from the strongest check of a file
 *
 * @intent Scores one changed file by the FMEA method of the risk map
 * @see urn:urn-smith-tools:risk-scan:operation:unit-score
 */
export function unitScore(input: UnitFactsFields): UnitScore {
  input = rt.received(UnitFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:unit-score", ...unitScore$rules);
  return rt.returned(UnitScoreSchema, implementation.unitScore(input), "urn:urn-smith-tools:risk-scan:operation:unit-score");
}

const coverageValue$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["executable", "report", "type-only"] }))];

/**
 * The measured coverage, or 100 for a file of only types, or 0 for an executable file that a given report lacks, or no value
 *
 * @intent Tells a file with no coverage signal from a file that no test runs
 * @see urn:urn-smith-tools:risk-scan:operation:coverage-value
 */
export function coverageValue(input: CoverageFactsFields): CoverageValue {
  input = rt.received(CoverageFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:coverage-value", ...coverageValue$rules);
  return rt.returned(CoverageValueSchema, implementation.coverageValue(input), "urn:urn-smith-tools:risk-scan:operation:coverage-value");
}

const bandOf$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["bands", "rpn"] }))];

/**
 * The band whose range holds the score, or blocked when no range holds it
 *
 * @intent Maps a risk score to the band that sets the review
 * @see urn:urn-smith-tools:risk-scan:operation:band-of
 */
export function bandOf(input: BandQueryFields): Band {
  input = rt.received(BandQuerySchema, input, "urn:urn-smith-tools:risk-scan:operation:band-of", ...bandOf$rules);
  return rt.returned(BandSchema, implementation.bandOf(input), "urn:urn-smith-tools:risk-scan:operation:band-of");
}

const scoreGroup$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "bands"] }))];

/**
 * The highest risk score of the files, with review for a Severity of 4, elevated for 5, and blocked for a Severity of 4 or more with a Detection of 5
 *
 * @intent Scores a whole pull request by its riskiest file, with floors for severe changes
 * @see urn:urn-smith-tools:risk-scan:operation:score-group
 */
export function scoreGroup(input: GroupInputFields): GroupScore {
  input = rt.received(GroupInputSchema, input, "urn:urn-smith-tools:risk-scan:operation:score-group", ...scoreGroup$rules);
  return rt.returned(GroupScoreSchema, implementation.scoreGroup(input), "urn:urn-smith-tools:risk-scan:operation:score-group");
}

const verdictOf$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["invalid", "split", "atomicity", "band"] }))];

/**
 * Invalid when a check failed, then split, then blocked when atomicity failed, and otherwise the band
 *
 * @intent Decides what happens to a pull request, from the worst problem down
 * @see urn:urn-smith-tools:risk-scan:operation:verdict-of
 */
export function verdictOf(input: VerdictInputFields): VerdictResult {
  input = rt.received(VerdictInputSchema, input, "urn:urn-smith-tools:risk-scan:operation:verdict-of", ...verdictOf$rules);
  return rt.returned(VerdictResultSchema, implementation.verdictOf(input), "urn:urn-smith-tools:risk-scan:operation:verdict-of");
}

const unitEffect$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "lockfile", "effects"] }))];

/**
 * The strongest Effect of the commits of a file, and none for a test, a docs file or a lockfile that comes with its manifest
 *
 * @intent Finds the Effect that the scan checks for each file
 * @see urn:urn-smith-tools:risk-scan:operation:unit-effect
 */
export function unitEffect(input: EffectFactsFields): UnitEffect {
  input = rt.received(EffectFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:unit-effect", ...unitEffect$rules);
  return rt.returned(UnitEffectSchema, implementation.unitEffect(input), "urn:urn-smith-tools:risk-scan:operation:unit-effect");
}

const commitChecks$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["type", "surfaces", "flags", "off-flags"] }))];

/**
 * The failures of a commit that claims an Effect on only test or docs files, a chore that changes more than dependencies, or a Flag that the registry does not turn off
 *
 * @intent Keeps each commit to an Effect and a Flag that its files allow
 * @see urn:urn-smith-tools:risk-scan:operation:commit-checks
 */
export function commitChecks(input: CommitFactsFields): CheckFailures {
  input = rt.received(CommitFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:commit-checks", ...commitChecks$rules);
  return rt.returned(CheckFailuresSchema, implementation.commitChecks(input), "urn:urn-smith-tools:risk-scan:operation:commit-checks");
}

const additiveProblems$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tests-touched", "surface", "status", "schema-additive", "dependencies-narrowed", "parsed", "lines-deleted", "head", "script", "offending", "structured", "subset"] }))];

/**
 * The reasons that a file of Effect additive may change existing behavior, in the order of the checks
 *
 * @intent Proves that an additive change only adds
 * @see urn:urn-smith-tools:risk-scan:operation:additive-problems
 */
export function additiveProblems(input: AdditiveFactsFields): Values {
  input = rt.received(AdditiveFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:additive-problems", ...additiveProblems$rules);
  return rt.returned(ValuesSchema, implementation.additiveProblems(input), "urn:urn-smith-tools:risk-scan:operation:additive-problems");
}

const effectCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "effect", "companion", "mechanical", "tests-touched", "suite", "d2-min-coverage", "additive-problems", "deleted", "exports-unreadable", "gone-exports", "removed-flags", "destructive", "removed-dependencies"] }))];

/**
 * How the scan proves the Effect of a file, and the failures of an Effect none or additive that no check proves, or of a removal under a weaker Effect
 *
 * @intent Checks that each file does no more than its Effect says
 * @see urn:urn-smith-tools:risk-scan:operation:effect-check
 */
export function effectCheck(input: VerifyFactsFields): VerifyResult {
  input = rt.received(VerifyFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:effect-check", ...effectCheck$rules);
  return rt.returned(VerifyResultSchema, implementation.effectCheck(input), "urn:urn-smith-tools:risk-scan:operation:effect-check");
}

const callSite$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "status", "companion", "verified", "added", "guarded", "new-modules", "new-names"] }))];

/**
 * The failure of the first added line that calls a new module or a new name outside a flag check
 *
 * @intent Keeps new code unreachable until its flag turns on
 * @see urn:urn-smith-tools:risk-scan:operation:call-site
 */
export function callSite(input: CallSiteFactsFields): CheckFailures {
  input = rt.received(CallSiteFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:call-site", ...callSite$rules);
  return rt.returned(CheckFailuresSchema, implementation.callSite(input), "urn:urn-smith-tools:risk-scan:operation:call-site");
}

const reversibleCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["surface", "effect", "destructive", "irreversible-path", "declared"] }))];

/**
 * False when a detector or a Reversible trailer marks the file irreversible, with a failure for Reversible yes on a file that a detector marks
 *
 * @intent Finds each change that a deploy cannot undo
 * @see urn:urn-smith-tools:risk-scan:operation:reversible-check
 */
export function reversibleCheck(input: ReversibleFactsFields): ReversibleResult {
  input = rt.received(ReversibleFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:reversible-check", ...reversibleCheck$rules);
  return rt.returned(ReversibleResultSchema, implementation.reversibleCheck(input), "urn:urn-smith-tools:risk-scan:operation:reversible-check");
}

const homogeneity$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "dilution-share", "dilution-min-lines"] }))];

/**
 * H1 for more than one Effect, H2 for a top band diluted by other lines, H3 for schema with other files, and H4 for code that names a contract that changes
 *
 * @intent Finds a pull request that must split into safer parts
 * @see urn:urn-smith-tools:risk-scan:operation:homogeneity
 */
export function homogeneity(input: MixFactsFields): MixResult {
  input = rt.received(MixFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:homogeneity", ...homogeneity$rules);
  return rt.returned(MixResultSchema, implementation.homogeneity(input), "urn:urn-smith-tools:risk-scan:operation:homogeneity");
}

const droppedNames$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lines"] }))];

/**
 * The tables and columns that DROP TABLE and DROP COLUMN lines drop, in their order
 *
 * @intent Names what a migration drops so the shell can find code that still reads it
 * @see urn:urn-smith-tools:risk-scan:operation:dropped-names
 */
export function droppedNames(input: SchemaLinesFields): Values {
  input = rt.received(SchemaLinesSchema, input, "urn:urn-smith-tools:risk-scan:operation:dropped-names", ...droppedNames$rules);
  return rt.returned(ValuesSchema, implementation.droppedNames(input), "urn:urn-smith-tools:risk-scan:operation:dropped-names");
}

const atomicity$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["split", "suite", "body", "effects", "schema-lines", "dropped-used", "contracts", "flips"] }))];

/**
 * The atomicity checks that a pull request fails, once each in their order, and none for a pull request that must split
 *
 * @intent Keeps each pull request safe to merge and deploy on its own
 * @see urn:urn-smith-tools:risk-scan:operation:atomicity
 */
export function atomicity(input: AtomicityFactsFields): Values {
  input = rt.received(AtomicityFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:atomicity", ...atomicity$rules);
  return rt.returned(ValuesSchema, implementation.atomicity(input), "urn:urn-smith-tools:risk-scan:operation:atomicity");
}

const splitPlan$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["units", "commits", "merge-base", "head", "bands"] }))];

/**
 * Groups the files by rollout step, band and Effect, places each test, docs file and lockfile with the code it names, and writes the git commands of each group
 *
 * @intent Shows how to split a pull request into parts that are each safe to merge
 * @see urn:urn-smith-tools:risk-scan:operation:split-plan
 */
export function splitPlan(input: SplitFactsFields): SplitPlan {
  input = rt.received(SplitFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:split-plan", ...splitPlan$rules);
  return rt.returned(SplitPlanSchema, implementation.splitPlan(input), "urn:urn-smith-tools:risk-scan:operation:split-plan");
}

const riskComment$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "risk", "band", "overrides", "shadow", "failures", "atomicity", "unmatched", "units"] }))];

/**
 * The Markdown comment of a scan, with its verdict line, shadow note, failed checks, split plan, atomicity, unmatched paths and the ten riskiest files
 *
 * @intent Tells the author of a pull request its risk and what to fix
 * @see urn:urn-smith-tools:risk-scan:operation:risk-comment
 */
export function riskComment(input: CommentFactsFields): string {
  input = rt.received(CommentFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:risk-comment", ...riskComment$rules);
  return rt.returned(rt.string(), implementation.riskComment(input), "urn:urn-smith-tools:risk-scan:operation:risk-comment");
}

const squashTrailers$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["effects", "risk", "band"] }))];

/**
 * The Effect, Risk-Score and Risk-Band trailers of the squash commit, with the strongest Effect of the pull request
 *
 * @intent Carries the scan into the history of main
 * @see urn:urn-smith-tools:risk-scan:operation:squash-trailers
 */
export function squashTrailers(input: SquashFactsFields): string {
  input = rt.received(SquashFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:squash-trailers", ...squashTrailers$rules);
  return rt.returned(rt.string(), implementation.squashTrailers(input), "urn:urn-smith-tools:risk-scan:operation:squash-trailers");
}

const hotspotCount$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["log", "until", "lookback-days"] }))];

/**
 * The number of commits in the window that fix, revert or carry an Incident trailer
 *
 * @intent Finds how often a file broke before
 * @see urn:urn-smith-tools:risk-scan:operation:hotspot-count
 */
export function hotspotCount(input: HotspotFactsFields): Count {
  input = rt.received(HotspotFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:hotspot-count", ...hotspotCount$rules);
  return rt.returned(CountSchema, implementation.hotspotCount(input), "urn:urn-smith-tools:risk-scan:operation:hotspot-count");
}

const contractReferences$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["from", "targets"] }))];

/**
 * The contract files that the text of a file imports, by a relative or a bare specifier, with or without its extension
 *
 * @intent Finds which files use a contract
 * @see urn:urn-smith-tools:risk-scan:operation:contract-references
 */
export function contractReferences(input: ReferenceFactsFields): Values {
  input = rt.received(ReferenceFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:contract-references", ...contractReferences$rules);
  return rt.returned(ValuesSchema, implementation.contractReferences(input), "urn:urn-smith-tools:risk-scan:operation:contract-references");
}

const structureCompare$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path"] }))];

/**
 * Whether a JSON or YAML file holds the same data at its base and head, and whether its head keeps every value of its base
 *
 * @intent Tells a change of values from a change of shape
 * @see urn:urn-smith-tools:risk-scan:operation:structure-compare
 */
export function structureCompare(input: StructureFactsFields): StructureResult {
  input = rt.received(StructureFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:structure-compare", ...structureCompare$rules);
  return rt.returned(StructureResultSchema, implementation.structureCompare(input), "urn:urn-smith-tools:risk-scan:operation:structure-compare");
}

const prStatus$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "risk", "rollout", "labels"] }))];

/**
 * The label, commit status, approvals and automatic merge that a scan sets on its pull request, by its rollout
 *
 * @intent Applies the verdict to the pull request
 * @see urn:urn-smith-tools:risk-scan:operation:pr-status
 */
export function prStatus(input: StatusFactsFields): PrStatus {
  input = rt.received(StatusFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:pr-status", ...prStatus$rules);
  return rt.returned(PrStatusSchema, implementation.prStatus(input), "urn:urn-smith-tools:risk-scan:operation:pr-status");
}

const allowedEffects$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["breaking"] }))];

/**
 * The Effects that a commit can declare: none for style, refactor, docs, test, build and ci; none, modify and remove for chore; additive and modify for feat; modify for fix; none and modify for perf; modify and remove for instruction; each Effect for revert; modify and remove for each other breaking change; and no Effect for any other type. A chore can declare modify or remove only when it changes dependencies alone, which commit-checks checks
 *
 * @intent Ties what a commit says about behavior to its type
 * @see urn:urn-smith-tools:risk-scan:operation:allowed-effects
 */
export function allowedEffects(input: CommitKindFields): Effects {
  input = rt.received(CommitKindSchema, input, "urn:urn-smith-tools:risk-scan:operation:allowed-effects", ...allowedEffects$rules);
  return rt.returned(EffectsSchema, implementation.allowedEffects(input), "urn:urn-smith-tools:risk-scan:operation:allowed-effects");
}

const decisionProblems$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["raw", "records"] }))];

/**
 * A problem for each Decision trailer with a four-digit number that no record has, or one problem when docs-map.yml names no folder of records
 *
 * @intent Keeps each Decision trailer pointed at a record that a reader can open
 * @see urn:urn-smith-tools:risk-scan:operation:decision-problems
 */
export function decisionProblems(input: DecisionFactsFields): Problems {
  input = rt.received(DecisionFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:decision-problems", ...decisionProblems$rules);
  return rt.returned(ProblemsSchema, implementation.decisionProblems(input), "urn:urn-smith-tools:risk-scan:operation:decision-problems");
}

const settingsSource$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["on-base", "on-head"] }))];

/**
 * The copy of the base when the base has one, then the copy of the head
 *
 * @intent Keeps a pull request from loosening the rules that check it
 * @see urn:urn-smith-tools:risk-scan:operation:settings-source
 */
export function settingsSource(input: SettingsCopiesFields): SettingsSource {
  input = rt.received(SettingsCopiesSchema, input, "urn:urn-smith-tools:risk-scan:operation:settings-source", ...settingsSource$rules);
  return rt.returned(SettingsSourceSchema, implementation.settingsSource(input), "urn:urn-smith-tools:risk-scan:operation:settings-source");
}

const renameConflicts$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["renames"] }))];

/**
 * Each old name that got another new name than before, or whose new name was already the new name of another
 *
 * @intent Finds a rename that is not the same in every file
 * @see urn:urn-smith-tools:risk-scan:operation:rename-conflicts
 */
export function renameConflicts(input: RenameListFields): Values {
  input = rt.received(RenameListSchema, input, "urn:urn-smith-tools:risk-scan:operation:rename-conflicts", ...renameConflicts$rules);
  return rt.returned(ValuesSchema, implementation.renameConflicts(input), "urn:urn-smith-tools:risk-scan:operation:rename-conflicts");
}

const mechanicalChange$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["status", "both-texts", "same-text", "script", "same-structure", "renames", "conflicts"] }))];

/**
 * Yes for a modified or renamed file with a text in both versions, when the texts are the same, when a script has the same structure and none of its renames is a conflict, or when another file has the same structure
 *
 * @intent Proves that a change has no effect on behavior, whatever its commit declares
 * @see urn:urn-smith-tools:risk-scan:operation:mechanical-change
 */
export function mechanicalChange(input: MechanicalFactsFields): boolean {
  input = rt.received(MechanicalFactsSchema, input, "urn:urn-smith-tools:risk-scan:operation:mechanical-change", ...mechanicalChange$rules);
  return rt.returned(rt.boolean(), implementation.mechanicalChange(input), "urn:urn-smith-tools:risk-scan:operation:mechanical-change");
}

const unreadablePatterns$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["patterns"] }))];

/**
 * The patterns that are not regular expressions, in their order
 *
 * @intent Refuses a pattern that would match nothing with no word about it
 * @see urn:urn-smith-tools:risk-scan:operation:unreadable-patterns
 */
export function unreadablePatterns(input: PatternListFields): Values {
  input = rt.received(PatternListSchema, input, "urn:urn-smith-tools:risk-scan:operation:unreadable-patterns", ...unreadablePatterns$rules);
  return rt.returned(ValuesSchema, implementation.unreadablePatterns(input), "urn:urn-smith-tools:risk-scan:operation:unreadable-patterns");
}

const reasonWords$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["reason"] }))];

/**
 * The reason in plain words, as the end of a sentence that starts with the file
 *
 * @intent Tells a reviewer who does not know the scan why a file has its score
 * @see urn:urn-smith-tools:risk-scan:operation:reason-words
 */
export function reasonWords(input: ReasonQueryFields): string {
  input = rt.received(ReasonQuerySchema, input, "urn:urn-smith-tools:risk-scan:operation:reason-words", ...reasonWords$rules);
  return rt.returned(rt.string(), implementation.reasonWords(input), "urn:urn-smith-tools:risk-scan:operation:reason-words");
}
