const plain = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]/gu, "");

const shortened = (text: string): string[] => [text, ...[...text].map((_letter, place) => text.slice(0, place) + text.slice(place + 1))];

const isTypo = (given: string, name: string): boolean => {
  if (given.length < 4 && name.length < 4 && name[0] !== given[0]) return false;
  const near = shortened(name);
  return shortened(given).some((text) => near.includes(text));
};

const startsLike = (given: string, name: string): boolean => {
  const [short, long] = [given.split("-"), name.split("-")];
  return short.length === long.length && short.every((word, index) => long[index]!.startsWith(word));
};

export const closest = (given: string, names: string[]): string | undefined => {
  if (given.length < 2) return undefined;
  const same = names.find((name) => plain(name) === plain(given));
  const begun = names.filter((name) => startsLike(given, name));
  return same ?? (begun.length === 1 ? begun[0] : names.find((name) => isTypo(plain(given), plain(name))));
};

export const nearestTold = (name = ""): { nearest?: string } => (name === "" ? {} : { nearest: name });
