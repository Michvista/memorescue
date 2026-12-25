/** Raised when a service cannot answer. Never means "the thing does not exist". */
export class ServiceUnavailableError extends Error {
  constructor(readonly service: string, options?: ErrorOptions) {
    super(`${service} did not answer`, options);
    this.name = "ServiceUnavailableError";
  }
}

const TIMEOUT_MS = 8_000;

/**
 * GET JSON. Returns null on 404 and throws on every other failure, so callers
 * cannot mistake an outage for "not found".
 */
export async function getJson<T>(
  service: string,
  url: string,
  revalidateSeconds: number,
): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: revalidateSeconds },
    });
    if (response.status === 404) return null;
    if (response.ok) return (await response.json()) as T;
  } catch (cause) {
    throw new ServiceUnavailableError(service, { cause });
  }
  throw new ServiceUnavailableError(service, { cause: `HTTP ${response.status}` });
}
