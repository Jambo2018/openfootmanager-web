import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const temporaryDirectories: string[] = [];
const scriptPath = join(process.cwd(), "scripts/deploy-docker-artifact.sh");

function makeArtifactDirectory(): string {
  const directory = mkdtempSync(join(tmpdir(), "ofm-deploy-test-"));
  temporaryDirectories.push(directory);

  for (const file of [
    "openfootmanager-web-0.3.0-linux-amd64.tar",
    "openfootmanager-web-0.3.0-linux-amd64.tar.sha256",
    "compose.yaml",
    ".env.example",
  ]) {
    writeFileSync(join(directory, file), "test\n");
  }

  return directory;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("deploy-docker-artifact.sh", () => {
  it("uses pnpm for local builds and Docker frontend dependencies", () => {
    const deployScript = readFileSync(scriptPath, "utf8");
    const dockerfile = readFileSync(join(process.cwd(), "Dockerfile"), "utf8");

    expect(deployScript).toContain("pnpm run docker:artifact");
    expect(deployScript).not.toMatch(/(^|\s)npm run docker:artifact/);
    expect(dockerfile).toContain("pnpm install --frozen-lockfile");
    expect(dockerfile).toContain("COPY package.json pnpm-lock.yaml ./");
    expect(dockerfile).not.toContain("package-lock.json");
    expect(dockerfile).not.toContain("npm ci");
  });

  it("requires a deployment host", () => {
    const result = spawnSync("bash", [scriptPath, "--dry-run"], {
      cwd: process.cwd(),
      encoding: "utf8",
      env: {
        ...process.env,
        OFM_DEPLOY_HOST: "",
        OFM_SKIP_BUILD: "1",
      },
    });

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("OFM_DEPLOY_HOST is required");
  });

  it("prints the upload and remote deployment plan without connecting", () => {
    const artifactDirectory = makeArtifactDirectory();
    const result = spawnSync("bash", [scriptPath, "--dry-run"], {
      cwd: process.cwd(),
      encoding: "utf8",
      env: {
        ...process.env,
        OFM_DEPLOY_HOST: "192.0.2.10",
        OFM_DEPLOY_USER: "root",
        OFM_DEPLOY_PORT: "22",
        OFM_DOCKER_OUTPUT_DIR: artifactDirectory,
        OFM_SKIP_BUILD: "1",
      },
    });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("root@192.0.2.10:22");
    expect(result.stdout).toContain("/opt/openfootmanager-web/app");
    expect(result.stdout).toContain("docker compose up -d --no-build --force-recreate");
  });
});
