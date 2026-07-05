import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// pnpm symlinks can make webpack bundle two copies of a CodeMirror package (one
// via @uiw/react-codemirror, one via a directly-imported package). Duplicate
// @codemirror/state or /view breaks the instanceof brand checks used to
// recognize extensions ("Unrecognized extension value in extension set").
// Duplicate @codemirror/search gives us a searchConfigFacet that is a different
// instance than the one uiw's basicSetup keymap reads, so our `search({ top })`
// config is silently ignored. Alias each bare specifier (exact match, hence the
// trailing $) to a single resolved entry so exactly one instance is bundled.
const cmPackages = ["@codemirror/state", "@codemirror/view", "@codemirror/search"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.alias = { ...config.resolve.alias };
    for (const pkg of cmPackages) {
      config.resolve.alias[`${pkg}$`] = require.resolve(pkg);
    }
    return config;
  },
};

export default nextConfig;
