/** Daily EUR rate from ExchangeRate-API's open endpoint, used when staff have not set one. */
let cached: { rate: number; at: number } | null = null;

export async function automaticEurRate(): Promise<number | null> {
  if (cached && Date.now() - cached.at < 12 * 3600_000) return cached.rate;
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/EUR", {
      signal: AbortSignal.timeout(3000),
    });
    const body = (await response.json()) as { result?: string; rates?: { TND?: number } };
    const rate = body.rates?.TND;
    // Refuse nonsense rather than show guests a wrong price.
    if (body.result === "success" && rate && rate > 2 && rate < 6) {
      cached = { rate, at: Date.now() };
      return rate;
    }
  } catch {
    // Fall through to the last good rate.
  }
  return cached?.rate ?? null;
}
