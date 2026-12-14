import { notFound } from "next/navigation";
import { entryAt, titleOf } from "../../lib/prina";

export const dynamic = "force-dynamic";

/**
 * Every path that has no page of its own: ask the project which entry lives here.
 * To design a content type, switch on `entry.type` below — or give its paths their own route under app/.
 */
export default async function EntryPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const entry = await entryAt(`/${path.join("/")}`);
  if (!entry) notFound();
  const text = Object.entries(entry.values).filter(([, v]) => typeof v === "string" && v) as Array<[string, string]>;
  return (
    <main className="page">
      <p>
        <a href="/">← Home</a>
      </p>
      <h1>{titleOf(entry)}</h1>
      <dl>
        {text.map(([key, value]) => (
          <div key={key} className="field">
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
