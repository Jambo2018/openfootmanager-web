import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// ── Build-time version constants ──
// The base semver lives in package.json. Channel, commit and build date are
// injected at build time so no generated metadata is needed in the repository.

function readBaseVersion(): string {
  const config = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
    version?: string;
  };

  return config.version ?? "0.0.0";
}

function readCommitSha(): string {
  // @ts-expect-error process is a nodejs global
  const ciSha: string | undefined = process.env.GITHUB_SHA;

  if (ciSha) {
    return ciSha.slice(0, 7);
  }

  try {
    return execFileSync("git", ["rev-parse", "--short=7", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "unknown";
  }
}

// Odd minor versions are the unstable stream, even minors are stable releases.
function defaultChannel(version: string): string {
  const minor = Number.parseInt(version.split(".")[1] ?? "", 10);

  if (!Number.isFinite(minor)) {
    return "dev";
  }

  return minor % 2 === 1 ? "nightly" : "stable";
}

function resolveChannel(version: string, isBuild: boolean): string {
  // @ts-expect-error process is a nodejs global
  const explicit: string | undefined = process.env.OFM_CHANNEL;

  if (explicit) {
    return explicit;
  }

  return isBuild ? defaultChannel(version) : "dev";
}

function normalizeModuleId(id: string): string {
  return id.replaceAll("\\", "/");
}

function isNodeModulePackage(id: string, packageName: string): boolean {
  const normalizedId = normalizeModuleId(id);
  const packagePath = `/node_modules/${packageName}`;

  return (
    normalizedId.includes(`${packagePath}/`) ||
    normalizedId.endsWith(packagePath)
  );
}

function matchesAnyPackage(id: string, packageNames: string[]): boolean {
  return packageNames.some((packageName) => isNodeModulePackage(id, packageName));
}

function isAppModule(id: string, modulePath: string): boolean {
  return normalizeModuleId(id).endsWith(modulePath);
}

function matchesAnyAppModule(id: string, modulePaths: string[]): boolean {
  return modulePaths.some((modulePath) => isAppModule(id, modulePath));
}

function manualChunks(id: string): string | undefined {
  if (matchesAnyAppModule(id, ["/src/lib/countries.ts"])) {
    return "countries";
  }

  if (id.indexOf("node_modules") === -1) {
    return undefined;
  }

  if (matchesAnyPackage(id, ["i18n-iso-countries"])) {
    return "countries";
  }

  if (matchesAnyPackage(id, ["react-router", "react-router-dom"])) {
    return "router";
  }

  if (
    matchesAnyPackage(id, [
      "i18next",
      "react-i18next",
      "i18next-resources-to-backend",
    ])
  ) {
    return "i18n";
  }

  if (isNodeModulePackage(id, "lucide-react")) {
    return "icons";
  }

  if (matchesAnyPackage(id, ["react", "react-dom", "scheduler"])) {
    return "react-vendor";
  }

  return undefined;
}

// https://vite.dev/config/
export default defineConfig(async ({ command }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@tauri-apps/api/core": new URL("./src/test-tauri-core.ts", import.meta.url).pathname,
      "@tauri-apps/api/event": new URL("./src/test-tauri-event.ts", import.meta.url).pathname,
      "@tauri-apps/api/window": new URL("./src/test-tauri-window.ts", import.meta.url).pathname,
      "@tauri-apps/plugin-dialog": new URL("./src/test-tauri-dialog.ts", import.meta.url).pathname,
      "@tauri-apps/plugin-opener": new URL("./src/test-tauri-opener.ts", import.meta.url).pathname,
    },
  },
  define: (() => {
    const version = readBaseVersion();

    return {
      __APP_VERSION__: JSON.stringify(version),
      __APP_CHANNEL__: JSON.stringify(
        resolveChannel(version, command === "build"),
      ),
      __APP_COMMIT__: JSON.stringify(readCommitSha()),
      __APP_BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    };
  })(),
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["src/test-setup.ts"],
    coverage: {
      exclude: [
        "src/i18n/locales/**",
        "src/**/*.test.{ts,tsx}",
        "scripts/**/*.test.ts",
        "src/test-setup.ts",
      ],
    },
  },

  clearScreen: false,
  build: {
    rollupOptions: {
      output: {
        manualChunks,
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
}));
