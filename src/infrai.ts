const BASE = "https://api.infrai.cc";

type Envelope<T> = {
  ok: boolean;
  data?: T;
  error?: { code?: string; hint?: string };
  metadata?: Record<string, unknown>;
};

function apiKey(): string {
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("INFRAI_API_KEY is required");
  return key;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function post<T>(path: string, body: Record<string, unknown>, requestId: string): Promise<T> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey()}`,
        "Content-Type": "application/json",
        "Idempotency-Key": requestId,
      },
      body: JSON.stringify(body),
    });
    const reply = (await response.json()) as Envelope<T>;
    if (response.status !== 429) {
      if (!reply.ok) throw new Error(reply.error?.hint ?? reply.error?.code ?? "Infrai request failed");
      if (reply.data === undefined) throw new Error("Infrai response did not include data");
      return reply.data;
    }
    const retryAfter = Number(response.headers.get("Retry-After"));
    const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : 250 * 2 ** attempt;
    await delay(waitMs);
  }
  throw new Error("Email service did not accept the request after retries");
}

export const infrai = {
  email: {
    send: (body: { to: string; subject: string; html?: string }, requestId: string) =>
      post<{ message_id: string }>("/v1/email/send", body, requestId),
  },
};
