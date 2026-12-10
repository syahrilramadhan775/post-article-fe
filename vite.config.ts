import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const Environment = loadEnv(mode, process.cwd(), '');

  const ApiProxyTarget =
    Environment.API_PROXY_TARGET || 'http://localhost:8080';

  const FrontendPort = Number(Environment.FRONTEND_PORT || 1503);

  return {
    plugins: [react()],

    server: {
      host: '0.0.0.0',
      port: Number(Environment.FRONTEND_PORT || 3000),
      strictPort: true,

      proxy: {
        '/api': {
          target: ApiProxyTarget,
          changeOrigin: true,
        },

        '/health': {
          target: ApiProxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});