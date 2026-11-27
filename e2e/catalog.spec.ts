import type { Locator, Page } from '@playwright/test'
import { test, expect, gotoApp, parsePrice, norm } from './fixtures'

/** Precio actual de cada tarjeta (el último precio de la tarjeta; el anterior tachado va primero). */
async function cardPrices(page: Page) {
  const texts = await page.getByTestId('product-card').allTextContents()
  return texts.map((t) => {
    const matches = norm(t).match(/\$ ?[\d.]+/g) ?? []
    return parsePrice(matches[matches.length - 1] ?? '')
  })
}

const cardNames = (page: Page) =>
  page
    .getByTestId('add-to-cart')
    .evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? '').replace(/^Agregar /, '').replace(/ al pedido$/, '')))

/** Un filtro de edad activo se anuncia con aria-pressed="true" o con aria-current. */
const isToggleOn = (loc: Locator) =>
  loc.evaluate((e) => e.getAttribute('aria-pressed') === 'true' || !!e.getAttribute('aria-current'))

const count = (page: Page) => page.getByTestId('results-count')

test.describe('Catálogo', () => {
  test('muestra los 19 juguetes por defecto', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
    await expect(count(page)).toHaveText('19 juguetes')
    await expect(page.getByTestId('product-card')).toHaveCount(19)
  })

  test('filtra por categoría y actualiza la URL', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await page.getByTestId('cat-peluches').click()
    await expect(page).toHaveURL(/[?&]cat=peluches/)
    await expect(count(page)).toHaveText('5 juguetes')
    await expect(page.getByRole('heading', { level: 2, name: 'Peluches y bebés' })).toBeVisible()
    expect(await cardNames(page)).toEqual(
      expect.arrayContaining(['Osito Abrazos', 'Conejita Algodón', 'Unicornio Arcoíris', 'Sonajero Estrellita', 'Patitos de Baño x3']),
    )

    await page.getByTestId('cat-tecnologia').click()
    await expect(page).toHaveURL(/[?&]cat=tecnologia/)
    await expect(count(page)).toHaveText('2 juguetes')
    expect((await cardNames(page)).sort()).toEqual(['Control Gamer Pro', 'Robot Programable Bip'])
    // TanStack Link marca el enlace activo con aria-current="page"
    await expect(page.getByTestId('cat-tecnologia')).toHaveAttribute('aria-current', /^(true|page)$/)
    await expect(page.getByTestId('cat-peluches')).not.toHaveAttribute('aria-current', /.+/)
  })

  // BUG de la app: con ?cat=X activo, el chip "Todos" también queda con aria-current="page".
  // Su búsqueda destino es { cat: undefined } y TanStack (includeSearch parcial) la considera
  // contenida en la búsqueda actual, así que lo marca activo y sobreescribe el aria-current propio.
  // Ver src/routes/catalogo.index.tsx (Link "Todos") → añadir activeOptions={{ explicitUndefined: true }}.
  test('solo el chip de la categoría activa tiene aria-current', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=tecnologia')
    await expect(page.getByTestId('cat-tecnologia')).toHaveAttribute('aria-current', /^(true|page)$/)
    await expect(page.getByRole('navigation', { name: 'Categorías' }).locator('[aria-current]')).toHaveCount(1, { timeout: 2_000 })
  })

  test('filtra por edad (toggle) y combina con categoría', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const age = page.getByRole('group', { name: 'Edad' }).getByRole('link', { name: '0 a 2 años' })
    await age.click()
    await expect(page).toHaveURL(/[?&]edad=0-2/)
    await expect.poll(() => isToggleOn(age)).toBe(true)
    await expect(count(page)).toHaveText('9 juguetes')

    // Toggle: un segundo clic lo quita
    await age.click()
    await expect(page).not.toHaveURL(/edad=/)
    await expect(count(page)).toHaveText('19 juguetes')

    await page.getByTestId('cat-peluches').click()
    await page.getByRole('group', { name: 'Edad' }).getByRole('link', { name: '9 años o más' }).click()
    await expect(page).toHaveURL(/cat=peluches/)
    await expect(page).toHaveURL(/edad=9(%2B|\+)/)
    await expect(count(page)).toHaveText('3 juguetes')
  })

  test('búsqueda con debounce actualiza ?q= y los resultados', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const search = page.getByTestId('catalog-search')
    await search.fill('dino')
    // Antes del debounce (250 ms) la URL aún no cambia
    expect(page.url()).not.toContain('q=')
    await expect(page).toHaveURL(/[?&]q=dino/)
    expect(await cardNames(page)).toContain('Dino Rex Rugidor')
    const n = await page.getByTestId('product-card').count()
    expect(n).toBeGreaterThan(0)
    expect(n).toBeLessThan(19)
    await expect(count(page)).toHaveText(`${n} juguete${n === 1 ? '' : 's'}`)

    // Sin tildes ni mayúsculas también encuentra
    await search.fill('XILOFONO')
    await expect(page).toHaveURL(/[?&]q=XILOFONO/)
    await expect(count(page)).toHaveText('1 juguete')
    expect(await cardNames(page)).toEqual(['Xilófono Musical'])

    // Borrar búsqueda
    await page.getByRole('button', { name: 'Borrar búsqueda' }).click()
    await expect(page).not.toHaveURL(/q=/)
    await expect(count(page)).toHaveText('19 juguetes')
  })

  test('ordena por precio ascendente y descendente', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const sort = page.getByTestId('catalog-sort')

    await sort.selectOption('precio-asc')
    await expect(page).toHaveURL(/[?&]orden=precio-asc/)
    await expect.poll(async () => (await cardPrices(page))[0]).toBe(19_900)
    const asc = await cardPrices(page)
    expect(asc).toHaveLength(19)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))

    await sort.selectOption('precio-desc')
    await expect(page).toHaveURL(/[?&]orden=precio-desc/)
    await expect.poll(async () => (await cardPrices(page))[0]).toBe(149_900)
    const desc = await cardPrices(page)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))

    await sort.selectOption('nombre')
    await expect(page).toHaveURL(/[?&]orden=nombre/)
    await expect.poll(async () => (await cardNames(page))[0]).toBe('Bloques Constructor x120')

    await sort.selectOption('destacados')
    await expect(page).not.toHaveURL(/orden=/)
  })

  test('"Limpiar filtros" quita categoría, edad y búsqueda pero conserva el orden', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=aventura&edad=6-8&q=carro&orden=precio-desc')
    await expect(count(page)).toHaveText('1 juguete')
    await expect(page.getByTestId('catalog-search')).toHaveValue('carro')
    await expect(page.getByTestId('catalog-sort')).toHaveValue('precio-desc')

    await page.getByRole('button', { name: 'Limpiar filtros' }).click()
    await expect(page).not.toHaveURL(/cat=|edad=|q=/)
    await expect(page).toHaveURL(/orden=precio-desc/)
    await expect(count(page)).toHaveText('19 juguetes')
    await expect(page.getByTestId('catalog-search')).toHaveValue('')
    await expect(page.getByRole('button', { name: 'Limpiar filtros' })).toHaveCount(0)
  })

  test('ignora parámetros inválidos en la URL', async ({ page, consoleErrors }) => {
    await gotoApp(page, '/catalogo?cat=naves-espaciales&edad=100&orden=al-azar')
    await expect(count(page)).toHaveText('19 juguetes')
    await expect(page.getByTestId('catalog-sort')).toHaveValue('destacados')
    await expect(page.getByRole('button', { name: 'Limpiar filtros' })).toHaveCount(0)
    await expect(page.getByText('¡Uy! 404')).toHaveCount(0)

    // Un parámetro válido junto a otros inválidos se respeta
    await gotoApp(page, '/catalogo?cat=mesa&edad=zzz')
    await expect(count(page)).toHaveText('2 juguetes')
    expect(consoleErrors.filter((e) => /pageerror/.test(e))).toEqual([])
  })

  test('estado vacío para una búsqueda sin resultados', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await page.getByTestId('catalog-search').fill('zzqxwv')
    await expect(page).toHaveURL(/q=zzqxwv/)
    await expect(count(page)).toHaveText('0 juguetes')
    await expect(page.getByText('¡Uy! No encontramos ese juguete')).toBeVisible()
    await expect(page.getByTestId('product-grid')).toHaveCount(0)

    await page.getByRole('link', { name: 'Ver todos los juguetes' }).click()
    await expect(count(page)).toHaveText('19 juguetes')
    await expect(page.getByTestId('catalog-search')).toHaveValue('')
  })

  test('agregar desde una tarjeta del catálogo', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=tecnologia&orden=precio-desc')
    await page.getByTestId('product-card').first().getByTestId('add-to-cart').click()
    await expect(page.getByTestId('cart-count')).toHaveText('1')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: '¡Robot Programable Bip va a tu caja!' })).toBeVisible()
  })

  test('la tarjeta enlaza a la página del producto', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=aventura')
    await page.getByRole('link', { name: 'Dino Rex Rugidor', exact: true }).click()
    await expect(page).toHaveURL(/\/catalogo\/dino-rex-rugidor$/)
    await expect(page.getByTestId('product-title')).toHaveText('Dino Rex Rugidor')
  })
})
