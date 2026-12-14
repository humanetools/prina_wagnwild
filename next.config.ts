import type { NextConfig } from "next";

// Keep this file plain. The site runs on the edge (Cloudflare Workers, through OpenNext), where
// Cache Components / Partial Prerendering are not supported yet — do not turn `cacheComponents` on.
const nextConfig: NextConfig = {};

export default nextConfig;
