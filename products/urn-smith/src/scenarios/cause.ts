export const causeLine = (error: unknown): string => `  cause: ${String((error as { message?: unknown } | null | undefined)?.message ?? error).split("\n")[0] ?? ""}`;
