import { createApp } from 'vue'
import App from './App.vue'
import { ensureInitialLocale, needsInitialLocaleLoad } from './composables/useI18n'
import { installStaleChunkReload } from './plugins/staleChunkReload'
import router from './router'
import './styles/main.css'

installStaleChunkReload(router)

function mountApp() {
  createApp(App).use(router).mount('#app')
}

if (needsInitialLocaleLoad()) {
  ensureInitialLocale().catch(() => {}).finally(mountApp)
} else {
  mountApp()
}
