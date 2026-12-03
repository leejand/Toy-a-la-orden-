import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import { nitro } from 'nitro/vite'

// Imágenes de public/ sin hash en el nombre: caché de 1 día en el navegador y la CDN sirve la copia vieja
// mientras revalida (los assets con hash de /assets ya salen con max-age de 1 año e immutable)
const imageCache = { headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' } }

export default defineConfig({
  server: { port: 3000 },
  plugins: [
    tsconfigPaths({ projects: ['./tsconfig.json'] }),
    tailwindcss(),
    tanstackStart(),
    nitro({
      // En Vercel (VERCEL=1 durante el build) se genera la salida para Vercel; en local, servidor Node
      preset: process.env.VERCEL ? 'vercel' : 'node-server',
      routeRules: { '/brand/**': imageCache, '/productos/**': imageCache },
    }),
    viteReact(),
  ],
})
