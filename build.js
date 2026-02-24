/**
 * Build script for Mastra Studio static SPA deployment.
 *
 * 1. Resolves the pre-built Studio assets bundled inside the `mastra` CLI package
 * 2. Copies them to ./dist
 * 3. Replaces %%PLACEHOLDER%% values in index.html with environment variables
 *
 * Set environment variables here or in Vercel's project settings before deploying.
 */

import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Paths where the pre-built studio assets may live inside the mastra package.
// The CLI compiles to dist/commands/studio/ and bundles the built SPA there.
const STUDIO_ASSET_CANDIDATES = [
  'dist/studio',
  'dist/commands/studio/studio',
];

function getStudioAssetsPath() {
  const mastraPackageJson = require.resolve('mastra/package.json');
  const mastraDir = dirname(mastraPackageJson);

  for (const candidate of STUDIO_ASSET_CANDIDATES) {
    const candidate_path = join(mastraDir, candidate);
    if (existsSync(candidate_path)) {
      return candidate_path;
    }
  }

  // Provide a helpful diagnostic if nothing matched
  console.error('\nCould not find Mastra Studio assets. Checked:');
  for (const candidate of STUDIO_ASSET_CANDIDATES) {
    console.error(`  ${join(mastraDir, candidate)}`);
  }
  console.error('\nMake sure `mastra` is installed (npm install) and is up to date.');
  process.exit(1);
}

function build() {
  const studioPath = getStudioAssetsPath();
  const distPath = resolve(__dirname, 'dist');

  console.log('Building Mastra Studio for static deployment...');
  console.log(`Source: ${studioPath}`);
  console.log(`Output: ${distPath}`);

  // Clean output directory
  if (existsSync(distPath)) {
    rmSync(distPath, { recursive: true });
  }
  mkdirSync(distPath, { recursive: true });

  // Copy all studio assets
  cpSync(studioPath, distPath, { recursive: true });
  console.log('Copied studio assets.');

  // Replace %%PLACEHOLDER%% values in index.html with environment variables.
  // These become baked-in at build time — set them in Vercel's env var settings.
  const config = {
    MASTRA_SERVER_HOST:           process.env.MASTRA_SERVER_HOST           ?? 'localhost',
    MASTRA_SERVER_PORT:           process.env.MASTRA_SERVER_PORT           ?? '4111',
    MASTRA_SERVER_PROTOCOL:       process.env.MASTRA_SERVER_PROTOCOL       ?? 'http',
    MASTRA_API_PREFIX:            process.env.MASTRA_API_PREFIX            ?? '/api',
    MASTRA_STUDIO_BASE_PATH:      process.env.MASTRA_STUDIO_BASE_PATH      ?? '',
    MASTRA_TELEMETRY_DISABLED:    process.env.MASTRA_TELEMETRY_DISABLED    ?? 'true',
    MASTRA_HIDE_CLOUD_CTA:        process.env.MASTRA_HIDE_CLOUD_CTA        ?? 'false',
    MASTRA_CLOUD_API_ENDPOINT:    process.env.MASTRA_CLOUD_API_ENDPOINT    ?? '',
    MASTRA_EXPERIMENTAL_FEATURES: process.env.MASTRA_EXPERIMENTAL_FEATURES ?? 'false',
    MASTRA_REQUEST_CONTEXT_PRESETS: process.env.MASTRA_REQUEST_CONTEXT_PRESETS ?? '',
  };

  const indexPath = join(distPath, 'index.html');
  if (!existsSync(indexPath)) {
    console.error(`index.html not found at ${indexPath}`);
    process.exit(1);
  }

  let html = readFileSync(indexPath, 'utf-8');
  let replaced = 0;

  for (const [key, value] of Object.entries(config)) {
    const placeholder = `%%${key}%%`;
    const escaped = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const count = (html.match(new RegExp(escaped, 'g')) ?? []).length;
    replaced += count;
    html = html.replaceAll(placeholder, value);
  }

  writeFileSync(indexPath, html);
  console.log(`Replaced ${replaced} placeholder(s) in index.html.`);

  console.log('\nConfiguration baked in:');
  const serverBase = `${config.MASTRA_SERVER_PROTOCOL}://${config.MASTRA_SERVER_HOST}:${config.MASTRA_SERVER_PORT}`;
  console.log(`  Mastra server : ${serverBase}`);
  console.log(`  API prefix    : ${config.MASTRA_API_PREFIX}`);
  console.log(`  Base path     : ${config.MASTRA_STUDIO_BASE_PATH || '/'}`);
  console.log('\nDone. Deploy the ./dist folder to Vercel.');
}

build();
