import { Decimal } from "../contracts/runtime.ts";

export const notPlainIn = (sources: readonly string[]): string | undefined => {
  const found = sources.find((source) => Decimal.read(source) === undefined);
  return found === undefined ? undefined : `${found} is not a plain number`;
};
