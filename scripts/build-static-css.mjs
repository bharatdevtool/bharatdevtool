// Builds public/assets/css/tailwind.css for the static HTML pages.
//
// The static pages used to load the Tailwind Play CDN (cdn.tailwindcss.com): ~400 KB
// of JavaScript that compiled CSS in every visitor's browser on every page view
// and delayed the first paint. This builds the same CSS once, at build time, with
// the same Tailwind version the CDN ran (3.4.17, installed as "tailwindcss3" so the
// Next.js side keeps Tailwind 4) and the same config the pages had inline.
//
// Runs before `next dev` and `next build` (package.json). Pass --watch to rebuild
// while editing static pages. The output is generated, so it is not committed.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const cli = join(require.resolve('tailwindcss3/package.json'), '..', 'lib', 'cli.js');
const root = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'bdt-tw-'));

const config = {
  // Classes can appear in the pages and in the scripts that build their HTML.
  // Big vendored runtimes (bg/, ocr/, avif/) and test pages are not scanned.
  content: [
    `${root}/public/*.html`,
    `${root}/public/jsondiff/**/*.html`,
    `${root}/public/components/**/*.js`,
    `${root}/public/assets/js/**/*.js`,
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Same values the pages set inline in tailwind.config (Tailwind's blue scale)
        primary: { 50: '#eff6ff', 100: '#dbeafe', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' },
      },
    },
  },
};

const configFile = join(dir, 'tailwind.config.cjs');
const inputFile = join(dir, 'input.css');
writeFileSync(configFile, `module.exports = ${JSON.stringify(config, null, 2)};\n`);
writeFileSync(inputFile, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');

const watch = process.argv.includes('--watch');
const args = [cli, '-c', configFile, '-i', inputFile, '-o', join(root, 'public/assets/css/tailwind.css'), ...(watch ? ['--watch'] : ['--minify'])];
const child = spawn(process.execPath, args, { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 1));
