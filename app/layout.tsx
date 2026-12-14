import type { Metadata } from "next";
import { entries, titleOf } from "../lib/prina";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "WAG & WILD — Structural Dog Objects",
  description:
    "Feeding bowls, walk & field gear, and rest & living pieces for modern companions."
};

const prinaUrl = (process.env.PRINA_URL ?? "").replace(/\/+$/, "");
const wsEncoded = encodeURIComponent(process.env.PRINA_WORKSPACE || "default");
const siteScript = prinaUrl
  ? `${prinaUrl}/delivery/site.js?ws=${wsEncoded}`
  : null;

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const [gnbEntries, footerEntries, categoryEntries] = await Promise.all([
    entries("global_gnb").catch(() => []),
    entries("global_footer").catch(() => []),
    entries("category").catch(() => [])
  ]);

  const gnb = gnbEntries[0];
  const footer = footerEntries[0];
  const brandName = gnb ? titleOf(gnb) : "WAG & WILD";
  const statement =
    typeof footer?.values?.statement === "string"
      ? footer.values.statement
      : "WILD ROOTS. MODERN COMPANIONS. — STRUCTURAL DOG OBJECTS FOR EVERYDAY LIFE.";
  const locationNote =
    typeof footer?.values?.location_note === "string"
      ? footer.values.location_note
      : "YANGPYEONG · SEOUL STUDIO";
  const copyright =
    typeof footer?.values?.copyright === "string"
      ? footer.values.copyright
      : "© 2026 WAG & WILD. ALL RIGHTS RESERVED.";

  return (
    <html lang="ko">
      <body>
        <div className="ww-shell">
          <header className="ww-header">
            <a href="/" className="ww-brand">
              {brandName}
            </a>
            <nav className="ww-nav" aria-label="Main navigation">
              <a href="/products">ALL GEAR</a>
              {categoryEntries.map((cat) => {
                const slug =
                  typeof cat.values.slug === "string" ? cat.values.slug : cat.id;
                const name = titleOf(cat);
                return (
                  <a key={cat.id} href={`/collections/${slug}`}>
                    {name}
                  </a>
                );
              })}
            </nav>
          </header>

          {children}

          <footer className="ww-footer">
            <div className="ww-footer__top">
              <div>
                <div className="ww-brand">{brandName}</div>
                <p className="ww-footer__statement">{statement}</p>
              </div>
              <div className="ww-footer__meta">{locationNote}</div>
            </div>
            <div className="ww-footer__bottom">
              <span>{copyright}</span>
            </div>
          </footer>
        </div>
        {siteScript ? <script src={siteScript} async /> : null}
      </body>
    </html>
  );
}
