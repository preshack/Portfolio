// Shared configuration for the live visitor counter shown on the portrait placard.
// Keep the endpoint in sync with the connect-src allowlist in scripts/add-export-csp.mjs.
export const visitCounter = {
  endpoint: "https://abacus.jasoncameron.dev",
  namespace: "preshak-bhattarai-portfolio",
  key: "visits",
  eventName: "preshak:visits",
  storage: {
    total: "preshak-visit-total",
  },
} as const;

export function counterValue(payload: unknown) {
  if (typeof payload === "number") return payload;
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    return Number(record.value ?? record.count);
  }
  return Number.NaN;
}
