import { test, expect, gotoApp, seedCart } from './fixtures'

test.describe('Accesibilidad básica', () => {
  test('el skip link "Saltar al contenido" es el primer foco y salta al main', async ({ page }) => {
    await gotoApp(page, '/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Saltar al contenido' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()
    const box = await skip.boundingBox()
    expect(box && box.width > 20 && box.height > 20, 'el skip link debe hacerse visible al enfocarlo').toBeTruthy()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#contenido$/)
  })

  test('todas las imágenes tienen atributo alt', async ({ page }) => {
    await seedCart(page, [{ id: 'cactus-bailarin', qty: 1 }])
    for (const url of ['/', '/catalogo', '/catalogo/tren-de-navidad', '/carrito', '/no-existe']) {
      await gotoApp(page, url)
      const missing = await page
        .locator('img:not([alt])')
        .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).getAttribute('src')))
      expect(missing, `imágenes sin alt en ${url}`).toEqual([])
    }
  })

  test('se llega con Tab a un "¡Lo quiero!" y Enter lo agrega', async ({ page }) => {
    await gotoApp(page, '/')
    let found = false
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab')
      const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
      if (/^Agregar .+ al pedido$/.test(label)) {
        found = true
        break
      }
    }
    expect(found, 'un botón "¡Lo quiero!" debe ser alcanzable con Tab').toBe(true)
    const focused = page.locator(':focus')
    await expect(focused).toHaveText('¡Lo quiero!')
    await expect(focused).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('cart-count')).toHaveText('1')
  })

  test('el cajón del pedido es un diálogo con foco atrapado que se cierra con Escape', async ({ page }) => {
    await seedCart(page, [{ id: 'tren-de-navidad', qty: 1 }])
    await gotoApp(page, '/')
    const opener = page.getByTestId('open-cart')
    await expect(opener).toHaveAccessibleName('Abrir mi pedido, 1 juguete')
    await opener.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Tu pedido' })
    await expect(dialog).toBeVisible()
    // El foco entra al diálogo
    await expect.poll(() => dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })

  // BUG de la app: el Sheet se abre de forma controlada (cart.open()) sin <SheetTrigger>, así que
  // Radix no sabe a qué elemento devolver el foco al cerrar y éste cae en <body>.
  // Ver src/components/shop/cart-sheet.tsx → en <SheetContent> usar onCloseAutoFocus para
  // enfocar el botón [data-testid=open-cart] (o guardar document.activeElement al abrir y restaurarlo).
  test('al cerrar el cajón el foco vuelve al botón que lo abrió', async ({ page }) => {
    await seedCart(page, [{ id: 'tren-de-navidad', qty: 1 }])
    await gotoApp(page, '/')
    const opener = page.getByTestId('open-cart')
    await opener.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Tu pedido' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Tu pedido' })).toHaveCount(0)
    await expect(opener).toBeFocused({ timeout: 2_000 })
  })

  test('los campos del formulario tienen etiqueta', async ({ page }) => {
    await seedCart(page, [{ id: 'tren-de-navidad', qty: 1 }])
    await gotoApp(page, '/carrito')
    await expect(page.getByLabel(/Nombre/)).toHaveAttribute('id', 'name')
    await expect(page.getByLabel(/Teléfono/)).toHaveAttribute('id', 'phone')
    await expect(page.getByLabel(/Dirección/)).toHaveAttribute('id', 'address')
    await expect(page.getByLabel(/Notas/)).toHaveAttribute('id', 'notes')
  })
})
