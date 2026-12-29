import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // O Three.js sozinho passa dos 500 kB padrão (~170 kB com gzip).
    chunkSizeWarningLimit: 800,
  },
})
