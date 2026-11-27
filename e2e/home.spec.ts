import { test, expect, gotoApp, openCartDrawer, readCartStorage, relevantErrors, expectPrice, CART_KEY } from './fixtures'

test.describe('Inicio', () => {
  test('renderiza las secciones clave sin errores de consola', async ({ page, consoleErrors }) => {
    await gotoApp(page, '/')

    await expect(page).toHaveTitle(/Toy a la Orden/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Toy a la Orden: ¡tu juguete favorito, a la orden!/)
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Elegidos por Boxy' })).toBeAttached()
    await expect(page.getByRole('heading', { name: 'La pandilla de Boxy' })).toBeAttached()
    await expect(page.getByRole('heading', { name: '¿Cómo pedir?' })).toBeAttached()
    await expect(page.locator('#pandilla')).toBeAttached()
    await expect(page.locator('#como-pedir')).toBeAttached()
    await expect(page.getByTestId('showcase-item')).toHaveCount(8)
    await expect(page.getByTestId('pandilla-card').first()).toBeAttached()

    const footer = page.locator('footer')
    await footer.scrollIntoViewIfNeeded()
    await expect(footer.getByText('¡Gracias por jugar')).toBeVisible()

    // Las tarjetas de la pandilla llevan al catálogo filtrado
    const hrefs = await page.getByTestId('pandilla-card').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(hrefs.length).toBeGreaterThan(0)
    for (const h of hrefs) expect(h).toMatch(/^\/catalogo\?cat=[a-z-]+$/)

    expect(relevantErrors(consoleErrors)).toEqual([])
  })

  test('no hay scroll horizontal', async ({ page }) => {
    await gotoApp(page, '/')
    // Recorre la página para forzar render de todo el contenido
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((r) => requestAnimationFrame(() => r(null)))
      }
      window.scrollTo(0, 0)
    })
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth, 'el documento no debe desbordar en horizontal').toBeLessThanOrEqual(clientWidth)
  })

  test('el botón de Boxy cambia de pose', async ({ page }) => {
    await gotoApp(page, '/')
    const btn = page.getByTestId('boxy-next')
    await btn.scrollIntoViewIfNeeded()
    const counter = btn.locator('xpath=..').getByText(/^\d+\/\d+$/)
    const before = await counter.textContent()
    await btn.click()
    await expect(counter).not.toHaveText(before ?? '')
  })

  test('agregar desde el inicio → badge, toast y cajón del pedido (+/−, quitar, total)', async ({ page }) => {
    await gotoApp(page, '/')

    const item = page.getByTestId('showcase-item').first()
    const addBtn = item.getByRole('button', { name: /^Agregar .+ al pedido$/ })
    const label = (await addBtn.getAttribute('aria-label')) ?? ''
    const name = label.replace(/^Agregar /, '').replace(/ al pedido$/, '')
    expect(name).toBe('Osito Abrazos')

    await addBtn.scrollIntoViewIfNeeded()
    await addBtn.click()

    await expect(page.getByTestId('cart-count')).toHaveText('1')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: `¡${name} va a tu caja!` })).toBeVisible()
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'p01', qty: 1 }])

    const sheet = await openCartDrawer(page)
    const lines = sheet.getByTestId('cart-line')
    await expect(lines).toHaveCount(1)
    await expect(lines.first()).toContainText(name)
    await expectPrice(sheet.getByTestId('cart-total'), 69_900)

    // − deshabilitado en 1 (mínimo)
    await expect(sheet.getByRole('button', { name: `Quitar uno de ${name}` })).toBeDisabled()

    await sheet.getByRole('button', { name: `Agregar uno más de ${name}` }).click()
    await expect(lines.first().locator('output')).toHaveText('2')
    await expectPrice(sheet.getByTestId('cart-total'), 139_800)
    await expect(page.getByTestId('cart-count')).toHaveText('2')

    await sheet.getByRole('button', { name: `Agregar uno más de ${name}` }).click()
    await expectPrice(sheet.getByTestId('cart-total'), 209_700)
    await sheet.getByRole('button', { name: `Quitar uno de ${name}` }).click()
    await expect(lines.first().locator('output')).toHaveText('2')
    await expectPrice(sheet.getByTestId('cart-total'), 139_800)

    await sheet.getByRole('button', { name: `Quitar ${name} del pedido` }).click()
    await expect(lines).toHaveCount(0)
    await expect(sheet.getByText('¡Aún no hay juguetes!')).toBeVisible()
    await expect(page.getByTestId('cart-count')).toHaveCount(0)
    expect(await page.evaluate((k) => window.localStorage.getItem(k), CART_KEY)).toBe('[]')
  })

  test('el cajón lleva a /carrito con "Finalizar pedido"', async ({ page }) => {
    await gotoApp(page, '/')
    const addBtn = page.getByTestId('showcase-item').nth(3).getByRole('button', { name: /^Agregar .+ al pedido$/ })
    await addBtn.scrollIntoViewIfNeeded()
    await addBtn.click()
    await expect(page.getByTestId('cart-count')).toHaveText('1')

    const sheet = await openCartDrawer(page)
    await sheet.getByTestId('checkout-link').click()
    await expect(page).toHaveURL(/\/carrito$/)
    await expect(page.getByTestId('cart-sheet')).toHaveCount(0)
    await expect(page.getByTestId('cart-page-line')).toHaveCount(1)
    await expect(page.getByTestId('cart-page-line')).toContainText('Dino Rex Rugidor')
  })
})
