/**
 * Reading the project's content — on the server, at request time.
 *
 * Every read is tagged, so Prina Cloud can tell the running site which pages to refresh when an entry is
 * published (app/api/prina/revalidate). PRINA_URL and PRINA_WORKSPACE are set by Prina Cloud.
 */
const base = (process.env.PRINA_URL ?? "").replace(/\/+$/, "");
const ws = encodeURIComponent(process.env.PRINA_WORKSPACE || "default");

export interface Entry {
  id: string;
  locale: string;
  type: string;
  values: Record<string, unknown>;
  /** The entry's own address, when the content type has a URL pattern and the workspace a site address */
  url?: string | null;
}

async function read<T>(path: string, tags: string[]): Promise<T | null> {
  if (!base) return null;
  const res = await fetch(`${base}${path}${path.includes("?") ? "&" : "?"}ws=${ws}`, { next: { tags: ["prina", ...tags], revalidate: 300 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The project answered ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** Published entries of a content type */
export async function entries(type: string): Promise<Entry[]> {
  const r = await read<{ items: Array<Omit<Entry, "type">> }>(`/delivery/${encodeURIComponent(type)}?populate=1&pageSize=100`, [`prina:${type}`]);
  return (r?.items ?? []).map((e) => ({ ...e, type }));
}

/** The entry that lives at a site path (the content type's SEO URL pattern decides) — null when nothing does */
export async function entryAt(path: string): Promise<Entry | null> {
  const hit = await read<{ type: string; id: string }>(`/delivery/resolve?path=${encodeURIComponent(path)}`, ["prina:paths"]);
  if (!hit) return null;
  const e = await read<Omit<Entry, "type">>(`/delivery/${encodeURIComponent(hit.type)}/${hit.id}?populate=1`, [`prina:${hit.type}`]);
  return e ? { ...e, type: hit.type } : null;
}

/** A media value's address; `width` asks for a resized (and, where the browser takes it, WebP) copy */
export function mediaUrl(media: unknown, width?: number): string | null {
  const id = typeof media === "string" ? media : (media as { id?: string } | null)?.id;
  if (!id || !base) return null;
  return `${base}/delivery/assets/${id}?ws=${ws}${width ? `&w=${width}` : ""}`;
}

/** A readable label for an entry: its title-like value, whichever the type calls it */
export function titleOf(entry: Entry): string {
  for (const key of ["title", "name", "headline", "label"]) {
    const v = entry.values[key];
    if (typeof v === "string" && v) return v;
  }
  const first = Object.values(entry.values).find((v) => typeof v === "string" && v);
  return typeof first === "string" ? first : entry.id;
}
