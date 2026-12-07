import './plugins/bootstrapBuildVersion'
import { createApp } from 'vue'
import App from './App.vue'
import { ensureInitialLocale, needsInitialLocaleLoad } from './composables/useI18n'
import { installBuildVersionWatcher } from './plugins/buildVersionGuard'
import { installStaleChunkReload } from './plugins/staleChunkReload'
import router from './router'
import './styles/main.css'

installStaleChunkReload(router)
installBuildVersionWatcher()

function mountApp() {
  createApp(App).use(router).mount('#app')
  if (typeof window !== 'undefined') {
    window.__VNM_APP_MOUNTED__ = true
  }
}

if (needsInitialLocaleLoad()) {
  ensureInitialLocale()
    .catch(() => {})
    .finally(mountApp)
} else {
  mountApp()
}
