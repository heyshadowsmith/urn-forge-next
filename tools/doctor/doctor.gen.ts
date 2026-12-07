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
 * Node.js passes only with the pinned major version.
 *
 * @domainIntent Keeps a machine on another major version from passing.
 */
const doctorInvDoctor01 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "node-ok")), true)) || truth(equal(lift(member(record, "wanted-major")), lift(member(record, "actual-major"))))));

/**
 * Vale passes only at the pinned version.
 *
 * @domainIntent Keeps a Vale with other rules from passing the prose check.
 */
const doctorInvDoctor02 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "vale-ok")), true)) || truth(equal(lift(member(record, "vale-version")), lift(member(record, "vale-wanted"))))));

/**
 * The major version of the Node.js that runs.
 *
 * @domainIntent Holds the major version that the machine runs.
 */
export const DoctorActualMajorSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:doctor:shape:actual-major: The major version of the Node.js that runs."), v.minValue(0n, "urn:domain:urnforge:doctor:shape:actual-major: The major version of the Node.js that runs."), v.brand("urn:domain:urnforge:doctor:shape:actual-major"));
export type DoctorActualMajor = v.InferOutput<typeof DoctorActualMajorSchema>;

/**
 * Whether the Node.js that runs has the major version that the repository pins.
 *
 * @domainIntent Decides whether the doctor reports Node.js as missing.
 */
export const DoctorNodeOkSchema = v.pipe(v.boolean("urn:domain:urnforge:doctor:shape:node-ok: Whether the Node.js that runs has the major version that the repository pins."), v.brand("urn:domain:urnforge:doctor:shape:node-ok"));
export type DoctorNodeOk = v.InferOutput<typeof DoctorNodeOkSchema>;

/**
 * The engines.node value of package.json, such as 24.x.
 *
 * @domainIntent Holds the Node.js major version that the repository pins.
 */
export const DoctorNodeRangeSchema = v.pipe(v.string("urn:domain:urnforge:doctor:shape:node-range: The engines.node value of package.json, such as 24.x."), v.brand("urn:domain:urnforge:doctor:shape:node-range"));
export type DoctorNodeRange = v.InferOutput<typeof DoctorNodeRangeSchema>;

/**
 * The version of the Node.js that runs, such as v24.21.0.
 *
 * @domainIntent Holds the Node.js version to compare with the pin.
 */
export const DoctorNodeVersionSchema = v.pipe(v.string("urn:domain:urnforge:doctor:shape:node-version: The version of the Node.js that runs, such as v24.21.0."), v.brand("urn:domain:urnforge:doctor:shape:node-version"));
export type DoctorNodeVersion = v.InferOutput<typeof DoctorNodeVersionSchema>;

/**
 * Whether the installed Vale has the pinned version.
 *
 * @domainIntent Decides whether the doctor reports Vale as missing.
 */
export const DoctorValeOkSchema = v.pipe(v.boolean("urn:domain:urnforge:doctor:shape:vale-ok: Whether the installed Vale has the pinned version."), v.brand("urn:domain:urnforge:doctor:shape:vale-ok"));
export type DoctorValeOk = v.InferOutput<typeof DoctorValeOkSchema>;

/**
 * What vale --version prints.
 *
 * @domainIntent Holds the text that names the installed Vale version.
 */
export const DoctorValeOutputSchema = v.pipe(v.string("urn:domain:urnforge:doctor:shape:vale-output: What vale --version prints."), v.brand("urn:domain:urnforge:doctor:shape:vale-output"));
export type DoctorValeOutput = v.InferOutput<typeof DoctorValeOutputSchema>;

/**
 * The first version number of three parts in the Vale output, or an empty string when it has none.
 *
 * @domainIntent Holds the Vale version to compare with the pin.
 */
export const DoctorValeVersionSchema = v.pipe(v.string("urn:domain:urnforge:doctor:shape:vale-version: The first version number of three parts in the Vale output, or an empty string when it has none."), v.brand("urn:domain:urnforge:doctor:shape:vale-version"));
export type DoctorValeVersion = v.InferOutput<typeof DoctorValeVersionSchema>;

/**
 * The config.vale value of package.json, such as 3.29.0.
 *
 * @domainIntent Holds the Vale version that the repository pins.
 */
export const DoctorValeWantedSchema = v.pipe(v.string("urn:domain:urnforge:doctor:shape:vale-wanted: The config.vale value of package.json, such as 3.29.0."), v.brand("urn:domain:urnforge:doctor:shape:vale-wanted"));
export type DoctorValeWanted = v.InferOutput<typeof DoctorValeWantedSchema>;

/**
 * The major version of the node range.
 *
 * @domainIntent Holds the major version that the machine must run.
 */
export const DoctorWantedMajorSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:doctor:shape:wanted-major: The major version of the node range."), v.minValue(0n, "urn:domain:urnforge:doctor:shape:wanted-major: The major version of the node range."), v.brand("urn:domain:urnforge:doctor:shape:wanted-major"));
export type DoctorWantedMajor = v.InferOutput<typeof DoctorWantedMajorSchema>;

/**
 * Reads the versions of Node.js and Vale that the repository pins and that the machine runs, and decides whether they match.
 *
 * @domainIntent Tells a person or an agent at the start of a session which tool to install before the checks fail in a confusing way.
 * @agentDirective Keep this logic pure. Running a tool, reading package.json and printing results belong to the shell.
 * @agentDirective Return 0 for a missing major version and an empty string for a missing Vale version, and say with has-major whether a major exists.
 */
export const DoctorSchema = v.pipe(v.object({ "actual-major": v.optional(DoctorActualMajorSchema), "node-ok": v.optional(DoctorNodeOkSchema), "node-range": v.optional(DoctorNodeRangeSchema), "node-version": v.optional(DoctorNodeVersionSchema), "vale-ok": v.optional(DoctorValeOkSchema), "vale-output": v.optional(DoctorValeOutputSchema), "vale-version": v.optional(DoctorValeVersionSchema), "vale-wanted": v.optional(DoctorValeWantedSchema), "wanted-major": v.optional(DoctorWantedMajorSchema) }, "urn:domain:urnforge:doctor: Reads the versions of Node.js and Vale that the repository pins and that the machine runs, and decides whether they match."), v.rawCheck(({ dataset, addIssue }) => {
  if (!doctorInvDoctor01(dataset.value)) addIssue({ message: "urn:domain:urnforge:doctor:invariant:inv-doctor-01: Node.js passes only with the pinned major version." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!doctorInvDoctor02(dataset.value)) addIssue({ message: "urn:domain:urnforge:doctor:invariant:inv-doctor-02: Vale passes only at the pinned version." });
}));
export type Doctor = v.InferOutput<typeof DoctorSchema>;

export const parseDoctor = (input: unknown): Doctor => v.parse(DoctorSchema, input);
