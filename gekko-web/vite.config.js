import process from 'node:process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function normalizeBase(raw) {
  if (!raw || raw === '/') return '/';
  const trimmed = raw.replace(/^\/+|\/+$/g, '');
  return `/${trimmed}/`;
}

export default defineConfig(({ isSsrBuild }) => {
  const base = normalizeBase(process.env.VITE_BASE_PATH || '/gekko-web/');
  const apiProxyTarget =
    process.env.VITE_API_PROXY_TARGET || 'http://localhost:3001';

  return {
    plugins: [react()],
    base,
    server: {
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      manifest: !isSsrBuild,
      ...(isSsrBuild
        ? {}
        : {
            rolldownOptions: {
              output: {
                codeSplitting: {
                  groups: [
                    {
                      name: 'react-vendor',
                      test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
                    },
                  ],
                },
              },
            },
          }),
    },
  };
});
