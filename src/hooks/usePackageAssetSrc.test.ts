import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePackageAssetSrc } from "./usePackageAssetSrc";

describe("usePackageAssetSrc", () => {
  it("routes installed package artwork through the Web API", () => {
    const { result } = renderHook(() =>
      usePackageAssetSrc("brazil-1962/assets/images/santos badge.png"),
    );
    expect(result.current).toBe(
      "/api/v1/package-assets/brazil-1962/assets/images/santos%20badge.png",
    );
  });

  it("serves bundled artwork directly", () => {
    const { result } = renderHook(() => usePackageAssetSrc("assets/worlds/demo/logo.png"));
    expect(result.current).toBe("/assets/worlds/demo/logo.png");
  });

  it("returns nothing for an empty path", () => {
    expect(renderHook(() => usePackageAssetSrc(null)).result.current).toBeNull();
  });
});
