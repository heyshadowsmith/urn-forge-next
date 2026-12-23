import { OutOfTime, tick } from "./budget.ts";

type Re = { alt: Re[] } | { seq: Re[] } | { rep: Re; min: number; max: number } | { set: (point: number) => boolean };

export const LONG = 64;
const PREFERRED = [..."abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((character) => character.codePointAt(0) ?? 0);
const ESCAPED: Record<string, number> = { n: 10, r: 13, t: 9 };

const single = (point: number) => (other: number) => other === point;

const property = (name: string, negated: boolean): ((point: number) => boolean) => {
  const regex = new RegExp(`^\\p{${name}}$`, "u");
  return (point) => regex.test(String.fromCodePoint(point)) !== negated;
};

class Reader {
  private index = 0;
  private readonly points: string[];

  constructor(source: string) {
    this.points = [...source];
  }

  private peek(): string | undefined {
    return this.points[this.index];
  }

  private next(): string {
    const point = this.points[this.index] ?? "";
    this.index += 1;
    return point;
  }

  read(): Re {
    const found = this.alternation();
    if (this.index < this.points.length) throw new Error(`Unexpected ${this.peek() ?? ""}`);
    return found;
  }

  private alternation(): Re {
    const branches = [this.sequence()];
    while (this.peek() === "|") {
      this.next();
      branches.push(this.sequence());
    }
    return branches.length === 1 ? (branches[0] as Re) : { alt: branches };
  }

  private sequence(): Re {
    const pieces: Re[] = [];
    while (this.peek() !== undefined && this.peek() !== "|" && this.peek() !== ")") pieces.push(this.piece());
    return { seq: pieces };
  }

  private piece(): Re {
    const atom = this.atom();
    const quantifier = this.peek();
    if (quantifier === "*" || quantifier === "+" || quantifier === "?") {
      this.next();
      return { rep: atom, min: quantifier === "+" ? 1 : 0, max: quantifier === "?" ? 1 : Number.POSITIVE_INFINITY };
    }
    if (quantifier !== "{") return atom;
    this.next();
    let text = "";
    while (this.peek() !== "}" && this.peek() !== undefined) text += this.next();
    this.next();
    const [low = "0", high] = text.split(",");
    return { rep: atom, min: Number(low), max: high === undefined ? Number(low) : high === "" ? Number.POSITIVE_INFINITY : Number(high) };
  }

  private atom(): Re {
    const point = this.next();
    if (point === "(") {
      const inner = this.alternation();
      if (this.next() !== ")") throw new Error("Unclosed group");
      return inner;
    }
    if (point === "[") return { set: this.characterClass() };
    if (point === ".") return { set: (other) => other !== 10 && other !== 13 };
    if (point === "\\") return { set: this.escape() };
    return { set: single(point.codePointAt(0) ?? 0) };
  }

  private escape(): (point: number) => boolean {
    const point = this.next();
    if (point === "p" || point === "P") {
      this.next();
      let name = "";
      while (this.peek() !== "}" && this.peek() !== undefined) name += this.next();
      this.next();
      return property(name, point === "P");
    }
    return single(ESCAPED[point] ?? point.codePointAt(0) ?? 0);
  }

  private classPoint(): number | ((point: number) => boolean) {
    const point = this.next();
    if (point !== "\\") return point.codePointAt(0) ?? 0;
    const escaped = this.peek() ?? "";
    if (escaped === "p" || escaped === "P") return this.escape();
    this.next();
    return ESCAPED[escaped] ?? escaped.codePointAt(0) ?? 0;
  }

  private characterClass(): (point: number) => boolean {
    const negated = this.peek() === "^";
    if (negated) this.next();
    const members: ((point: number) => boolean)[] = [];
    let first = true;
    while (this.peek() !== "]" || first) {
      if (this.peek() === undefined) throw new Error("Unclosed class");
      first = false;
      const low = this.classPoint();
      if (typeof low === "number" && this.peek() === "-" && this.points[this.index + 1] !== "]") {
        this.next();
        const high = this.classPoint();
        const top = typeof high === "number" ? high : low;
        members.push((point) => point >= low && point <= top);
      } else members.push(typeof low === "number" ? single(low) : low);
    }
    this.next();
    return (point) => members.some((member) => member(point)) !== negated;
  }
}

const ends = (re: Re, text: number[], starts: Set<number>): Set<number> => {
  if ("set" in re) return new Set([...starts].filter((index) => index < text.length && re.set(text[index] ?? 0)).map((index) => index + 1));
  if ("alt" in re) return new Set(re.alt.flatMap((branch) => [...ends(branch, text, starts)]));
  if ("seq" in re) return re.seq.reduce((found, part) => ends(part, text, found), starts);
  let reached = starts;
  for (let count = 0; count < re.min && reached.size > 0; count += 1) reached = ends(re.rep, text, reached);
  const all = new Set(reached);
  for (let count = re.min; count < re.max && reached.size > 0; count += 1) {
    reached = new Set([...ends(re.rep, text, reached)].filter((index) => !all.has(index)));
    for (const index of reached) all.add(index);
  }
  return all;
};

export const accepts = (source: string, text: string): boolean => {
  const points = [...text].map((character) => character.codePointAt(0) ?? 0);
  return ends(new Reader(source).read(), points, new Set([0])).has(points.length);
};

const picks = (holds: (point: number) => boolean): string[] => {
  const found: number[] = PREFERRED.filter(holds).slice(0, 3);
  for (let point = 0x21; found.length < 3 && point < 0x3000; point += 1) if (holds(point) && !found.includes(point)) found.push(point);
  return found.map((point) => String.fromCodePoint(point));
};

const PER_LENGTH = 4;

const shortest = (values: string[]): string[] => {
  const counts = new Map<number, number>();
  return [...new Set(values)]
    .map((value) => ({ value, length: [...value].length }))
    .sort((left, right) => left.length - right.length)
    .filter(({ length }) => {
      const count = counts.get(length) ?? 0;
      counts.set(length, count + 1);
      return count < PER_LENGTH;
    })
    .slice(0, LONG)
    .map(({ value }) => value);
};

const join = (lefts: string[], rights: string[]): string[] => {
  tick();
  return shortest(lefts.flatMap((left) => rights.map((right) => `${left}${right}`)));
};

const matches = (re: Re, extra: number): string[] => {
  if ("set" in re) return picks(re.set);
  if ("alt" in re) return shortest(re.alt.flatMap((branch) => matches(branch, extra)));
  if ("seq" in re) return re.seq.reduce<string[]>((found, part) => join(found, matches(part, extra)), [""]);
  const items = matches(re.rep, extra);
  const found: string[] = [];
  let repeated = re.min === 0 ? [""] : items;
  for (let count = 1; count < re.min; count += 1) repeated = join(repeated, items);
  for (let count = re.min; count <= Math.min(re.max, re.min + extra); count += 1) {
    found.push(...repeated);
    repeated = join(repeated, items);
  }
  return shortest(found);
};

const found = new Map<string, string[]>();

const fresh = (source: string, extra: number): string[] => {
  try {
    return matches(new Reader(source).read(), extra);
  } catch (error) {
    if (error instanceof OutOfTime) throw error;
    return [];
  }
};

export const matchesOf = (source: string, length: number): string[] => {
  const extra = Math.min(LONG, Math.max(3, length));
  const key = `${String(extra)} ${source}`;
  const known = found.get(key);
  if (known !== undefined) return known;
  const made = fresh(source, extra);
  found.set(key, made);
  return made;
};

export const regexOf = (source: string): RegExp | undefined => {
  let text = "";
  let inClass = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index] ?? "";
    if (character === "\\") {
      text += `${character}${source[index + 1] ?? ""}`;
      index += 1;
    } else if (character === "[") {
      inClass = true;
      text += character;
    } else if (character === "]") {
      inClass = false;
      text += character;
    } else text += character === "." && !inClass ? "[^\\n\\r]" : character;
  }
  try {
    return new RegExp(`^(?:${text})$`, "u");
  } catch {
    return undefined;
  }
};
