import { test, expect, gotoApp, expectPrice, readCartStorage, openCartDrawer } from './fixtures'

test.describe('Página de producto', () => {
  test('muestra título, precio y breadcrumb', async ({ page }) => {
    await gotoApp(page, '/catalogo/dino-rex-rugidor')
    await expect(page).toHaveTitle(/Dino Rex Rugidor/)
    await expect(page.getByTestId('product-title')).toHaveText('Dino Rex Rugidor')
    await expectPrice(page.getByTestId('product-price'), 99_900)

    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await expect(crumbs.getByRole('link', { name: 'Inicio' })).toBeVisible()
    await expect(crumbs.locator('li[aria-current="page"]')).toHaveText('Dino Rex Rugidor')
  })

  // BUG de la app: el enlace "Catálogo" del breadcrumb (TLink sin activeOptions) también recibe
  // aria-current="page" porque TanStack lo considera activo (coincidencia parcial de /catalogo).
  // Ver src/routes/catalogo.$slug.tsx (breadcrumb) → añadir activeOptions={{ exact: true }} o
  // activeProps={{ 'aria-current': undefined }} a los TLink del breadcrumb.
  test('el breadcrumb tiene un único aria-current="page"', async ({ page }) => {
    await gotoApp(page, '/catalogo/dino-rex-rugidor')
    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await expect(crumbs.locator('[aria-current="page"]')).toHaveCount(1, { timeout: 2_000 })
  })

  test('el stepper respeta el mínimo (1) y agrega N unidades', async ({ page }) => {
    await gotoApp(page, '/catalogo/robot-programable')
    const name = 'Robot Programable Bip'
    await expect(page.getByTestId('product-title')).toHaveText(name)
    await expectPrice(page.getByTestId('product-price'), 149_900)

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
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'p13', qty: 3 }])

    const sheet = await openCartDrawer(page)
    await expectPrice(sheet.getByTestId('cart-total'), 449_700)
  })

  test('el stepper no supera el máximo de 20 unidades', async ({ page }) => {
    await gotoApp(page, '/catalogo/osito-miel-abrazos')
    const name = 'Osito Abrazos'
    const plus = page.getByRole('button', { name: `Agregar uno más de ${name}` })
    const value = page.getByRole('group', { name: `Cantidad de ${name}` }).locator('output')
    for (let i = 0; i < 19; i++) await plus.click()
    await expect(value).toHaveText('20')
    await expect(plus).toBeDisabled()

    // Agregar 20 dos veces deja el carrito en el tope de 20
    await page.getByTestId('pdp-add').click()
    await expect(page.getByTestId('cart-count')).toHaveText('20')
    await page.getByTestId('pdp-add').click()
    await expect.poll(() => readCartStorage(page)).toEqual([{ id: 'p01', qty: 20 }])
    await expect(page.getByTestId('cart-count')).toHaveText('20')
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
    await expect(page.getByTestId('results-count')).toHaveText('19 juguetes')
  })

  test('breadcrumb vuelve al catálogo (y a la categoría)', async ({ page }) => {
    await gotoApp(page, '/catalogo/osito-miel-abrazos')
    const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' })
    await crumbs.getByRole('link', { name: 'Catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(page.getByTestId('results-count')).toHaveText('19 juguetes')

    await gotoApp(page, '/catalogo/osito-miel-abrazos')
    await page.getByRole('navigation', { name: 'Ruta de navegación' }).getByRole('listitem').nth(2).getByRole('link').click()
    await expect(page).toHaveURL(/\/catalogo\?cat=peluches$/)
    await expect(page.getByTestId('results-count')).toHaveText('5 juguetes')
  })
})
