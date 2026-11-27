import { test, expect, gotoApp, revealHeader } from './fixtures'

test.describe('Navegación (escritorio)', () => {
  test.skip(({ isMobile }) => isMobile, 'Los enlaces del header solo se muestran en escritorio')

  test('los enlaces del header navegan a cada sección', async ({ page }) => {
    await gotoApp(page, '/')
    const nav = page.getByRole('navigation', { name: 'Principal' })

    await nav.getByRole('link', { name: 'Catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(page.getByTestId('results-count')).toHaveText('19 juguetes')
    await expect(nav.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('data-status', 'active')

    await nav.getByRole('link', { name: 'La pandilla' }).click()
    await expect(page).toHaveURL(/\/#pandilla$/)
    await expect(page.locator('#pandilla')).toBeInViewport()

    // El header se oculta al bajar; como haría un usuario, subimos un poco para que reaparezca
    await revealHeader(page)
    await nav.getByRole('link', { name: 'Cómo pedir' }).click()
    await expect(page).toHaveURL(/\/#como-pedir$/)
    await expect(page.locator('#como-pedir')).toBeInViewport()

    await revealHeader(page)
    await nav.getByRole('link', { name: 'Inicio', exact: true }).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5)
  })

  test('la tarjeta de la pandilla abre el catálogo filtrado', async ({ page }) => {
    await gotoApp(page, '/')
    const card = page.getByTestId('pandilla-card').first()
    const href = (await card.getAttribute('href')) ?? ''
    const cat = new URLSearchParams(href.split('?')[1]).get('cat')
    await card.scrollIntoViewIfNeeded()
    await card.click()
    await expect(page).toHaveURL(new RegExp(`/catalogo\\?cat=${cat}$`))
    await expect(page.getByTestId(`cat-${cat}`)).toHaveAttribute('aria-current', /^(true|page)$/)
  })

  test('el botón flotante lleva al catálogo y luego abre el pedido', async ({ page }) => {
    await gotoApp(page, '/')
    await expect(page.getByTestId('floating-cart')).toHaveCount(0)
    await page.getByTestId('floating-catalog').click()
    await expect(page).toHaveURL(/\/catalogo$/)
    // En el catálogo el botón "Ver catálogo" no se muestra
    await expect(page.getByTestId('floating-catalog')).toHaveCount(0)

    await page.getByTestId('add-to-cart').first().click()
    const floating = page.getByTestId('floating-cart')
    await expect(floating).toBeVisible()
    await expect(floating).toContainText('Mi pedido (1)')
    await floating.click()
    await expect(page.getByTestId('cart-sheet')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('cart-sheet')).toHaveCount(0)
  })
})
