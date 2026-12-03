import type { Page } from '@playwright/test'
import { test, expect, revealHeader } from './fixtures'

/**
 * Smoke con animaciones ACTIVAS (GSAP + Lenis + cortina de intro).
 * El resto de la suite corre con reduced motion para ser determinista.
 */
test.use({ reducedMotion: 'no-preference' })

/** true cuando la cortina está fuera de la pantalla (o invisible). */
const curtainOffscreen = (page: Page) =>
  page.getByTestId('page-curtain').evaluate((el) => {
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return r.top >= window.innerHeight - 1 || r.bottom <= 1 || cs.visibility === 'hidden' || Number(cs.opacity) === 0
  })

test.describe('Con animaciones', () => {
  test('la cortina de intro termina fuera de pantalla en menos de 5 s', async ({ page }) => {
    await page.goto('/')
    const curtain = page.getByTestId('page-curtain')
    await expect(curtain).toBeAttached()
    // Al cargar, la cortina cubre la pantalla
    const coversAtStart = await curtain.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.top <= 1 && r.bottom >= window.innerHeight - 1
    })
    expect(coversAtStart).toBe(true)

    await expect.poll(() => curtainOffscreen(page), { timeout: 5_000, intervals: [100] }).toBe(true)
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __toyIntroDone?: boolean }).__toyIntroDone === true), { timeout: 5_000 })
      .toBe(true)
    // La cortina no bloquea clics
    await expect(curtain).toHaveCSS('pointer-events', 'none')
  })

  // La cortina solo sale en la primera carga: al cambiar de vista la navegación es instantánea.
  test('"Catálogo" navega sin cortina y aterriza en /catalogo con scroll arriba', async ({ page, isMobile }) => {
    await page.goto('/')
    await expect.poll(() => curtainOffscreen(page), { timeout: 6_000 }).toBe(true)

    // Baja y sube un poco (Lenis) para que el header quede visible con scroll > 0
    await page.mouse.move(200, 400)
    await page.mouse.wheel(0, 1400)
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5_000 }).toBeGreaterThan(400)
    await revealHeader(page)
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100)

    // Registra (en cada frame) si la cortina llega a cubrir la pantalla durante la navegación
    await page.evaluate(() => {
      const w = window as unknown as { __curtainCovered?: boolean }
      w.__curtainCovered = false
      const check = () => {
        const el = document.querySelector('[data-testid="page-curtain"]')
        if (el) {
          const r = el.getBoundingClientRect()
          if (Math.abs(r.top) < 2 && r.bottom > window.innerHeight / 2 && getComputedStyle(el).visibility !== 'hidden') w.__curtainCovered = true
        }
        if (!location.pathname.startsWith('/catalogo')) requestAnimationFrame(check)
      }
      requestAnimationFrame(check)
    })

    if (isMobile) {
      await page.getByRole('button', { name: 'Abrir menú' }).click()
      await page.locator('#mobile-menu').getByRole('link', { name: 'Catálogo' }).click()
    } else {
      await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Catálogo' }).click()
    }

    await expect(page).toHaveURL(/\/catalogo$/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5)
    await expect(page.getByTestId('results-count')).toHaveText('57 juguetes')
    expect(await page.evaluate(() => (window as unknown as { __curtainCovered?: boolean }).__curtainCovered)).toBe(false)
  })

  test('agregar desde el inicio con scroll-reveal activo', async ({ page }) => {
    await page.goto('/')
    await expect.poll(() => curtainOffscreen(page), { timeout: 6_000 }).toBe(true)
    const item = page.getByTestId('showcase-item').first()
    await item.scrollIntoViewIfNeeded()
    // Espera a que el reveal (opacity) termine
    await expect.poll(() => item.evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 5_000 }).toBe(1)
    await item.getByRole('button', { name: /^Agregar .+ al pedido$/ }).click()
    await expect(page.getByTestId('cart-count')).toHaveText('1')
  })
})
