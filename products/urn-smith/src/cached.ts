interface Cache<K, V> {
  has: (key: K) => boolean;
  get: (key: K) => V | undefined;
  set: (key: K, value: V) => unknown;
}

export const cachedIn = <K, V>(cache: Cache<K, V>, key: K, make: () => V): V => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as V;
};
