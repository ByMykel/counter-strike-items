import { createApp } from "vue"
import { createPinia } from "pinia"
import "@fontsource-variable/instrument-sans"
import "./style.css"
import App from "./App.vue"
import router from "./router"
import { checkManifest } from "./utils/manifestGuard"

async function bootstrap() {
    await checkManifest()

    const pinia = createPinia()
    const app = createApp(App)

    app.use(router)
    app.use(pinia)
    app.mount("#app")
}

bootstrap()

// Long-open tabs: when the tab is shown again, re-check (at most every
// 10 min) whether the API published new data. If so the caches are cleared
// and the next page visited loads the fresh files.
const RECHECK_MS = 10 * 60 * 1000
let lastCheck = Date.now()
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return
    if (Date.now() - lastCheck < RECHECK_MS) return
    lastCheck = Date.now()
    checkManifest()
})
