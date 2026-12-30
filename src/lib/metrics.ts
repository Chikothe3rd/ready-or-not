import { metric } from "@vercel/functions";

export function recordAppMetric(
  name: string,
  value: number,
  attributes?: Record<string, string>
) {
  try {
    metric(name, value, attributes);
  } catch {
    // No-op outside Vercel runtime
  }
}
