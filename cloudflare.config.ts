import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => {
  const production = mode === 'production';

  return {
    worker: {
      name: production ? 'gapul-net' : 'gapul-net-preview',
      compatibilityDate: '2026-12-08',
      entrypoint: './worker/index.js',
      workersDev: !production,
      domains: production ? ['gapul.net'] : [],
      env: { ASSETS: bindings.assets() },
      assets: {
        notFoundHandling: '404-page',
        runWorkerFirst: [
          '/', '/api/contact', '/api/contact/',
          '/.well-known/webfinger', '/.well-known/host-meta', '/.well-known/nodeinfo',
        ],
      },
    },
  };
});
