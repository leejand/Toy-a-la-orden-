import { test as base, expect, type Locator, type Page, type Route } from '@playwright/test'

export const CART_KEY = 'toy-a-la-orden:cart:v1'
export const CUSTOMER_KEY = 'toy-a-la-orden:customer:v1'

export type CartLine = { id: string; qty: number; variant?: string }

/** Formato de precio idéntico al de la app (es-CO, COP, sin decimales). */
export const cop = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

/** Normaliza espacios (Intl usa espacio duro U+00A0 tras "$"). */
export const norm = (s: string | null | undefined) => (s ?? '').replace(/[\s  ]+/g, ' ').trim()

/** Convierte "$ 139.800" → 139800 */
export const parsePrice = (s: string) => Number(s.replace(/[^\d]/g, ''))

/** Espera a que el texto del locator sea exactamente el precio formateado (ignorando el tipo de espacio). */
export async function expectPrice(locator: Locator, value: number) {
  await expect.poll(async () => norm(await locator.textContent())).toBe(norm(cop(value)))
}

type Fixtures = {
  /** Errores de consola y de página recogidos durante el test. */
  consoleErrors: string[]
  /** URLs de WhatsApp que la app intentó abrir (window.open / popups). */
  whatsappUrls: string[]
}

export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
    })
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
    await use(errors)
  },
  whatsappUrls: [
    async ({ context }, use) => {
      const urls: string[] = []
      const fulfill = async (route: Route) => {
        urls.push(route.request().url())
        await route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>WhatsApp mock</title><p>mock</p>' })
      }
      // Nunca salimos a la red real de WhatsApp.
      await context.route('https://wa.me/**', fulfill)
      await context.route('https://api.whatsapp.com/**', fulfill)
      await use(urls)
    },
    { auto: true },
  ],
})

export { expect }

/**
 * Siembra el carrito en localStorage ANTES de que cargue la app.
 * Solo se aplica una vez por pestaña (marca en sessionStorage) para que
 * los tests de persistencia puedan recargar sin re-sembrar.
 */
export async function seedCart(page: Page, lines: CartLine[]) {
  await page.addInitScript(
    ({ key, value }) => {
      try {
        if (window.sessionStorage.getItem('__e2e_seeded')) return
        window.localStorage.setItem(key, value)
        window.sessionStorage.setItem('__e2e_seeded', '1')
      } catch {
        /* ignore */
      }
    },
    { key: CART_KEY, value: JSON.stringify(lines) },
  )
}

/**
 * Espera a que React hidrate y termine la intro (con reduced motion es inmediato).
 * La app marca `window.__toyIntroDone = true` en el efecto del PageTransitionProvider.
 */
export async function waitForApp(page: Page) {
  await page.waitForFunction(() => (window as unknown as { __toyIntroDone?: boolean }).__toyIntroDone === true, null, {
    timeout: 15_000,
  })
}

export async function gotoApp(page: Page, url: string) {
  await page.goto(url)
  await waitForApp(page)
}

/** Espera a que el scroll (nativo o de Lenis) deje de moverse. */
export async function waitForScrollSettled(page: Page) {
  let last = Number.NaN
  await expect
    .poll(
      async () => {
        const y = await page.evaluate(() => window.scrollY)
        const stable = Math.abs(y - last) < 1
        last = y
        return stable
      },
      { timeout: 10_000, intervals: [200] },
    )
    .toBe(true)
}

/** Sube un poco con la rueda (como un usuario) para que el header oculto reaparezca. */
export async function revealHeader(page: Page) {
  await waitForScrollSettled(page)
  await page.mouse.move(400, 400)
  await page.mouse.wheel(0, -150)
  await expect(page.getByTestId('open-cart')).toBeInViewport()
}

export async function readCartStorage(page: Page): Promise<CartLine[]> {
  return page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? '[]'), CART_KEY)
}

/** Abre el cajón del pedido desde el header (sube al inicio para que el header no esté oculto). */
export async function openCartDrawer(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByTestId('open-cart').click()
  const sheet = page.getByTestId('cart-sheet')
  await expect(sheet).toBeVisible()
  return sheet
}

/** Errores de consola que no dependen de la app (recursos de terceros, favicon, etc.). */
export function relevantErrors(errors: string[]) {
  return errors.filter((e) => !/favicon|wa\.me|whatsapp/i.test(e))
}
