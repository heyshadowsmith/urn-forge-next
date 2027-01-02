export const reachable = <T>(start: Iterable<T>, next: (from: T) => Iterable<T>): Set<T> => {
  const found = new Set(start);
  for (const from of found) for (const to of next(from)) found.add(to);
  return found;
};
