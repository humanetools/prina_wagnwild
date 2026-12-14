const base = (process.env.PRINA_URL ?? "").replace(/\/+$/, "");
const ws = encodeURIComponent(process.env.PRINA_WORKSPACE || "default");

export interface Entry {
  id: string;
  locale: string;
  type: string;
  values: Record<string, unknown>;
  url?: string | null;
}

async function read<T>(path: string, tags: string[]): Promise<T | null> {
  if (!base) return null;
  const res = await fetch(
    `${base}${path}${path.includes("?") ? "&" : "?"}ws=${ws}`,
    { next: { tags: ["prina", ...tags], revalidate: 300 } }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Prina answered ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export async function entries(type: string): Promise<Entry[]> {
  const r = await read<{ items: Array<Omit<Entry, "type">> }>(
    `/delivery/${encodeURIComponent(type)}?populate=1&pageSize=100`,
    [`prina:${type}`]
  );
  return (r?.items ?? []).map((e) => ({ ...e, type }));
}

export async function entryById(type: string, id: string): Promise<Entry | null> {
  const e = await read<Omit<Entry, "type">>(
    `/delivery/${encodeURIComponent(type)}/${encodeURIComponent(id)}?populate=1`,
    [`prina:${type}`]
  );
  return e ? { ...e, type } : null;
}

export async function entryAt(path: string): Promise<Entry | null> {
  const hit = await read<{ type: string; id: string }>(
    `/delivery/resolve?path=${encodeURIComponent(path)}`,
    ["prina:paths"]
  );
  if (!hit) return null;
  return entryById(hit.type, hit.id);
}

export function mediaUrl(media: unknown, width?: number): string | null {
  const id =
    typeof media === "string"
      ? media
      : (media as { id?: string; assetId?: string } | null)?.id ??
        (media as { assetId?: string } | null)?.assetId;
  if (!id || !base) return null;
  return `${base}/delivery/assets/${encodeURIComponent(id)}?ws=${ws}${width ? `&w=${width}` : ""}`;
}

export function titleOf(entry: Entry): string {
  for (const key of ["title", "name", "headline", "brand_name", "label"]) {
    const v = entry.values[key];
    if (typeof v === "string" && v) return v;
  }
  const first = Object.values(entry.values).find(
    (v) => typeof v === "string" && v
  );
  return typeof first === "string" ? first : entry.id;
}

export function richTextToParagraphs(body: unknown): string[] {
  if (!body || typeof body !== "object") return [];
  const doc = body as {
    content?: Array<{
      content?: Array<{ text?: string }>;
    }>;
  };
  if (!Array.isArray(doc.content)) return [];
  return doc.content
    .map((block) =>
      Array.isArray(block.content)
        ? block.content.map((node) => node.text ?? "").join("")
        : ""
    )
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatKrw(price: unknown): string {
  const num = typeof price === "number" ? price : Number(price);
  if (!Number.isFinite(num)) return "";
  return `₩${num.toLocaleString("ko-KR")}`;
}
