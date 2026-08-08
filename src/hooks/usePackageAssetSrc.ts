import { resolveLocalMediaPath } from "../lib/mediaAssets";
import { isPackageQualifiedAsset } from "../lib/packageAssets";

/**
 * The app data directory, resolved once per session.
 *
 * Every club badge and player face on a screen asks for this, so the lookup is
 * shared rather than repeated per image.
 */
/** Test seam: drop the cached directory so each test starts clean. */
export function resetPackageAssetRoot(): void {}

/**
 * Turn a stored media path into something an `<img>` can load.
 *
 * Assets bundled with the app resolve synchronously against the frontend root.
 * Assets extracted from an installed package live outside the bundle and are
 * fetched through the same-origin package-assets API.
 */
export function usePackageAssetSrc(path: string | null | undefined): string | null {
  if (!path) return null;
  if (!isPackageQualifiedAsset(path)) return resolveLocalMediaPath(path);
  const encoded = path.trim().split("/").map(encodeURIComponent).join("/");
  return `/api/v1/package-assets/${encoded}`;
}
