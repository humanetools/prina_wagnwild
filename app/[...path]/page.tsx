import { notFound } from "next/navigation";
import {
  entries,
  entryAt,
  formatKrw,
  mediaUrl,
  richTextToParagraphs,
  titleOf
} from "../../lib/prina";

export const dynamic = "force-dynamic";

export default async function DynamicPathPage({
  params
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const cleanPath = `/${path.join("/")}`;

  if (cleanPath === "/products") {
    const [allProducts, categories] = await Promise.all([
      entries("product").catch(() => []),
      entries("category").catch(() => [])
    ]);

    return (
      <main className="ww-section">
        <div className="ww-section__head">
          <span className="ww-eyebrow">FULL CATALOG</span>
          <h1>ALL DOG OBJECTS</h1>
        </div>
        <div className="ww-grid ww-grid--2">
          {allProducts.map((prod) => {
            const slug =
              typeof prod.values.slug === "string" ? prod.values.slug : prod.id;
            const badge =
              typeof prod.values.badge === "string" ? prod.values.badge : "OBJECT";
            const summary =
              typeof prod.values.short_summary === "string"
                ? prod.values.short_summary
                : "";
            const catId =
              typeof prod.values.category === "string"
                ? prod.values.category
                : (prod.values.category as { id?: string } | null)?.id;
            const cat = categories.find((c) => c.id === catId);
            const imgSrc = mediaUrl(
              prod.values.image ?? prod.values.hero_image ?? prod.values.thumbnail,
              800
            );

            return (
              <a
                key={prod.id}
                href={`/products/${slug}`}
                className="ww-product"
              >
                {imgSrc ? (
                  <div className="ww-product__media">
                    <img src={imgSrc} alt={titleOf(prod)} />
                  </div>
                ) : null}
                <div className="ww-product__body">
                  <div className="ww-product__meta">
                    <span className="ww-badge">{badge}</span>
                    {cat ? <span className="ww-mono">{titleOf(cat)}</span> : null}
                  </div>
                  <h2 className="ww-product__title">{titleOf(prod)}</h2>
                  {summary ? <p className="ww-product__summary">{summary}</p> : null}
                  <div className="ww-product__price">
                    {formatKrw(prod.values.price_krw)}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </main>
    );
  }

  const resolved = await entryAt(cleanPath);

  if (resolved?.type === "product") {
    const paragraphs = richTextToParagraphs(resolved.values.body);
    const imgSrc = mediaUrl(
      resolved.values.image ??
        resolved.values.hero_image ??
        resolved.values.thumbnail,
      1200
    );

    return (
      <main className="ww-detail">
        <div className="ww-detail__media">
          {imgSrc ? (
            <img src={imgSrc} alt={titleOf(resolved)} />
          ) : (
            <div className="ww-detail__placeholder">{titleOf(resolved)}</div>
          )}
        </div>
        <div className="ww-detail__info">
          <div className="ww-product__meta">
            {typeof resolved.values.badge === "string" ? (
              <span className="ww-badge">{resolved.values.badge}</span>
            ) : null}
            {typeof resolved.values.sku === "string" ? (
              <span className="ww-mono">{resolved.values.sku}</span>
            ) : null}
          </div>
          <h1 className="ww-detail__title">{titleOf(resolved)}</h1>
          <div className="ww-detail__price">
            {formatKrw(resolved.values.price_krw)}
          </div>
          {typeof resolved.values.short_summary === "string" ? (
            <p className="ww-detail__lead">{resolved.values.short_summary}</p>
          ) : null}
          {paragraphs.map((p, i) => (
            <p key={i} className="ww-detail__body">
              {p}
            </p>
          ))}
          <dl className="ww-specs">
            {typeof resolved.values.materials === "string" ? (
              <>
                <dt>MATERIALS</dt>
                <dd>{resolved.values.materials}</dd>
              </>
            ) : null}
            {typeof resolved.values.dimensions === "string" ? (
              <>
                <dt>DIMENSIONS</dt>
                <dd>{resolved.values.dimensions}</dd>
              </>
            ) : null}
            {typeof resolved.values.care_guide === "string" ? (
              <>
                <dt>CARE GUIDE</dt>
                <dd>{resolved.values.care_guide}</dd>
              </>
            ) : null}
          </dl>
        </div>
      </main>
    );
  }

  if (resolved?.type === "category" || path[0] === "collections") {
    const slug = path[0] === "collections" ? path[1] : undefined;
    const [categories, allProducts] = await Promise.all([
      entries("category").catch(() => []),
      entries("product").catch(() => [])
    ]);

    const currentCat =
      resolved?.type === "category"
        ? resolved
        : categories.find((c) => c.values.slug === slug);

    if (!currentCat) notFound();

    const filtered = allProducts.filter((p) => {
      const catField = p.values.category;
      if (typeof catField === "string") return catField === currentCat.id;
      if (catField && typeof catField === "object") {
        const obj = catField as { id?: string; slug?: string };
        return obj.id === currentCat.id || obj.slug === currentCat.values.slug;
      }
      return false;
    });

    return (
      <main className="ww-section">
        <div className="ww-section__head">
          <span className="ww-eyebrow">COLLECTION</span>
          <h1>{titleOf(currentCat)}</h1>
          {typeof currentCat.values.description === "string" ? (
            <p className="ww-hero__subcopy">{currentCat.values.description}</p>
          ) : null}
        </div>
        <div className="ww-grid ww-grid--2">
          {filtered.map((prod) => {
            const pSlug =
              typeof prod.values.slug === "string" ? prod.values.slug : prod.id;
            const summary =
              typeof prod.values.short_summary === "string"
                ? prod.values.short_summary
                : "";
            const imgSrc = mediaUrl(
              prod.values.image ?? prod.values.hero_image ?? prod.values.thumbnail,
              800
            );

            return (
              <a
                key={prod.id}
                href={`/products/${pSlug}`}
                className="ww-product"
              >
                {imgSrc ? (
                  <div className="ww-product__media">
                    <img src={imgSrc} alt={titleOf(prod)} />
                  </div>
                ) : null}
                <div className="ww-product__body">
                  <h2 className="ww-product__title">{titleOf(prod)}</h2>
                  {summary ? <p className="ww-product__summary">{summary}</p> : null}
                  <div className="ww-product__price">
                    {formatKrw(prod.values.price_krw)}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </main>
    );
  }

  if (resolved) {
    const paragraphs = richTextToParagraphs(resolved.values.body);
    return (
      <main className="ww-section">
        <h1>{titleOf(resolved)}</h1>
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </main>
    );
  }

  notFound();
}
