import { httpRequest } from "../api/httpClient";
import type { PackageInfo } from "../components/menu/WorldSelect";

export interface StackConflictInfo {
  severity: "warning" | "error";
  code: string;
  entityKind: string;
  entityId: string;
  packages: string[];
}

export async function listInstalledPackages(): Promise<PackageInfo[]> {
  return httpRequest<PackageInfo[]>("/api/v1/packages");
}

export async function installPackage(source: string | File): Promise<PackageInfo> {
  if (typeof source === "string") throw new Error("be.error.package.noFile");
  const form = new FormData();
  form.append("package", source, source.name);
  return httpRequest<PackageInfo>("/api/v1/packages", {
    method: "POST",
    body: form,
  });
}

export async function uninstallPackage(id: string): Promise<void> {
  return httpRequest<void>(`/api/v1/packages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function checkPackageStack(
  packageIds: string[],
): Promise<StackConflictInfo[]> {
  return httpRequest<StackConflictInfo[]>("/api/v1/packages/stack/check", {
    method: "POST",
    body: JSON.stringify({ packageIds }),
  });
}

export function selectOfmPackageFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".ofm";
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}
