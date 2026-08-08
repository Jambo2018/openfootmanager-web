import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chooseBrowserFile, uploadEditorAsset } from "../../../services/editorService";
import { useAssetPicker } from "./useAssetPicker";

vi.mock("../../../services/editorService", () => ({
  chooseBrowserFile: vi.fn(),
  uploadEditorAsset: vi.fn(),
  editorAssetUrl: (projectId: string, path: string) =>
    `/api/v1/editor/projects/${projectId}/assets/${path}`,
}));

const mockedChoose = vi.mocked(chooseBrowserFile);
const mockedUpload = vi.mocked(uploadEditorAsset);

function setup(overrides: Partial<Parameters<typeof useAssetPicker>[0]> = {}) {
  const commit = vi.fn();
  const onError = vi.fn();
  const options = {
    relPath: null as string | null,
    projectDir: "web-project" as string | undefined,
    entityId: () => "man-utd",
    commit,
    onError,
    ...overrides,
  };
  return { hook: renderHook(() => useAssetPicker(options)), commit, onError };
}

describe("useAssetPicker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedChoose.mockResolvedValue(new File(["png"], "crest.png", { type: "image/png" }));
    mockedUpload.mockResolvedValue("assets/images/man-utd.png");
  });

  it("uploads the chosen browser file and commits the managed path", async () => {
    const { hook, commit, onError } = setup();
    await act(async () => hook.result.current.pick());
    expect(mockedUpload).toHaveBeenCalledWith(
      "web-project",
      "man-utd",
      expect.objectContaining({ name: "crest.png" }),
    );
    expect(commit).toHaveBeenCalledWith("assets/images/man-utd.png");
    expect(onError).not.toHaveBeenCalled();
  });

  it("reports upload failures", async () => {
    mockedUpload.mockRejectedValue(new Error("be.error.invalidPath"));
    const { hook, commit, onError } = setup();
    await act(async () => hook.result.current.pick());
    expect(onError).toHaveBeenCalledTimes(1);
    expect(commit).not.toHaveBeenCalled();
  });

  it("does nothing when file selection is cancelled", async () => {
    mockedChoose.mockResolvedValue(null);
    const { hook, commit, onError } = setup();
    await act(async () => hook.result.current.pick());
    expect(mockedUpload).not.toHaveBeenCalled();
    expect(commit).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it("reads the entity id lazily and supports clearing", async () => {
    const entityId = vi.fn(() => "late-id");
    const { hook, commit } = setup({ entityId });
    expect(entityId).not.toHaveBeenCalled();
    await act(async () => hook.result.current.pick());
    expect(mockedUpload).toHaveBeenCalledWith("web-project", "late-id", expect.any(File));
    act(() => hook.result.current.clear());
    expect(commit).toHaveBeenLastCalledWith(null);
  });

  it("exposes the managed HTTP asset URL", () => {
    const { hook } = setup({ relPath: "assets/images/man-utd.png" });
    expect(hook.result.current.dataUrl).toMatch(
      /^\/api\/v1\/editor\/projects\/web-project\/assets\/assets\/images\/man-utd\.png\?v=\d+$/,
    );
  });
});
