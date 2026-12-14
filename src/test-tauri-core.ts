export async function invoke<T = unknown>(_command: string, _args?: unknown): Promise<T> {
  return undefined as T;
}
export const isTauri = () => false;
export function convertFileSrc(filePath: string): string {
  return filePath;
}
