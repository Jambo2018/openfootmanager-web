import { create } from "zustand";

export interface AppSettings {
  theme: "dark" | "light" | "system";
  language: string;
  currency: "EUR" | "GBP" | "USD";
  default_match_mode: "live" | "spectator" | "delegate";
  auto_save: boolean;
  match_speed: "slow" | "normal" | "fast";
  show_match_commentary: boolean;
  confirm_advance: boolean;
  continue_to_next_event: boolean;
  ui_scale: "small" | "normal" | "large" | "xlarge";
  high_contrast: boolean;
}

export interface CurrencyDefinition {
  code: AppSettings["currency"];
  symbol: string;
  exchange_rate: number;
}

interface SettingsResponse {
  settings: Partial<AppSettings>;
  currency: CurrencyDefinition;
  supported_currencies: CurrencyDefinition[];
}

const DEFAULT_SETTINGS: AppSettings = {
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
};

const DEFAULT_CURRENCY: CurrencyDefinition = {
  code: "EUR",
  symbol: "€",
  exchange_rate: 1,
};

const BROWSER_SETTINGS_KEY = "ofm-settings";
const BROWSER_SUPPORTED_CURRENCIES: CurrencyDefinition[] = [
  DEFAULT_CURRENCY,
  { code: "GBP", symbol: "£", exchange_rate: 0.86 },
  { code: "USD", symbol: "$", exchange_rate: 1.08 },
];

function mergeWithDefaultSettings(settings: Partial<AppSettings> = {}): AppSettings {
  return { ...DEFAULT_SETTINGS, ...settings };
}

async function persistSettings(settings: AppSettings) {
  window.localStorage.setItem(BROWSER_SETTINGS_KEY, JSON.stringify(settings));
}

function loadBrowserSettings(): SettingsResponse {
  const stored = window.localStorage.getItem(BROWSER_SETTINGS_KEY);
  let settings: Partial<AppSettings> = {};
  if (stored) {
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      settings = parsed as Partial<AppSettings>;
    }
  }
  const merged = mergeWithDefaultSettings(settings);
  const supportedCurrencies = indexSupportedCurrencies(BROWSER_SUPPORTED_CURRENCIES);
  return {
    settings: merged,
    currency: resolveCurrency(merged.currency, supportedCurrencies),
    supported_currencies: BROWSER_SUPPORTED_CURRENCIES,
  };
}

function indexSupportedCurrencies(
  currencies: CurrencyDefinition[] = [],
): Record<string, CurrencyDefinition> {
  const index = currencies.reduce<Record<string, CurrencyDefinition>>((acc, currency) => {
    acc[currency.code] = currency;
    return acc;
  }, {});

  if (!index[DEFAULT_CURRENCY.code]) {
    index[DEFAULT_CURRENCY.code] = DEFAULT_CURRENCY;
  }

  return index;
}

function resolveCurrency(
  code: AppSettings["currency"],
  supportedCurrencies: Record<string, CurrencyDefinition>,
): CurrencyDefinition {
  return supportedCurrencies[code]
    ?? supportedCurrencies[DEFAULT_SETTINGS.currency]
    ?? DEFAULT_CURRENCY;
}

interface SettingsStore {
  settings: AppSettings;
  currency: CurrencyDefinition;
  supportedCurrencies: Record<string, CurrencyDefinition>;
  loaded: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: mergeWithDefaultSettings(),
  currency: DEFAULT_CURRENCY,
  supportedCurrencies: indexSupportedCurrencies(),
  loaded: false,

  loadSettings: async () => {
    try {
      const response = loadBrowserSettings();
      const settings = mergeWithDefaultSettings(response.settings);
      const supportedCurrencies = indexSupportedCurrencies(response.supported_currencies);

      set({
        settings,
        currency: resolveCurrency(settings.currency, supportedCurrencies),
        supportedCurrencies,
        loaded: true,
      });
    } catch {
      set({
        settings: mergeWithDefaultSettings(),
        currency: DEFAULT_CURRENCY,
        supportedCurrencies: indexSupportedCurrencies(),
        loaded: true,
      });
    }
  },

  updateSettings: async (partial) => {
    const previousState = get();
    const previousSettings = previousState.settings;
    const merged = mergeWithDefaultSettings({ ...previousSettings, ...partial });
    const currency = resolveCurrency(merged.currency, previousState.supportedCurrencies);

    set({ settings: merged, currency });
    try {
      await persistSettings(merged);
    } catch (err) {
      set({
        settings: previousSettings,
        currency: previousState.currency,
        supportedCurrencies: previousState.supportedCurrencies,
      });
      console.error("Failed to save settings:", err);
    }
  },
}));
