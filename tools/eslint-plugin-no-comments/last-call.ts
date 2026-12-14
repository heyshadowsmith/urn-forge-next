export const lastCall = <T>(compute: (source: string, language: string) => T): ((source: string, language: string) => T) => {
  let last: { source: string; language: string; value: T } | undefined;
  return (source, language) => {
    if (last?.source !== source || last.language !== language) last = { source, language, value: compute(source, language) };
    return last.value;
  };
};
