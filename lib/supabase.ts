const baseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function analyticsConfigured() {
  return Boolean(baseUrl && serviceKey);
}

export async function supabaseRequest<T = unknown>(
  path: string,
  init: RequestInit = {},
  prefer?: string,
): Promise<T | null> {
  if (!baseUrl || !serviceKey) return null;
  const response = await fetch(`${baseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Supabase request failed (${response.status})`);
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) as T : null;
}

export async function supabaseStorageRequest<T = unknown>(path: string, init: RequestInit = {}): Promise<T | null> {
  if (!baseUrl || !serviceKey) return null;
  const response = await fetch(`${baseUrl}/storage/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Supabase storage request failed (${response.status})`);
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return await response.json() as T;
  return await response.arrayBuffer() as T;
}

export async function supabaseStorageStream(path: string): Promise<ReadableStream<Uint8Array> | null> {
  if (!baseUrl || !serviceKey) return null;
  const response = await fetch(`${baseUrl}/storage/v1/${path}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Supabase storage request failed (${response.status})`);
  return response.body;
}

export async function supabaseCount(path: string): Promise<number> {
  if (!baseUrl || !serviceKey) return 0;
  const response = await fetch(`${baseUrl}/rest/v1/${path}`, {
    method: "HEAD",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      Prefer: "count=exact",
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Supabase count failed (${response.status})`);
  const count = response.headers.get("content-range")?.split("/")[1];
  return count && count !== "*" ? Number(count) : 0;
}

export async function bestEffort(task: () => Promise<unknown>) {
  try { await task(); } catch (error) {
    console.error("Analytics persistence failed", error instanceof Error ? error.message : error);
  }
}
