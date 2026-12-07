import { createApp } from 'vue'
import App from './App.vue'
import { installStaleChunkReload } from './plugins/staleChunkReload'
import router from './router'
import './styles/main.css'

installStaleChunkReload(router)
createApp(App).use(router).mount('#app')
