import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // `next build` and `next dev` both default to .next; NEXT_DIST_DIR lets a
  // build run beside a live dev server without clobbering its output.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: false,
  // Pin tracing to this folder (the parent tree has other lockfiles).
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
