export async function listen(
  _event: string,
  _handler: (_event: unknown) => void,
): Promise<() => void> {
  return () => undefined;
}
