import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { ViteMinifyPlugin } from "vite-plugin-minify";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: process.env.NODE_ENV === "production" ? "/DesktopNikoSoundboard/editor/" : "/",
  plugins: [vue(), ViteMinifyPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
