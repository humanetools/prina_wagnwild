import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// How the Next build is turned into an edge function. Prina Cloud decides the site's resources when it
// publishes the build — nothing needs configuring here.
export default defineCloudflareConfig();
