// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// Photos referenced as /__l5e/... are served by Lovable's hosting and are not in the repo.
// For local development, set LOVABLE_ASSET_ORIGIN in .env.local to your Lovable site address.
const assetOrigin = loadEnv("development", process.cwd(), "LOVABLE_")["LOVABLE_ASSET_ORIGIN"];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(assetOrigin && {
    vite: { server: { proxy: { "/__l5e": { target: assetOrigin, changeOrigin: true } } } },
  }),
});
