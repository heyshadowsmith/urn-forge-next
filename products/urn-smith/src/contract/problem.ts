export { isRecord } from "../contracts/runtime.ts";

export interface ProblemWithoutSeverity {
  path: string;
  rule: string;
  message: string;
  nearest?: string;
  found?: string;
  allowed?: string;
}

export type PlacedMessage = Pick<ProblemWithoutSeverity, "path" | "message">;

export const NONE = "none";
export const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";

export const checkingRule = (name: string): string => `${CONTRACT_CHECKING_URN}:rule:${name}`;

export const problem = (path: string, rule: string, message: string, more: Partial<ProblemWithoutSeverity> = {}): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message, ...more });
