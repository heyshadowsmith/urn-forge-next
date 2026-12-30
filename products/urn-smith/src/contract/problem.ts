export { isRecord } from "../contracts/runtime.ts";

export interface ProblemWithoutSeverity {
  path: string;
  rule: string;
  message: string;
  nearest?: string;
  found?: string;
  allowed?: string;
}

export const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";
export const NONE = "none";
