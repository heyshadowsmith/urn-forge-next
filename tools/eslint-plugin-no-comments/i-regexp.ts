type Holds = (point: number) => boolean;

export type Pattern = { any: Pattern[] } | { all: Pattern[] } | { repeat: Pattern; min: number; max?: number } | { holds: Holds };

const MOST_STEPS = 2000;
const MOST_GROUPS = 500;
const MOST_KNOWN = 100_000;
const MOST_MATCHERS = 1000;
const CATEGORY = /^(?:L[lmotu]?|M[cen]?|N[dlo]?|P[cdefios]?|Z[lps]?|S[ckmo]?|C[cfno]?)$/u;
const ESCAPED: Record<string, string> = { n: "\n", r: "\r", t: "\t", ...Object.fromEntries([..."()*+-.?[\\]^{|}"].map((character) => [character, character])) };

class NotRegexp extends Error {}

const refuse = (): never => {
  throw new NotRegexp();
};

const codeOf = (character: string): number => character.codePointAt(0)!;

class Reader {
  private readonly left: string[];
  private groups = 0;

  constructor(source: string) {
    this.left = [...source].reverse();
  }

  private peek(): string {
    return this.left.at(-1) ?? "";
  }

  private next(): string {
    return this.left.pop() ?? refuse();
  }

  private take(wanted: string): boolean {
    const taken = this.peek() === wanted;
    if (taken) this.next();
    return taken;
  }

  private until(end: string): string {
    let text = "";
    while (!this.take(end)) text += this.next();
    return text;
  }

  read(): Pattern {
    const found = this.branches();
    return this.left.length === 0 ? found : refuse();
  }

  private branches(): Pattern {
    const any = [this.pieces()];
    while (this.take("|")) any.push(this.pieces());
    return any.length === 1 ? any[0]! : { any };
  }

  private pieces(): Pattern {
    const all: Pattern[] = [];
    while (!["", "|", ")"].includes(this.peek())) all.push(this.quantified(this.atom()));
    return { all };
  }

  private quantified(repeat: Pattern): Pattern {
    if (this.take("*")) return { repeat, min: 0 };
    if (this.take("+")) return { repeat, min: 1 };
    if (this.take("?")) return { repeat, min: 0, max: 1 };
    if (!this.take("{")) return repeat;
    const [, low, comma, high] = /^(\d+)(,?)(\d*)$/u.exec(this.until("}")) ?? refuse();
    if (comma === "" && high !== "") return refuse();
    const min = Number(low);
    if (comma !== "" && high === "") return { repeat, min };
    const max = comma === "" ? min : Number(high);
    return min <= max ? { repeat, min, max } : refuse();
  }

  private atom(): Pattern {
    const character = this.next();
    if (character === "(") return this.group();
    if (character === "[") return { holds: this.set() };
    if (character === ".") return { holds: (point) => point !== 10 && point !== 13 };
    if (character === "\\") return { holds: this.escape() };
    return "*+?{}]".includes(character) ? refuse() : { holds: this.one(character) };
  }

  private group(): Pattern {
    this.groups += 1;
    if (this.groups > MOST_GROUPS) refuse();
    const inner = this.branches();
    this.groups -= 1;
    return this.take(")") ? inner : refuse();
  }

  private one(character: string): Holds {
    const wanted = codeOf(character);
    return (point) => point === wanted;
  }

  private escape(): Holds {
    const negated = this.peek() === "P";
    if (!negated && this.peek() !== "p") return this.one(this.escaped());
    this.next();
    if (!this.take("{")) return refuse();
    const category = this.until("}");
    if (!CATEGORY.test(category)) return refuse();
    const regex = new RegExp(`^\\p{${category}}$`, "u");
    return (point) => regex.test(String.fromCodePoint(point)) !== negated;
  }

  private escaped(): string {
    return ESCAPED[this.next()] ?? refuse();
  }

  private member(): Holds {
    if (this.take("\\")) {
      if ("pP".includes(this.peek())) return this.escape();
      return this.range(this.escaped());
    }
    return this.range(this.plain());
  }

  private plain(): string {
    const character = this.next();
    return "-[".includes(character) ? refuse() : character;
  }

  private range(low: string): Holds {
    if (this.peek() !== "-" || this.left.at(-2) === "]") return this.one(low);
    this.next();
    const [from, to] = [codeOf(low), codeOf(this.take("\\") ? this.escaped() : this.plain())];
    return from <= to ? (point) => point >= from && point <= to : refuse();
  }

  private set(): Holds {
    const negated = this.take("^");
    const members: Holds[] = this.take("-") ? [this.one("-")] : [this.peek() === "]" ? refuse() : this.member()];
    while (!this.take("]")) {
      if (this.peek() === "-" && this.left.at(-2) === "]") members.push(this.one(this.next()));
      else members.push(this.member());
    }
    return (point) => members.some((holds) => holds(point)) !== negated;
  }
}

const sizeOf = (pattern: Pattern): number => {
  if ("holds" in pattern) return 1;
  if ("any" in pattern) return pattern.any.reduce((total, branch) => total + sizeOf(branch) + 2, 1);
  if ("all" in pattern) return pattern.all.reduce((total, part) => total + sizeOf(part), 0);
  const once = Math.max(1, sizeOf(pattern.repeat));
  return pattern.min * once + (pattern.max === undefined ? once + 2 : (pattern.max - pattern.min) * (once + 1));
};

export const readPattern = (source: string): Pattern | undefined => {
  try {
    const pattern = new Reader(source).read();
    return sizeOf(pattern) <= MOST_STEPS ? pattern : undefined;
  } catch (error) {
    if (error instanceof NotRegexp) return undefined;
    throw error;
  }
};

interface Step {
  holds?: Holds;
  to: number[];
}

interface Place {
  at: number[];
  done: boolean;
  after: Map<number, Place>;
}

const stepsOf = (pattern: Pattern): Step[] => {
  const steps: Step[] = [];
  const add = (step: Step): Step => {
    steps.push(step);
    return step;
  };
  const fork = (): Step => add({ to: [steps.length + 1] });
  const join = (forks: Step[]): void => {
    for (const { to } of forks) to.push(steps.length);
  };
  const write = (part: Pattern): void => {
    if ("holds" in part) add({ holds: part.holds, to: [steps.length + 1] });
    else if ("all" in part) part.all.forEach(write);
    else if ("any" in part) {
      const ends = part.any.map((branch) => {
        const start = fork();
        write(branch);
        const end = add({ to: [] });
        start.to.push(steps.length);
        return end;
      });
      add({ to: [] });
      join(ends);
    } else {
      for (let count = 0; count < part.min; count += 1) write(part.repeat);
      const again = steps.length;
      const forks: Step[] = [];
      for (let count = part.min; count < (part.max ?? part.min + 1); count += 1) {
        forks.push(fork());
        write(part.repeat);
      }
      if (part.max === undefined) add({ to: [again] });
      join(forks);
    }
  };
  write(pattern);
  return steps;
};

const matcherOf = (pattern: Pattern): ((text: string) => boolean) => {
  const steps = stepsOf(pattern);
  const places = new Map<string, Place>();
  let known = 0;
  const placeOf = (from: number[]): Place => {
    const reached = new Set(from);
    for (const index of reached) if (steps[index]?.holds === undefined) for (const next of steps[index]?.to ?? []) reached.add(next);
    const at = [...reached].filter((index) => steps[index]?.holds !== undefined).sort((left, right) => left - right);
    const done = reached.has(steps.length);
    const key = `${String(done)} ${at.join(" ")}`;
    const place = places.get(key) ?? { at, done, after: new Map<number, Place>() };
    places.set(key, place);
    return place;
  };
  const after = (place: Place, point: number): Place => {
    const next = placeOf(place.at.filter((index) => steps[index]!.holds!(point)).map((index) => index + 1));
    known += next.at.length + 1;
    place.after.set(point, next);
    return next;
  };
  let start = placeOf([0]);
  return (text) => {
    let place = start;
    for (const character of text) {
      const point = codeOf(character);
      if (known > MOST_KNOWN) {
        known = 0;
        places.clear();
        start = placeOf([0]);
        place = { ...place, after: new Map() };
      }
      place = place.after.get(point) ?? after(place, point);
      if (place.at.length === 0 && !place.done) return false;
    }
    return place.done;
  };
};

const matchers = new Map<string, (text: string) => boolean>();

export const matchesPattern = (source: string, text: string): boolean | undefined => {
  let matcher = matchers.get(source);
  if (matcher === undefined) {
    const pattern = readPattern(source);
    if (pattern === undefined) return undefined;
    matcher = matcherOf(pattern);
    if (matchers.size === MOST_MATCHERS) matchers.clear();
    matchers.set(source, matcher);
  }
  return matcher(text);
};
