/**
 * Build-time version identity.
 *
 * The base semver comes from `package.json`; channel, commit and build date
 * are injected by `vite.config.ts` at build time.
 */

export const APP_VERSION = __APP_VERSION__;
export const APP_CHANNEL = __APP_CHANNEL__;
export const APP_COMMIT = __APP_COMMIT__;
export const APP_BUILD_DATE = __APP_BUILD_DATE__;

export const IS_STABLE_BUILD = APP_CHANNEL === "stable";

/**
 * Version string shown in the UI and the window title.
 *
 * - stable  → `v0.4.0`
 * - nightly → `v0.3.0-nightly · f164fcd`
 * - dev     → `v0.3.0-dev · f164fcd`
 *
 * The channel token is deliberately untranslated: it is part of a semver
 * identifier, not prose.
 */
export function formatAppVersion(): string {
  if (IS_STABLE_BUILD) {
    return `v${APP_VERSION}`;
  }

  const base = `v${APP_VERSION}-${APP_CHANNEL}`;

  return APP_COMMIT === "unknown" ? base : `${base} · ${APP_COMMIT}`;
}
