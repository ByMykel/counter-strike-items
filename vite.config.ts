import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"

// https://vitejs.dev/config/
export default defineConfig({
    base: "/counter-strike-items/",
    plugins: [
        vue(),
    ],
    build: {
        target: "es2020",
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes("node_modules/vue/") || id.includes("node_modules/vue-router/") || id.includes("node_modules/pinia/")) {
                        return "vue-vendor";
                    }
                    if (id.includes("node_modules/@headlessui/vue/") || id.includes("node_modules/@heroicons/vue/")) {
                        return "ui-vendor";
                    }
                    if (id.includes("node_modules/fuse.js/")) {
                        return "search";
                    }
                    if (id.includes("node_modules/axios/") || id.includes("node_modules/lodash.uniqby/")) {
                        return "utils-vendor";
                    }
                    if (id.includes("node_modules/@vueuse/")) {
                        return "vueuse";
                    }
                }
            }
        }
    }
})
