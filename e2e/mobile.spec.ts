import { test, expect, gotoApp } from './fixtures'

test.describe('Móvil', () => {
  test.skip(({ isMobile }) => !isMobile, 'Solo en el proyecto móvil')

  test('el menú abre y cierra', async ({ page }) => {
    await gotoApp(page, '/')
    const menu = page.locator('#mobile-menu')
    const nav = page.getByRole('navigation', { name: 'Principal' })
    // Los enlaces de escritorio están ocultos
    await expect(nav.getByRole('link', { name: 'Catálogo' })).toBeHidden()
    await expect(menu).toBeHidden()

    const toggle = page.getByRole('button', { name: 'Abrir menú' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(menu).toBeVisible()
    const close = page.getByRole('button', { name: 'Cerrar menú' })
    await expect(close).toHaveAttribute('aria-expanded', 'true')
    await expect(menu.getByRole('link')).toHaveCount(4)

    await close.click()
    await expect(menu).toBeHidden()
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible()
  })

  test('los enlaces del menú navegan y cierran el menú', async ({ page }) => {
    await gotoApp(page, '/')
    const menu = page.locator('#mobile-menu')

    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await menu.getByRole('link', { name: 'Catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(menu).toBeHidden()
    await expect(page.getByTestId('results-count')).toHaveText('19 juguetes')

    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await menu.getByRole('link', { name: 'Cómo pedir' }).click()
    await expect(page).toHaveURL(/\/#como-pedir$/)
    await expect(menu).toBeHidden()
    await expect(page.locator('#como-pedir')).toBeInViewport()

    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await menu.getByRole('link', { name: 'La pandilla' }).click()
    await expect(page).toHaveURL(/\/#pandilla$/)
    await expect(page.locator('#pandilla')).toBeInViewport()
  })

  test('el botón flotante del pedido aparece tras agregar', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await expect(page.getByTestId('floating-cart')).toHaveCount(0)
    await page.getByTestId('add-to-cart').first().click()
    const floating = page.getByTestId('floating-cart')
    await expect(floating).toBeVisible()
    await expect(floating).toContainText('Mi pedido (1)')
    await expect(page.getByTestId('cart-count')).toHaveText('1')

    await floating.click()
    const sheet = page.getByTestId('cart-sheet')
    await expect(sheet).toBeVisible()
    await expect(sheet.getByTestId('cart-line')).toHaveCount(1)
    // El cajón ocupa todo el ancho en móvil
    const box = await sheet.boundingBox()
    const vw = page.viewportSize()?.width ?? 0
    expect(Math.round(box?.width ?? 0)).toBeGreaterThanOrEqual(vw - 1)
  })

  test('el catálogo y el carrito no desbordan en horizontal', async ({ page }) => {
    for (const url of ['/catalogo', '/catalogo/dino-rex-rugidor', '/carrito']) {
      await gotoApp(page, url)
      const { sw, cw } = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }))
      expect(sw, `${url} no debe tener scroll horizontal`).toBeLessThanOrEqual(cw)
    }
  })
})
