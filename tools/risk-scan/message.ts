import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";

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

const text = (raw: string): riskScan.MessageText => v.parse(riskScan.MessageTextSchema, { raw });

const read = (raw: string): riskScan.Message => riskScan.parseMessage(text(raw));

const shell = (message: riskScan.Message): Message => ({
  header: message.header,
  type: message.type,
  scope: message.scope,
  breaking: message.breaking,
  body: message.body,
  trailers: message.trailers.map(({ key, value }): [string, string] => [key, value]),
});

const contract = (message: Message): riskScan.Message =>
  v.parse(riskScan.MessageSchema, {
    header: message.header,
    ...(message.type === undefined ? {} : { type: message.type }),
    ...(message.scope === undefined ? {} : { scope: message.scope }),
    breaking: message.breaking,
    body: message.body,
    trailers: message.trailers.map(([key, value]) => ({ key, value })),
  });

export const parseMessage = (raw: string): Message => shell(read(raw));

export const trailerValues = (message: Message, key: string): string[] => [...riskScan.trailerValues(v.parse(riskScan.TrailerKeySchema, { message: contract(message), key }))];

export const declaredEffect = (message: Message): Effect | undefined => {
  const effect = riskScan.declaredEffect(v.parse(riskScan.ReadMessageSchema, { message: contract(message) }));
  return effect === "" ? undefined : (effect as Effect);
};

const problems = (found: riskScan.Problems): Problem[] => found.map(({ rule, message }) => ({ rule, message }));

export const lintTrailers = (raw: string): Problem[] => problems(riskScan.lintTrailers(text(raw)));

export const lintFooter = (raw: string): Problem[] => problems(riskScan.lintFooter(text(raw)));

export const lintBody = (raw: string): Problem[] => problems(riskScan.lintBody(text(raw)));

export const decisionProblems = (raw: string, folder: string | undefined, records: string[]): Problem[] =>
  problems(riskScan.decisionProblems(v.parse(riskScan.DecisionFactsSchema, { raw, ...(folder === undefined ? {} : { folder }), records })));
