import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Caminhos relativos: o jogo funciona na raiz de um domínio ou em uma subpasta
  // (GitHub Pages: usuario.github.io/repositorio/) sem mudar nada aqui.
  base: './',
  build: {
    // O Three.js sozinho passa dos 500 kB padrão (~170 kB com gzip).
    chunkSizeWarningLimit: 800,
  },
  plugins: [
    VitePWA({
      // O manifest fica em public/ e o registro em src/pwa/appUpdates.js.
      manifest: false,
      injectRegister: false,
      // A versão nova espera: quem decide quando ativar é o jogo, nunca o navegador.
      registerType: 'prompt',
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,svg,png,webmanifest}'],
        // Sobras do modelo do Vite, sem uso no jogo.
        globIgnores: ['favicon.svg', 'icons.svg'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
