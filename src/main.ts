import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { loadUiAdapter, provideUiAdapter, resolveUiLibraryName } from './adapters'
import { router } from './router'
import { pinia } from './stores'

async function bootstrap() {
  const uiName = resolveUiLibraryName(import.meta.env.VITE_UI_LIBRARY)
  const adapter = await loadUiAdapter(uiName)

  const app = createApp(App)
  provideUiAdapter(app, adapter)
  adapter.install(app)
  app.use(pinia)
  app.use(router)
  app.mount('#app')
}

void bootstrap()
