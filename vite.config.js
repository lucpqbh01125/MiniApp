import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

function createBuildId() {
  const customId = process.env.VITE_BUILD_ID?.trim()
  if (customId) return customId
  const stamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)
  const suffix = Math.random().toString(36).slice(2, 6)
  return `${stamp}-${suffix}`
}

function appBuildVersionPlugin(buildId) {
  return {
    name: 'app-build-version',
    transformIndexHtml(html) {
      return html.replaceAll('__APP_BUILD_ID__', buildId)
    },
    configureServer(server) {
      server.middlewares.use('/version.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify({ buildId, builtAt: new Date().toISOString() }))
      })
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ buildId, builtAt: new Date().toISOString() }, null, 2),
      })
    },
  }
}

export default defineConfig(({ command }) => {
  const buildId = command === 'build' ? createBuildId() : 'dev'

  return {
    plugins: [vue(), appBuildVersionPlugin(buildId)],
    base: './',
    define: {
      __APP_BUILD_ID__: JSON.stringify(buildId),
      ...(command === 'build' && process.env.ALLOW_CLIENT_GEMINI_KEY !== 'true'
        ? { 'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify('') }
        : {}),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/vue') || id.includes('node_modules/@vue') || id.includes('node_modules/vue-router')) {
              return 'vendor-vue'
            }
          },
        },
      },
    },
    server: {
      host: true,
      port: 5173,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  }
})
