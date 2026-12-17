import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.gen.ts";
import { core as hand } from "./prisk.core.ts";

/**
 * The full text of a commit message, as git gives it
 *
 * @intent Holds the text that the message is read from
 * @see urn:urn-smith-tools:prisk:definition:raw-message
 */
export type RawMessage = string & v.Brand<"urn:urn-smith-tools:prisk:definition:raw-message">;

/**
 * The full text of a commit message, as git gives it
 *
 * @intent Holds the text that the message is read from
 * @see urn:urn-smith-tools:prisk:definition:raw-message
 */
export const RawMessageSchema: v.GenericSchema<unknown, RawMessage> = rt.define<RawMessage>("urn:urn-smith-tools:prisk:definition:raw-message", rt.string());

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:prisk:definition:trailer
 */
export type TrailerFields = {
  key: string;
  value: string;
};

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:prisk:definition:trailer
 */
export type Trailer = TrailerFields & v.Brand<"urn:urn-smith-tools:prisk:definition:trailer">;

/**
 * One line of the last paragraph of a message, such as Effect, a colon, a space and modify
 *
 * @intent Holds one key and its value, in the order of the message
 * @see urn:urn-smith-tools:prisk:definition:trailer
 */
export const TrailerSchema: v.GenericSchema<unknown, Trailer> = rt.define<Trailer>("urn:urn-smith-tools:prisk:definition:trailer", rt.object({ key: rt.string(), value: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["key", "value"] }));

/**
 * The trailers of a message, in their order
 *
 * @intent Keeps each trailer, with each repeated key
 * @see urn:urn-smith-tools:prisk:definition:trailers
 */
export type Trailers = Trailer[] & v.Brand<"urn:urn-smith-tools:prisk:definition:trailers">;

/**
 * The trailers of a message, in their order
 *
 * @intent Keeps each trailer, with each repeated key
 * @see urn:urn-smith-tools:prisk:definition:trailers
 */
export const TrailersSchema: v.GenericSchema<unknown, Trailers> = rt.define<Trailers>("urn:urn-smith-tools:prisk:definition:trailers", rt.list(TrailerSchema));

/**
 * A commit message read into its header, its Conventional Commits type and scope, its body and its trailers
 *
 * @intent Gives each check of a commit one reading of its message
 * @see urn:urn-smith-tools:prisk:definition:message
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
 * @see urn:urn-smith-tools:prisk:definition:message
 */
export type Message = MessageFields & v.Brand<"urn:urn-smith-tools:prisk:definition:message">;

/**
 * A commit message read into its header, its Conventional Commits type and scope, its body and its trailers
 *
 * @intent Gives each check of a commit one reading of its message
 * @see urn:urn-smith-tools:prisk:definition:message
 */
export const MessageSchema: v.GenericSchema<unknown, Message> = rt.define<Message>("urn:urn-smith-tools:prisk:definition:message", rt.object({ header: rt.string(), type: rt.string(), scope: rt.string(), breaking: rt.boolean(), body: rt.string(), trailers: TrailersSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["header", "breaking", "body", "trailers"] }));

/**
 * The strongest change that a commit makes to the behavior of the code
 *
 * @intent Names the four Effects that a commit can declare
 * @see urn:urn-smith-tools:prisk:definition:effect
 */
export type Effect = string & v.Brand<"urn:urn-smith-tools:prisk:definition:effect">;

/**
 * The strongest change that a commit makes to the behavior of the code
 *
 * @intent Names the four Effects that a commit can declare
 * @see urn:urn-smith-tools:prisk:definition:effect
 */
export const EffectSchema: v.GenericSchema<unknown, Effect> = rt.define<Effect>("urn:urn-smith-tools:prisk:definition:effect", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["none", "additive", "modify", "remove"] }));

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:prisk:definition:problem
 */
export type ProblemFields = {
  rule: string;
  message: string;
};

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:prisk:definition:problem
 */
export type Problem = ProblemFields & v.Brand<"urn:urn-smith-tools:prisk:definition:problem">;

/**
 * A broken commitlint rule and the message that tells how
 *
 * @intent Reports one problem of a commit message under its own rule
 * @see urn:urn-smith-tools:prisk:definition:problem
 */
export const ProblemSchema: v.GenericSchema<unknown, Problem> = rt.define<Problem>("urn:urn-smith-tools:prisk:definition:problem", rt.object({ rule: rt.string(), message: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["rule", "message"] }));

/**
 * The problems of a commit message, in the order of the checks
 *
 * @intent Lists every problem of one check
 * @see urn:urn-smith-tools:prisk:definition:problems
 */
export type Problems = Problem[] & v.Brand<"urn:urn-smith-tools:prisk:definition:problems">;

/**
 * The problems of a commit message, in the order of the checks
 *
 * @intent Lists every problem of one check
 * @see urn:urn-smith-tools:prisk:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:prisk:definition:problems", rt.list(ProblemSchema));

/**
 * The values of the trailers with one key, in their order
 *
 * @intent Lists what each trailer with the key says
 * @see urn:urn-smith-tools:prisk:definition:values
 */
export type Values = string[] & v.Brand<"urn:urn-smith-tools:prisk:definition:values">;

/**
 * The values of the trailers with one key, in their order
 *
 * @intent Lists what each trailer with the key says
 * @see urn:urn-smith-tools:prisk:definition:values
 */
export const ValuesSchema: v.GenericSchema<unknown, Values> = rt.define<Values>("urn:urn-smith-tools:prisk:definition:values", rt.list(rt.string()));

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:prisk:definition:message-text
 */
export type MessageTextFields = {
  raw: RawMessage;
};

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:prisk:definition:message-text
 */
export type MessageText = MessageTextFields & v.Brand<"urn:urn-smith-tools:prisk:definition:message-text">;

/**
 * The text of one commit message
 *
 * @intent Gives each operation that reads a message its one input
 * @see urn:urn-smith-tools:prisk:definition:message-text
 */
export const MessageTextSchema: v.GenericSchema<unknown, MessageText> = rt.define<MessageText>("urn:urn-smith-tools:prisk:definition:message-text", rt.object({ raw: RawMessageSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["raw"] }));

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:prisk:definition:trailer-key
 */
export type TrailerKeyFields = {
  message: Message;
  key: string;
};

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:prisk:definition:trailer-key
 */
export type TrailerKey = TrailerKeyFields & v.Brand<"urn:urn-smith-tools:prisk:definition:trailer-key">;

/**
 * A read message and the key of the trailers to find
 *
 * @intent Gives trailer-values its inputs
 * @see urn:urn-smith-tools:prisk:definition:trailer-key
 */
export const TrailerKeySchema: v.GenericSchema<unknown, TrailerKey> = rt.define<TrailerKey>("urn:urn-smith-tools:prisk:definition:trailer-key", rt.object({ message: MessageSchema, key: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["message", "key"] }));

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:prisk:definition:read-message
 */
export type ReadMessageFields = {
  message: Message;
};

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:prisk:definition:read-message
 */
export type ReadMessage = ReadMessageFields & v.Brand<"urn:urn-smith-tools:prisk:definition:read-message">;

/**
 * A read message
 *
 * @intent Gives declared-effect its one input
 * @see urn:urn-smith-tools:prisk:definition:read-message
 */
export const ReadMessageSchema: v.GenericSchema<unknown, ReadMessage> = rt.define<ReadMessage>("urn:urn-smith-tools:prisk:definition:read-message", rt.object({ message: MessageSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["message"] }));

export interface PriskCore {
  /**
   * Reads a message into its header, its type, scope and bang, its body and the trailers of its last paragraph
   *
   * @intent Reads every commit message the same way, after carriage returns and comment lines are gone
   * @see urn:urn-smith-tools:prisk:operation:parse-message
   */
  parseMessage(input: MessageTextFields): Message;
  /**
   * The values of the trailers whose key is the given key in any case, in their order
   *
   * @intent Finds what a message says under one trailer, as git reads trailer keys
   * @see urn:urn-smith-tools:prisk:operation:trailer-values
   */
  trailerValues(input: TrailerKeyFields): Values;
  /**
   * True when the message has exactly one Effect trailer, and its value is one of the four Effects
   *
   * @intent Tells a clear claim of an Effect from a missing, repeated or unknown one
   * @see urn:urn-smith-tools:prisk:operation:has-declared-effect
   */
  hasDeclaredEffect(input: ReadMessageFields): boolean;
  /**
   * The Effect of the one Effect trailer, or an empty text when the message has none, more than one or an unknown value
   *
   * @intent Gives the risk scan the Effect that a commit claims, only when the claim is clear
   * @see urn:urn-smith-tools:prisk:operation:declared-effect
   */
  declaredEffect(input: ReadMessageFields): string;
  /**
   * The problems of the Effect, Flag, Reversible, Docs and Decision trailers of a message
   *
   * @intent Keeps each commit to one known Effect that its type allows, and each trailer to its form
   * @see urn:urn-smith-tools:prisk:operation:lint-trailers
   */
  lintTrailers(input: MessageTextFields): Problems;
  /**
   * A problem for each trailer whose key is not one of the trailers that the tools read
   *
   * @intent Keeps trailers to the keys that the risk scan and the other tools know
   * @see urn:urn-smith-tools:prisk:operation:lint-footer
   */
  lintFooter(input: MessageTextFields): Problems;
  /**
   * A problem when the body of a message is empty
   *
   * @intent Makes each commit say why the change matters
   * @see urn:urn-smith-tools:prisk:operation:lint-body
   */
  lintBody(input: MessageTextFields): Problems;
}

/**
 * Reads a message into its header, its type, scope and bang, its body and the trailers of its last paragraph
 *
 * @intent Reads every commit message the same way, after carriage returns and comment lines are gone
 * @see urn:urn-smith-tools:prisk:operation:parse-message
 */
export function parseMessage(input: MessageTextFields): Message {
  return hand.parseMessage(input);
}

/**
 * The values of the trailers whose key is the given key in any case, in their order
 *
 * @intent Finds what a message says under one trailer, as git reads trailer keys
 * @see urn:urn-smith-tools:prisk:operation:trailer-values
 */
export function trailerValues(input: TrailerKeyFields): Values {
  return hand.trailerValues(input);
}

/**
 * True when the message has exactly one Effect trailer, and its value is one of the four Effects
 *
 * @intent Tells a clear claim of an Effect from a missing, repeated or unknown one
 * @see urn:urn-smith-tools:prisk:operation:has-declared-effect
 */
export function hasDeclaredEffect(input: ReadMessageFields): boolean {
  return hand.hasDeclaredEffect(input);
}

/**
 * The Effect of the one Effect trailer, or an empty text when the message has none, more than one or an unknown value
 *
 * @intent Gives the risk scan the Effect that a commit claims, only when the claim is clear
 * @see urn:urn-smith-tools:prisk:operation:declared-effect
 */
export function declaredEffect(input: ReadMessageFields): string {
  return hand.declaredEffect(input);
}

/**
 * The problems of the Effect, Flag, Reversible, Docs and Decision trailers of a message
 *
 * @intent Keeps each commit to one known Effect that its type allows, and each trailer to its form
 * @see urn:urn-smith-tools:prisk:operation:lint-trailers
 */
export function lintTrailers(input: MessageTextFields): Problems {
  return hand.lintTrailers(input);
}

/**
 * A problem for each trailer whose key is not one of the trailers that the tools read
 *
 * @intent Keeps trailers to the keys that the risk scan and the other tools know
 * @see urn:urn-smith-tools:prisk:operation:lint-footer
 */
export function lintFooter(input: MessageTextFields): Problems {
  return hand.lintFooter(input);
}

/**
 * A problem when the body of a message is empty
 *
 * @intent Makes each commit say why the change matters
 * @see urn:urn-smith-tools:prisk:operation:lint-body
 */
export function lintBody(input: MessageTextFields): Problems {
  return hand.lintBody(input);
}
