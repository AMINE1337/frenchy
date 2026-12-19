/** @type {import('next').NextConfig} */
// On GitHub Pages the app is served from https://amine1337.github.io/frenchy/,
// so the CI build (GITHUB_PAGES=true) produces a static export under that
// sub-path. Local dev and normal builds are unaffected.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig = isGitHubPages
  ? {
      output: "export",
      basePath: "/frenchy",
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
