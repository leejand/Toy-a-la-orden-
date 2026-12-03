import { test, expect, gotoApp, expectPrice, readCartStorage, openCartDrawer } from './fixtures'

test.describe('Página de producto', () => {
  test('muestra título, precio y breadcrumb', async ({ page }) => {
    await gotoApp(page, '/catalogo/tren-de-navidad')
    await expect(page).toHaveTitle(/Tren de Navidad/)
    await expect(page.getByTestId('product-title')).toHaveText('Tren de Navidad')
    await expectPrice(page.getByTestId('product-price'), 150_000)

    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await expect(crumbs.getByRole('link', { name: 'Inicio' })).toBeVisible()
    await expect(crumbs.locator('li[aria-current="page"]')).toHaveText('Tren de Navidad')
  })

  // BUG de la app: el enlace "Catálogo" del breadcrumb (TLink sin activeOptions) también recibe
  // aria-current="page" porque TanStack lo considera activo (coincidencia parcial de /catalogo).
  // Ver src/routes/catalogo.$slug.tsx (breadcrumb) → añadir activeOptions={{ exact: true }} o
  // activeProps={{ 'aria-current': undefined }} a los TLink del breadcrumb.
  test('el breadcrumb tiene un único aria-current="page"', async ({ page }) => {
    await gotoApp(page, '/catalogo/tren-de-navidad')
    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await expect(crumbs.locator('[aria-current="page"]')).toHaveCount(1, { timeout: 2_000 })
  })

  test('el stepper respeta el mínimo (1) y agrega N unidades', async ({ page }) => {
    await gotoApp(page, '/catalogo/video-walkie-talkie')
    const name = 'Video walkie talkie'
    await expect(page.getByTestId('product-title')).toHaveText(name)
    await expectPrice(page.getByTestId('product-price'), 90_000)

    const minus = page.getByRole('button', { name: `Quitar uno de ${name}` })
    const plus = page.getByRole('button', { name: `Agregar uno más de ${name}` })
    const value = page.getByRole('group', { name: `Cantidad de ${name}` }).locator('output')

    await expect(value).toHaveText('1')
    await expect(minus).toBeDisabled()

    await plus.click()
    await plus.click()
    await expect(value).toHaveText('3')
    await expect(minus).toBeEnabled()
    await minus.click()
    await expect(value).toHaveText('2')
    await minus.click()
    await expect(value).toHaveText('1')
    await expect(minus).toBeDisabled()

    await plus.click()
    await plus.click()
    await expect(value).toHaveText('3')
    await page.getByTestId('pdp-add').click()

    await expect(page.getByTestId('cart-count')).toHaveText('3')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: '3 unidades agregadas a tu pedido.' })).toBeVisible()
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'video-walkie-talkie', qty: 3 }])

    const sheet = await openCartDrawer(page)
    await expectPrice(sheet.getByTestId('cart-total'), 270_000)
  })

  test('el stepper no supera el máximo de 20 unidades', async ({ page }) => {
    await gotoApp(page, '/catalogo/cactus-bailarin')
    const name = 'Cactus bailarín'
    const plus = page.getByRole('button', { name: `Agregar uno más de ${name}` })
    const value = page.getByRole('group', { name: `Cantidad de ${name}` }).locator('output')
    for (let i = 0; i < 19; i++) await plus.click()
    await expect(value).toHaveText('20')
    await expect(plus).toBeDisabled()

    // Agregar 20 dos veces deja el carrito en el tope de 20
    await page.getByTestId('pdp-add').click()
    await expect(page.getByTestId('cart-count')).toHaveText('20')
    await page.getByTestId('pdp-add').click()
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'cactus-bailarin', qty: 20 }])
    await expect(page.getByTestId('cart-count')).toHaveText('20')
  })

  test('la galería cambia de foto con miniaturas y flechas', async ({ page }) => {
    await gotoApp(page, '/catalogo/mascotas-interactivas-jerito')
    const main = page.getByTestId('gallery-main')
    const counter = page.getByTestId('gallery-counter')
    await expect(page.getByTestId('gallery-thumb')).toHaveCount(15)
    await expect(counter).toHaveText('1 / 15')
    await expect(main).toHaveAttribute('src', /\/1-1200\.webp$/)

    await page.getByRole('button', { name: 'Foto siguiente', exact: true }).click()
    await expect(counter).toHaveText('2 / 15')
    await expect(main).toHaveAttribute('src', /\/2-1200\.webp$/)

    await page.getByRole('button', { name: 'Foto anterior', exact: true }).click()
    await page.getByRole('button', { name: 'Foto anterior', exact: true }).click()
    await expect(counter).toHaveText('15 / 15')

    await page.getByRole('button', { name: 'Ver foto 5 de 15' }).click()
    await expect(counter).toHaveText('5 / 15')
    await expect(page.getByRole('button', { name: 'Ver foto 5 de 15' })).toHaveAttribute('aria-current', 'true')

    // Teclado: flechas con el foco dentro de la galería
    await page.getByRole('button', { name: 'Ver foto 5 de 15' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(counter).toHaveText('6 / 15')
  })

  test('hay que elegir el color antes de agregar y llega al pedido', async ({ page }) => {
    await gotoApp(page, '/catalogo/pulpo-bailarin')
    await page.getByTestId('pdp-add').click()
    await expect(page.getByRole('alert')).toContainText('Elige un color')
    expect(await readCartStorage(page)).toEqual([])

    await page.getByRole('radio', { name: 'Verde' }).click()
    await expect(page.getByRole('radio', { name: 'Verde' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('alert')).toHaveCount(0)
    await page.getByTestId('pdp-add').click()
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: '¡Pulpo bailarín (Verde) va a tu caja!' })).toBeVisible()
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'pulpo-bailarin', qty: 1, variant: 'Verde' }])

    // Otro color es otra línea del pedido
    await page.getByRole('radio', { name: 'Rosado' }).click()
    await page.getByTestId('pdp-add').click()
    await expect.poll(() => readCartStorage(page)).toHaveLength(2)
    const sheet = await openCartDrawer(page)
    await expect(sheet.getByTestId('cart-line')).toHaveCount(2)
    await expect(sheet.getByTestId('cart-line').first()).toContainText('Color: Verde')
  })

  test('las flechas del teclado cambian la opción elegida', async ({ page }) => {
    await gotoApp(page, '/catalogo/computador-educativo-mini')
    await page.getByRole('radio', { name: 'Rosado' }).click()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('radio', { name: 'Azul' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('radio', { name: 'Azul' })).toBeFocused()
  })

  test('un producto con una sola foto no muestra controles de galería', async ({ page }) => {
    await gotoApp(page, '/catalogo/kit-de-manicure-nail-glam')
    await expect(page.getByTestId('gallery-main')).toBeVisible()
    await expect(page.getByTestId('gallery-thumb')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Foto siguiente', exact: true })).toHaveCount(0)
  })

  test('slug desconocido muestra la página 404', async ({ page }) => {
    await page.goto('/catalogo/juguete-que-no-existe')
    await expect(page.getByRole('heading', { name: '¡Uy! 404' })).toBeVisible()
    await expect(page.getByTestId('product-title')).toHaveCount(0)
  })

  test('ruta inexistente muestra 404 y permite volver al catálogo', async ({ page }) => {
    await gotoApp(page, '/esta-pagina-no-existe')
    await expect(page.getByRole('heading', { name: '¡Uy! 404' })).toBeVisible()
    await page.getByRole('main').getByRole('link', { name: 'Ver catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(page.getByTestId('results-count')).toHaveText('57 juguetes')
  })

  test('breadcrumb vuelve al catálogo (y a la categoría)', async ({ page }) => {
    await gotoApp(page, '/catalogo/cactus-bailarin')
    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await crumbs.getByRole('link', { name: 'Catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(page.getByTestId('results-count')).toHaveText('57 juguetes')

    await gotoApp(page, '/catalogo/cactus-bailarin')
    await page.getByRole('navigation', { name: 'Ruta de navegación' }).getByRole('listitem').nth(2).getByRole('link').click()
    await expect(page).toHaveURL(/\/catalogo\?cat=peluches$/)
    await expect(page.getByTestId('results-count')).toHaveText('5 juguetes')
  })
})
