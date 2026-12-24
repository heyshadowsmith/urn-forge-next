export const stop = (clause: string, text: string, code: number): never => {
  process.stderr.write(`${text}\nclause: ${clause}\n`);
  process.exit(code);
};
