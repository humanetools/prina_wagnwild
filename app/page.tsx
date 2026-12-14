import { entries, formatKrw, mediaUrl, titleOf } from "../lib/prina";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homeEntries, categories, products] = await Promise.all([
    entries("page_home").catch(() => []),
    entries("category").catch(() => []),
    entries("product").catch(() => [])
  ]);

  const home = homeEntries[0]?.values ?? {};
  const headline =
    typeof home.hero_headline === "string"
      ? home.hero_headline
      : "BUILT FOR WILD WALKS & MODERN LIVING";
  const subcopy =
    typeof home.hero_subcopy === "string"
      ? home.hero_subcopy
      : "스톤웨어 피딩 오브제부터 왁스 캔버스 필드 기어, 부클레 라운지 베드까지.";
  const ctaLabel =
    typeof home.hero_cta_label === "string"
      ? home.hero_cta_label
      : "EXPLORE FIELD GEAR";
  const ctaHref =
    typeof home.hero_cta_href === "string"
      ? home.hero_cta_href
      : "/collections/walk-and-field-gear";
  const fieldNoteTitle =
    typeof home.field_note_title === "string"
      ? home.field_note_title
      : "FIELD NOTE 01 · WILD & MODERN";
  const fieldNoteQuote =
    typeof home.field_note_quote === "string"
      ? home.field_note_quote
      : "목줄과 식기, 침대까지 — 거친 야생의 내구성과 정제된 비례가 만나야 진짜 좋은 도그 기어가 된다.";

  return (
    <main>
      <section className="ww-hero">
        <div className="ww-eyebrow">WAG &amp; WILD · STUDIO ARCHIVE</div>
        <h1 className="ww-hero__title">{headline}</h1>
        <p className="ww-hero__subcopy">{subcopy}</p>
        <div className="ww-hero__actions">
          <a href={ctaHref} className="ww-btn ww-btn--accent">
            {ctaLabel} →
          </a>
          <a href="/products" className="ww-btn ww-btn--ghost">
            VIEW ALL PRODUCTS ({products.length})
          </a>
        </div>
      </section>

      <section className="ww-section">
        <div className="ww-section__head">
          <span className="ww-eyebrow">COLLECTIONS</span>
          <h2>CURATED COLLECTIONS</h2>
        </div>
        <div className="ww-grid ww-grid--3">
          {categories.map((cat, idx) => {
            const slug =
              typeof cat.values.slug === "string" ? cat.values.slug : cat.id;
            const tagline =
              typeof cat.values.tagline === "string" ? cat.values.tagline : "";
            const description =
              typeof cat.values.description === "string"
                ? cat.values.description
                : "";
            const accent =
              typeof cat.values.accent_color === "string"
                ? cat.values.accent_color
                : "#111111";

            return (
              <a
                key={cat.id}
                href={`/collections/${slug}`}
                className="ww-card"
              >
                <div className="ww-card__top">
                  <span className="ww-mono">0{idx + 1}</span>
                  <span
                    className="ww-swatch"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="ww-card__title">{titleOf(cat)}</h3>
                {tagline ? <p className="ww-card__tagline">{tagline}</p> : null}
                {description ? (
                  <p className="ww-card__desc">{description}</p>
                ) : null}
              </a>
            );
          })}
        </div>
      </section>

      <section className="ww-section ww-section--surface">
        <div className="ww-section__head">
          <span className="ww-eyebrow">SELECTED OBJECTS</span>
          <h2>FEATURED GEAR</h2>
        </div>
        <div className="ww-grid ww-grid--2">
          {products.map((prod) => {
            const slug =
              typeof prod.values.slug === "string" ? prod.values.slug : prod.id;
            const badge =
              typeof prod.values.badge === "string" ? prod.values.badge : "OBJECT";
            const summary =
              typeof prod.values.short_summary === "string"
                ? prod.values.short_summary
                : "";
            const sku = typeof prod.values.sku === "string" ? prod.values.sku : "";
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
                    {sku ? <span className="ww-mono">{sku}</span> : null}
                  </div>
                  <h3 className="ww-product__title">{titleOf(prod)}</h3>
                  {summary ? <p className="ww-product__summary">{summary}</p> : null}
                  <div className="ww-product__price">
                    {formatKrw(prod.values.price_krw)}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="ww-note">
        <div className="ww-eyebrow">{fieldNoteTitle}</div>
        <blockquote className="ww-note__quote">{fieldNoteQuote}</blockquote>
      </section>
    </main>
  );
}
