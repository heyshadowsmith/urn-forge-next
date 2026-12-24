import { isAbsolute, join, normalize } from "node:path";

export const pathFrom = (folder: string, path: string): string => (isAbsolute(path) ? normalize(path) : join(folder, path));
