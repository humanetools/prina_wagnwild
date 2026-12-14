import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

/**
 * Prina Cloud calls this when an entry is published, changed, taken down or deleted, so the pages that read
 * that content type are rendered again. The request is signed with a secret only Prina Cloud and this site
 * have (PRINA_REVALIDATE_SECRET, set by Prina Cloud) — keep this route as it is.
 */
export async function POST(req: Request) {
  const secret = process.env.PRINA_REVALIDATE_SECRET;
  const body = await req.text(); // the signature is over the body exactly as received
  const sig = Object.fromEntries((req.headers.get("x-prina-signature") ?? "").split(",").map((p) => p.trim().split("=")));
  const t = Number(sig.t);
  if (!secret || !Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > 300) return new Response("bad signature", { status: 401 });
  const expected = createHmac("sha256", secret).update(`${t}.${body}`).digest();
  const given = Buffer.from(sig.v1 ?? "", "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("bad signature", { status: 401 });

  const { typeUid } = JSON.parse(body) as { typeUid?: string };
  // expire: 0 — a publish shows on the very next request (no stale copy is served while it refreshes)
  revalidateTag(typeUid ? `prina:${typeUid}` : "prina", { expire: 0 });
  revalidateTag("prina:paths", { expire: 0 });
  return Response.json({ revalidated: typeUid ?? "all" });
}
