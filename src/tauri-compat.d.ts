declare module "@tauri-apps/api/core" {
  export function invoke<T = unknown>(command: string, args?: Record<string, unknown>): Promise<T>;
  export function isTauri(): boolean;
}

declare module "@tauri-apps/api/event" {
  export function listen<T = unknown>(event: string, handler: (event: T) => void): Promise<() => void>;
}

declare module "@tauri-apps/api/window" {
  export function getCurrentWindow(): {
    close(): Promise<void>;
    hide(): Promise<void>;
    show(): Promise<void>;
  };
}

declare module "@tauri-apps/plugin-dialog" {
  export function open(options?: unknown): Promise<string | string[] | null>;
}

declare module "@tauri-apps/plugin-opener" {
  export function openUrl(url: string): Promise<void>;
}
