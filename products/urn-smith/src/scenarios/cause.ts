export const messageOf = (error: unknown): string => String((error as { message?: unknown } | null | undefined)?.message ?? error);

export const causeLine = (error: unknown): string => `  cause: ${messageOf(error).split("\n")[0] ?? ""}`;
