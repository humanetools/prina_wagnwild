import config from "../prina.config.json";
import { entries, titleOf } from "../lib/prina";

// Rendered on the server for each request; the content reads are cached and refreshed when content is published.
export const dynamic = "force-dynamic";

export default async function Home() {
  const types = config.types as string[];
  const lists = await Promise.all(types.map(async (type) => ({ type, items: await entries(type) })));
  return (
    <main className="page">
      <h1>Prina site</h1>
      {lists.length === 0 ? (
        <p className="muted">
          No content yet. List the content types to show here in <code>prina.config.json</code>, and design their pages in <code>app/</code>.
        </p>
      ) : (
        lists.map(({ type, items }) => (
          <section key={type}>
            <h2>{type}</h2>
            <ul>
              {items.map((e) => {
                const path = e.url ? new URL(e.url).pathname : null;
                return <li key={e.id}>{path ? <a href={path}>{titleOf(e)}</a> : titleOf(e)}</li>;
              })}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}
