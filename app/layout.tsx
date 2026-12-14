import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Prina site" };

// The one script every page loads from the project. It is empty until something is installed on the site
// in Prina (the chatbot) — then that appears here with no change to this repository and no rebuild.
const prinaUrl = (process.env.PRINA_URL ?? "").replace(/\/+$/, "");
const siteScript = prinaUrl
  ? `${prinaUrl}/delivery/site.js?ws=${encodeURIComponent(process.env.PRINA_WORKSPACE || "default")}`
  : null;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        {siteScript ? <script src={siteScript} async /> : null}
      </body>
    </html>
  );
}
