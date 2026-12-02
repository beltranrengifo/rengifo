import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { execSync } from 'node:child_process';
import process from 'node:process';

// `npm run dev:tailscale`: also print the URL to open from another machine on
// the tailnet, using this machine's Tailscale name (e.g. http://coolify:4321/).
const tailscaleUrl = {
  name: 'tailscale-url',
  hooks: {
    'astro:server:start': ({ address, logger }) => {
      if (!process.env.DEV_TAILSCALE) return;
      try {
        const status = JSON.parse(
          execSync('tailscale status --json', { encoding: 'utf8' }),
        );
        const name = status.Self.DNSName.split('.')[0];
        // After Astro prints its own Local/Network banner.
        setTimeout(
          () => logger.info(`Tailscale  http://${name}:${address.port}/`),
          0,
        );
      } catch {
        logger.warn(
          'Could not read the Tailscale name (is tailscale running?)',
        );
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // The apex 308-redirects here in production, so canonicals point at www.
  site: 'https://www.rengifo.es',
  // EN at "/", ES at "/es/". Static output → one language per prerendered page.
  integrations: [tailscaleUrl],
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [
      tailwindcss(),
      paraglideVitePlugin({
        project: './project.inlang',
        outdir: './src/paraglide',
      }),
    ],
    // transformers.js (the board's search) loads its own WASM at runtime;
    // pre-bundling it breaks the lazy import in dev.
    optimizeDeps: {
      exclude: ['@huggingface/transformers'],
    },
  },
});
