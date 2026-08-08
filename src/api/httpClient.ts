type HttpRequestOptions = Omit<RequestInit, "headers">;

type StructuredApiError = {
  error: {
    key: string;
    params: Record<string, string>;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    isRecord(value) && Object.values(value).every((item) => typeof item === "string")
  );
}

function isStructuredApiError(value: unknown): value is StructuredApiError {
  if (!isRecord(value) || !isRecord(value.error)) return false;
  return (
    typeof value.error.key === "string" &&
    isStringRecord(value.error.params)
  );
}

function legacyErrorMessage(error: StructuredApiError["error"]): string {
  const params = new URLSearchParams(error.params).toString();
  return params ? `${error.key}?${params}` : error.key;
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, { ...options, headers });
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    if (isStructuredApiError(payload)) {
      throw new Error(legacyErrorMessage(payload.error));
    }
    throw new Error(`HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
