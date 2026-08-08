import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { evictAssetDataUrl, useAssetDataUrl } from "./useAssetDataUrl";

describe("useAssetDataUrl", () => {
  it("returns null without a project or relative path", () => {
    expect(renderHook(() => useAssetDataUrl(null, "project")).result.current).toBeNull();
    expect(renderHook(() => useAssetDataUrl("logo.png", undefined)).result.current).toBeNull();
  });

  it("returns a same-origin managed asset URL", () => {
    const { result } = renderHook(() => useAssetDataUrl("assets/logo.png", "project-1"));
    expect(result.current).toBe(
      "/api/v1/editor/projects/project-1/assets/assets/logo.png?v=0",
    );
  });

  it("changes the cache revision after eviction or refresh", () => {
    evictAssetDataUrl("project-2", "assets/logo.png");
    const { result } = renderHook(() =>
      useAssetDataUrl("assets/logo.png", "project-2", 2),
    );
    expect(result.current).toBe(
      "/api/v1/editor/projects/project-2/assets/assets/logo.png?v=3",
    );
  });
});
