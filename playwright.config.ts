import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const BASE_URL = `http://localhost:${PORT}`
const isCI = !!process.env.CI

/**
 * E2E de Toy a la Orden.
 * - Se compila y sirve la build de producción en el puerto 4173 (el 3000 queda libre para `bun run dev`).
 * - Ejecutar SIEMPRE con Node: `npx playwright test` (Bun se cuelga lanzando Chromium en Windows).
 * - Por defecto los tests corren con `reducedMotion: 'reduce'` (la app omite GSAP/Lenis y la cortina de intro).
 *   El archivo `motion.spec.ts` reactiva las animaciones con `test.use({ reducedMotion: 'no-preference' })`.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : 4,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'bun run build && node .output/server/index.mjs',
    url: BASE_URL,
    env: { PORT: String(PORT), NITRO_PORT: String(PORT) },
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
