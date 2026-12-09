import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import seo from './plugins/seo.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    // Relative base keeps the build portable (root domain, subpath, GitHub Pages, any CDN).
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      seo({ siteUrl: env.VITE_SITE_URL, pinterestVerify: env.VITE_PINTEREST_VERIFY }),
    ],
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          // Keep the vendor bundle separate so storefront code changes don't bust its cache.
          manualChunks: (id) =>
            id.includes('node_modules/react') || id.includes('node_modules/scheduler') ? 'react' : undefined,
        },
      },
    },
  }
})
