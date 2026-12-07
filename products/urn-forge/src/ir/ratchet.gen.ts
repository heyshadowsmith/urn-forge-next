import * as v from "valibot";

class Broken extends Error {}

class Exact {
  readonly units: bigint;
  readonly scale: number;

  constructor(units: bigint, scale: number) {
    this.units = units;
    this.scale = scale;
  }
}

type Value = Exact | string | boolean | null | object;

const broken = (): never => {
  throw new Broken();
};

const exact = (text: string): Exact => {
  const parts = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (parts === null) return broken();
  const [, sign = "", whole = "", fraction = "", power = "0"] = parts;
  const units = BigInt(`${sign}${whole}${fraction}`);
  const scale = fraction.length - Number(power);
  return scale >= 0 ? new Exact(units, scale) : new Exact(units * 10n ** BigInt(-scale), 0);
};

const lift = (value: unknown): Value => {
  if (value === undefined || value === null) return null;
  if (typeof value === "bigint") return new Exact(value, 0);
  if (typeof value === "number") return exact(String(value));
  if (typeof value === "string" || typeof value === "boolean" || typeof value === "object") return value;
  return broken();
};

const member = (value: unknown, key: string): unknown =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>)[key] : broken();

const length = (value: unknown): Exact => (Array.isArray(value) ? new Exact(BigInt(value.length), 0) : broken());

const number = (value: Value): Exact => (value instanceof Exact ? value : broken());

const truth = (value: Value): boolean => (typeof value === "boolean" ? value : broken());

const aligned = (left: Value, right: Value): [bigint, bigint, number] => {
  const [a, b] = [number(left), number(right)];
  const scale = Math.max(a.scale, b.scale);
  return [a.units * 10n ** BigInt(scale - a.scale), b.units * 10n ** BigInt(scale - b.scale), scale];
};

const order = (left: Value, right: Value): number => {
  if (left instanceof Exact && right instanceof Exact) {
    const [a, b] = aligned(left, right);
    return a < b ? -1 : a > b ? 1 : 0;
  }
  if (typeof left !== "string" || typeof right !== "string") return broken();
  const [a, b] = [[...left].map((char) => char.codePointAt(0) ?? 0), [...right].map((char) => char.codePointAt(0) ?? 0)];
  const at = a.findIndex((point, index) => point !== b[index]);
  if (at === -1) return a.length - b.length;
  return at >= b.length ? 1 : (a[at] ?? 0) - (b[at] ?? 0);
};

const equal = (left: Value, right: Value): boolean => (left instanceof Exact && right instanceof Exact ? order(left, right) === 0 : left === right);

const holds = (rule: () => Value): boolean => {
  try {
    return rule() === true;
  } catch (error) {
    if (error instanceof Broken) return false;
    throw error;
  }
};

/**
 * The change count equals the number of changed sections.
 *
 * @domainIntent Keeps the count and the list from telling different stories.
 */
const ratchetInvRatchet01 = (record: unknown): boolean => holds(() => equal(lift(member(record, "change-count")), length(member(record, "changed-sections"))));

/**
 * A matching contract has no changed sections.
 *
 * @domainIntent Stops a changed section from passing as a match.
 */
const ratchetInvRatchet02 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "matched")) || truth(equal(lift(member(record, "change-count")), new Exact(0n, 0)))));

/**
 * A changed contract names at least one section.
 *
 * @domainIntent Makes sure every failure tells the reader what to review.
 */
const ratchetInvRatchet03 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "changed")) || truth(order(lift(member(record, "change-count")), new Exact(0n, 0)) > 0)));

/**
 * Only a contract with no snapshot is missing one.
 *
 * @domainIntent Keeps a contract with a snapshot from skipping the comparison.
 */
const ratchetInvRatchet04 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "missing")) || truth(equal(lift(member(record, "snapshot")), null))));

/**
 * The number of locked sections that differ from the snapshot.
 *
 * @domainIntent Decides whether the contract matches without reading each section.
 */
export const RatchetChangeCountSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:ratchet:shape:change-count: The number of locked sections that differ from the snapshot."), v.minValue(0n, "urn:domain:urnforge:ratchet:shape:change-count: The number of locked sections that differ from the snapshot."), v.brand("urn:domain:urnforge:ratchet:shape:change-count"));
export type RatchetChangeCount = v.InferOutput<typeof RatchetChangeCountSchema>;

/**
 * Every locked section that differs from the snapshot, in the order of current-sections.
 *
 * @domainIntent Gives the shell every difference it reports.
 */
export const RatchetChangedSectionsSchema = v.pipe(v.array(v.string("urn:domain:urnforge:ratchet:shape:changed-sections: Every locked section that differs from the snapshot, in the order of current-sections."), "urn:domain:urnforge:ratchet:shape:changed-sections: Every locked section that differs from the snapshot, in the order of current-sections."), v.brand("urn:domain:urnforge:ratchet:shape:changed-sections"));
export type RatchetChangedSections = v.InferOutput<typeof RatchetChangedSectionsSchema>;

/**
 * The name of the ratcheted contract, such as invoice or urnforge/parser.
 *
 * @domainIntent Tells the reader which contract each difference belongs to.
 */
export const RatchetContractNameSchema = v.pipe(v.string("urn:domain:urnforge:ratchet:shape:contract-name: The name of the ratcheted contract, such as invoice or urnforge/parser."), v.brand("urn:domain:urnforge:ratchet:shape:contract-name"));
export type RatchetContractName = v.InferOutput<typeof RatchetContractNameSchema>;

/**
 * The locked sections of the contract's IR now, as canonical JSON.
 *
 * @domainIntent Gives the comparison the text that the update command would write.
 */
export const RatchetCurrentSectionsSchema = v.pipe(v.string("urn:domain:urnforge:ratchet:shape:current-sections: The locked sections of the contract's IR now, as canonical JSON."), v.brand("urn:domain:urnforge:ratchet:shape:current-sections"));
export type RatchetCurrentSections = v.InferOutput<typeof RatchetCurrentSectionsSchema>;

/**
 * The committed golden snapshot of the contract, as canonical JSON.
 *
 * @domainIntent Holds the locked sections that a reviewed pull request last accepted.
 */
export const RatchetSnapshotSchema = v.pipe(v.string("urn:domain:urnforge:ratchet:shape:snapshot: The committed golden snapshot of the contract, as canonical JSON."), v.brand("urn:domain:urnforge:ratchet:shape:snapshot"));
export type RatchetSnapshot = v.InferOutput<typeof RatchetSnapshotSchema>;

/**
 * The result of the comparison.
 *
 * @domainIntent Tells a matching contract from a changed one and from one with no snapshot.
 */
export const RatchetStatusSchema = v.pipe(v.picklist(["received", "matched", "changed", "missing"], "urn:domain:urnforge:ratchet:shape:status: The result of the comparison."), v.brand("urn:domain:urnforge:ratchet:shape:status"));
export type RatchetStatus = v.InferOutput<typeof RatchetStatusSchema>;

/**
 * Compares the locked IR sections of a ratcheted contract with its golden snapshot, and names each section that differs.
 *
 * @domainIntent Stops a change to the compiler or a contract from changing a locked section unseen.
 * @agentDirective Keep this logic pure. Reading contracts and snapshots from the disk belongs to the shell.
 * @agentDirective Compare the sections as canonical JSON, so key order and integer size never cause a difference.
 */
export const RatchetSchema = v.pipe(v.object({ "change-count": v.optional(RatchetChangeCountSchema), "changed-sections": v.optional(RatchetChangedSectionsSchema), "contract-name": v.optional(RatchetContractNameSchema), "current-sections": v.optional(RatchetCurrentSectionsSchema), "snapshot": v.optional(RatchetSnapshotSchema), "status": v.optional(RatchetStatusSchema) }, "urn:domain:urnforge:ratchet: Compares the locked IR sections of a ratcheted contract with its golden snapshot, and names each section that differs."), v.rawCheck(({ dataset, addIssue }) => {
  if (!ratchetInvRatchet01(dataset.value)) addIssue({ message: "urn:domain:urnforge:ratchet:invariant:inv-ratchet-01: The change count equals the number of changed sections." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!ratchetInvRatchet02(dataset.value)) addIssue({ message: "urn:domain:urnforge:ratchet:invariant:inv-ratchet-02: A matching contract has no changed sections." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!ratchetInvRatchet03(dataset.value)) addIssue({ message: "urn:domain:urnforge:ratchet:invariant:inv-ratchet-03: A changed contract names at least one section." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!ratchetInvRatchet04(dataset.value)) addIssue({ message: "urn:domain:urnforge:ratchet:invariant:inv-ratchet-04: Only a contract with no snapshot is missing one." });
}));
export type Ratchet = v.InferOutput<typeof RatchetSchema>;

export const parseRatchet = (input: unknown): Ratchet => v.parse(RatchetSchema, input);
