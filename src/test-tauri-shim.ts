export async function invoke<T = unknown>(_command: string, _args?: unknown): Promise<T> {
  return undefined as T;
}
export const isTauri = () => false;
export async function listen(
  _event: string,
  _handler: (_event: unknown) => void,
): Promise<() => void> {
  return () => undefined;
}
export const getCurrentWindow = () => ({
  close: async () => undefined,
  hide: async () => undefined,
  show: async () => undefined,
});
export async function open(_options?: unknown): Promise<string | string[] | null> {
  return null;
}
export async function openUrl(_url: string): Promise<void> {}
