export const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "The workspace request failed.";

export function throwOnError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export function workspaceErrorMessage(error: unknown) {
  return messageOf(error);
}
