import * as v from "valibot";
import * as prisk from "./prisk.generated.ts";

export const EFFECTS = ["none", "additive", "modify", "remove"] as const;
export type Effect = (typeof EFFECTS)[number];

export interface Message {
  header: string;
  type: string | undefined;
  scope: string | undefined;
  breaking: boolean;
  body: string;
  trailers: [string, string][];
}

export interface Problem {
  rule: string;
  message: string;
}

const text = (raw: string): prisk.MessageText => v.parse(prisk.MessageTextSchema, { raw });

const read = (raw: string): prisk.Message => prisk.parseMessage(text(raw));

const shell = (message: prisk.Message): Message => ({
  header: message.header,
  type: message.type,
  scope: message.scope,
  breaking: message.breaking,
  body: message.body,
  trailers: message.trailers.map(({ key, value }): [string, string] => [key, value]),
});

const contract = (message: Message): prisk.Message =>
  v.parse(prisk.MessageSchema, {
    header: message.header,
    ...(message.type === undefined ? {} : { type: message.type }),
    ...(message.scope === undefined ? {} : { scope: message.scope }),
    breaking: message.breaking,
    body: message.body,
    trailers: message.trailers.map(([key, value]) => ({ key, value })),
  });

export const parseMessage = (raw: string): Message => shell(read(raw));

export const trailerValues = (message: Message, key: string): string[] => [...prisk.trailerValues(v.parse(prisk.TrailerKeySchema, { message: contract(message), key }))];

export const declaredEffect = (message: Message): Effect | undefined => {
  const effect = prisk.declaredEffect(v.parse(prisk.ReadMessageSchema, { message: contract(message) }));
  return effect === "" ? undefined : (effect as Effect);
};

const problems = (found: prisk.Problems): Problem[] => found.map(({ rule, message }) => ({ rule, message }));

export const lintTrailers = (raw: string): Problem[] => problems(prisk.lintTrailers(text(raw)));

export const lintFooter = (raw: string): Problem[] => problems(prisk.lintFooter(text(raw)));

export const lintBody = (raw: string): Problem[] => problems(prisk.lintBody(text(raw)));
