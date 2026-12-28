import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { assetsDir: '', target: 'es2022', modulePreload: false },
})
