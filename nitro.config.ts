import { defineNitroConfig } from "nitro/config";

export default defineNitroConfig({
  // Nitro emits these into both Vercel's Build Output API routes and the
  // generated Cloudflare _headers file. Keep them out of public/_headers
  // to avoid duplicate or conflicting Cache-Control directives.
  routeRules: {
    "/media/**": {
      headers: { "cache-control": "public, max-age=31536000, immutable" },
    },
    "/fonts/**": {
      // Font URLs are not content-hashed; permit later revalidation.
      headers: { "cache-control": "public, max-age=2592000" },
    },
  },
});
