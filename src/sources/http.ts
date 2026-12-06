export type RequestHeaders = Readonly<Record<string, string>>;

export interface JsonResponse {
  status: number;
  body: unknown;
}

const REQUEST_TIMEOUT_MS = 15_000;

export async function getJson(url: string, headers: RequestHeaders): Promise<JsonResponse> {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  return { status: response.status, body: await response.json() };
}
