import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import { nitro } from 'nitro/vite'

export default defineConfig({
  server: { port: 3000 },
  plugins: [
    tsconfigPaths({ projects: ['./tsconfig.json'] }),
    tailwindcss(),
    tanstackStart(),
    // En Vercel (VERCEL=1 durante el build) genera la salida para Vercel; en local, un servidor Node
    nitro({
      preset: process.env.VERCEL ? 'vercel' : 'node-server',
      routeRules: {
        // Fotos y marca: no llevan hash en el nombre, se cachean una semana y se revalidan en segundo plano
        '/productos/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
        '/brand/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
      },
    }),
    viteReact(),
  ],
})
