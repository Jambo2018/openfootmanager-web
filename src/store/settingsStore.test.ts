import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSettingsStore } from "./settingsStore";

const DEFAULT_SETTINGS = {
  theme: "dark",
  language: "zh-CN",
  currency: "EUR",
  default_match_mode: "live",
  auto_save: true,
  match_speed: "normal",
  show_match_commentary: true,
  confirm_advance: false,
  continue_to_next_event: false,
  ui_scale: "normal",
  high_contrast: false,
} as const;

const SUPPORTED_CURRENCIES = [
  { code: "EUR", symbol: "€", exchange_rate: 1 },
  { code: "GBP", symbol: "£", exchange_rate: 0.86 },
  { code: "USD", symbol: "$", exchange_rate: 1.08 },
] as const;

beforeEach(() => {
  window.localStorage.clear();
  useSettingsStore.setState({
    settings: { ...DEFAULT_SETTINGS },
    currency: SUPPORTED_CURRENCIES[0],
    supportedCurrencies: {
      EUR: SUPPORTED_CURRENCIES[0],
      GBP: SUPPORTED_CURRENCIES[1],
      USD: SUPPORTED_CURRENCIES[2],
    },
    loaded: false,
  });
});

describe("useSettingsStore", () => {
  it("starts with default settings and an unloaded flag", () => {
    const state = useSettingsStore.getState();
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
    expect(state.loaded).toBe(false);
  });

  it("loads browser settings and merges missing fields with defaults", async () => {
    window.localStorage.setItem(
      "ofm-settings",
      JSON.stringify({ language: "es", confirm_advance: true }),
    );

    await useSettingsStore.getState().loadSettings();

    expect(useSettingsStore.getState().loaded).toBe(true);
    expect(useSettingsStore.getState().settings).toEqual({
      ...DEFAULT_SETTINGS,
      language: "es",
      confirm_advance: true,
    });
    expect(useSettingsStore.getState().currency).toEqual(SUPPORTED_CURRENCIES[0]);
  });

  it("falls back to defaults when stored JSON is invalid", async () => {
    window.localStorage.setItem("ofm-settings", "not-json");

    await useSettingsStore.getState().loadSettings();

    expect(useSettingsStore.getState().loaded).toBe(true);
    expect(useSettingsStore.getState().settings).toEqual(DEFAULT_SETTINGS);
    expect(useSettingsStore.getState().currency).toEqual(SUPPORTED_CURRENCIES[0]);
  });

  it("resolves currency metadata from the browser catalog", async () => {
    window.localStorage.setItem(
      "ofm-settings",
      JSON.stringify({ language: "zh-CN", currency: "GBP" }),
    );

    await useSettingsStore.getState().loadSettings();

    expect(useSettingsStore.getState().settings.currency).toBe("GBP");
    expect(useSettingsStore.getState().currency).toEqual(SUPPORTED_CURRENCIES[1]);
  });

  it("optimistically merges and persists setting updates", async () => {
    useSettingsStore.setState({
      settings: { ...DEFAULT_SETTINGS, language: "pt" },
      loaded: true,
    });

    await useSettingsStore.getState().updateSettings({
      currency: "USD",
      high_contrast: true,
    });

    const expected = {
      ...DEFAULT_SETTINGS,
      language: "pt",
      currency: "USD" as const,
      high_contrast: true,
    };
    expect(useSettingsStore.getState().settings).toEqual(expected);
    expect(JSON.parse(window.localStorage.getItem("ofm-settings") ?? "null")).toEqual(expected);
    expect(useSettingsStore.getState().currency).toEqual(SUPPORTED_CURRENCIES[2]);
  });

  it("rolls back an update when browser persistence fails", async () => {
    const error = new Error("save failed");
    const setItem = vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw error;
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await useSettingsStore.getState().updateSettings({ match_speed: "fast" });

    expect(useSettingsStore.getState().settings.match_speed).toBe("normal");
    expect(consoleError).toHaveBeenCalledWith("Failed to save settings:", error);
    setItem.mockRestore();
    consoleError.mockRestore();
  });
});
