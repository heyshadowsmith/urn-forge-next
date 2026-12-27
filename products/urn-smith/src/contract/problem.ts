export { isRecord } from "../contracts/runtime.ts";

export interface ProblemWithoutSeverity {
  path: string;
  rule: string;
  message: string;
  fix?: string;
  found?: string;
  allowed?: string;
  example?: string;
}

export const CONTRACT_CHECKING_URN = "urn:urn-smith:contract-checking";
export const NONE = "none";
