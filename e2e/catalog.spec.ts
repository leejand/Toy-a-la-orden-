import type { Page } from '@playwright/test'
import { test, expect, gotoApp, parsePrice, norm } from './fixtures'

/** Precio actual de cada tarjeta (el último precio de la tarjeta; el anterior tachado va primero). */
async function cardPrices(page: Page) {
  const texts = await page.getByTestId('product-card').allTextContents()
  return texts.map((t) => {
    const matches = norm(t).match(/\$ ?[\d.]+/g) ?? []
    return parsePrice(matches[matches.length - 1] ?? '')
  })
}

/** Nombres de las tarjetas visibles, en orden (del título de cada tarjeta). */
const cardNames = (page: Page) => page.getByTestId('product-card').locator('h3').allTextContents()

const count = (page: Page) => page.getByTestId('results-count')

test.describe('Catálogo', () => {
  test('muestra los 57 juguetes en el orden del catálogo', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
    await expect(count(page)).toHaveText('57 juguetes')
    await expect(page.getByTestId('product-card')).toHaveCount(57)
    const names = await cardNames(page)
    expect(names[0]).toBe('Cactus bailarín')
    expect(names[names.length - 1]).toBe('Scooter con humo y luces')
  })

  test('cada tarjeta muestra la foto real del producto', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=scooters')
    const img = page.getByTestId('product-card').first().locator('img').first()
    await expect(img).toHaveAttribute('src', /^\/productos\/scooter-de-3-ruedas\/1-600\.webp$/)
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
  })

  test('filtra por categoría y actualiza la URL', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    await page.getByTestId('cat-peluches').click()
    await expect(page).toHaveURL(/[?&]cat=peluches/)
    await expect(count(page)).toHaveText('5 juguetes')
    await expect(page.getByRole('heading', { level: 2, name: 'Peluches y mascotas' })).toBeVisible()
    expect(await cardNames(page)).toEqual(['Cactus bailarín', 'Pulpo bailarín', 'Pollito Pío', 'Mascotas interactivas Jerito', 'Perro robot'])

    await page.getByTestId('cat-scooters').click()
    await expect(page).toHaveURL(/[?&]cat=scooters/)
    await expect(count(page)).toHaveText('2 juguetes')
    expect(await cardNames(page)).toEqual(['Scooter de 3 ruedas', 'Scooter con humo y luces'])
    // TanStack Link marca el enlace activo con aria-current="page"
    await expect(page.getByTestId('cat-scooters')).toHaveAttribute('aria-current', /^(true|page)$/)
    await expect(page.getByTestId('cat-peluches')).not.toHaveAttribute('aria-current', /.+/)
  })

  test('cuenta los juguetes de cada categoría', async ({ page }) => {
    const expected = {
      peluches: 5,
      'control-remoto': 8,
      'pistas-y-trenes': 9,
      'para-ninas': 14,
      didacticos: 6,
      hidrogel: 13,
      scooters: 2,
    }
    for (const [cat, n] of Object.entries(expected)) {
      await gotoApp(page, `/catalogo?cat=${cat}`)
      await expect(count(page)).toHaveText(`${n} juguete${n === 1 ? '' : 's'}`)
    }
  })

  test('solo el chip de la categoría activa tiene aria-current', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=hidrogel')
    await expect(page.getByTestId('cat-hidrogel')).toHaveAttribute('aria-current', /^(true|page)$/)
    await expect(page.getByRole('navigation', { name: 'Categorías' }).locator('[aria-current]')).toHaveCount(1, { timeout: 2_000 })
  })

  test('ya no hay filtro de edad', async ({ page }) => {
    await gotoApp(page, '/catalogo?edad=0-2')
    await expect(page.getByRole('group', { name: 'Edad' })).toHaveCount(0)
    await expect(count(page)).toHaveText('57 juguetes')
  })

  test('búsqueda con debounce actualiza ?q= y los resultados', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const search = page.getByTestId('catalog-search')
    await search.fill('scooter')
    // Antes del debounce (250 ms) la URL aún no cambia
    expect(page.url()).not.toContain('q=')
    await expect(page).toHaveURL(/[?&]q=scooter/)
    await expect(count(page)).toHaveText('2 juguetes')

    // Sin tildes ni mayúsculas también encuentra
    await search.fill('CAMION')
    await expect(page).toHaveURL(/[?&]q=CAMION/)
    await expect(count(page)).toHaveText('3 juguetes')
    expect(await cardNames(page)).toEqual(['Pista camión Hot Wheels', 'Pista camión Cars', 'Pista camión Mario'])

    // Borrar búsqueda
    await page.getByRole('button', { name: 'Borrar búsqueda' }).click()
    await expect(page).not.toHaveURL(/q=/)
    await expect(count(page)).toHaveText('57 juguetes')
  })

  test('ordena por precio ascendente y descendente', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const sort = page.getByTestId('catalog-sort')

    await sort.selectOption('precio-asc')
    await expect(page).toHaveURL(/[?&]orden=precio-asc/)
    await expect.poll(async () => (await cardPrices(page))[0]).toBe(15_000)
    const asc = await cardPrices(page)
    expect(asc).toHaveLength(57)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))

    await sort.selectOption('precio-desc')
    await expect(page).toHaveURL(/[?&]orden=precio-desc/)
    await expect.poll(async () => (await cardPrices(page))[0]).toBe(290_000)
    const desc = await cardPrices(page)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))

    await sort.selectOption('nombre')
    await expect(page).toHaveURL(/[?&]orden=nombre/)
    await expect.poll(async () => (await cardNames(page))[0]).toBe('AK47 Gelxshot')

    await sort.selectOption('destacados')
    await expect(page).not.toHaveURL(/orden=/)
    await expect.poll(async () => (await cardNames(page))[0]).toBe('Cactus bailarín')
  })

  test('"Limpiar filtros" quita categoría y búsqueda pero conserva el orden', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=control-remoto&q=carro&orden=precio-desc')
    await expect(count(page)).toHaveText('6 juguetes')
    await expect(page.getByTestId('catalog-search')).toHaveValue('carro')
    await expect(page.getByTestId('catalog-sort')).toHaveValue('precio-desc')

    await page.getByRole('button', { name: 'Limpiar filtros' }).click()
    await expect(page).not.toHaveURL(/cat=|q=/)
    await expect(page).toHaveURL(/orden=precio-desc/)
    await expect(count(page)).toHaveText('57 juguetes')
    await expect(page.getByTestId('catalog-search')).toHaveValue('')
    await expect(page.getByRole('button', { name: 'Limpiar filtros' })).toHaveCount(0)
  })

  test('ignora parámetros inválidos en la URL', async ({ page, consoleErrors }) => {
    await gotoApp(page, '/catalogo?cat=naves-espaciales&orden=al-azar')
    await expect(count(page)).toHaveText('57 juguetes')
    await expect(page.getByTestId('catalog-sort')).toHaveValue('destacados')
    await expect(page.getByRole('button', { name: 'Limpiar filtros' })).toHaveCount(0)
    await expect(page.getByText('¡Uy! 404')).toHaveCount(0)

    // Un parámetro válido junto a otros inválidos se respeta
    await gotoApp(page, '/catalogo?cat=scooters&orden=zzz')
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
    await expect(count(page)).toHaveText('57 juguetes')
    await expect(page.getByTestId('catalog-search')).toHaveValue('')
  })

  test('agregar desde una tarjeta del catálogo', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=didacticos&orden=precio-desc')
    await page.getByTestId('product-card').first().getByTestId('add-to-cart').click()
    await expect(page.getByTestId('cart-count')).toHaveText('1')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: '¡Video walkie talkie va a tu caja!' })).toBeVisible()
  })

  test('la tarjeta enlaza a la página del producto', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=pistas-y-trenes')
    await page.getByRole('link', { name: 'Tren de Navidad', exact: true }).click()
    await expect(page).toHaveURL(/\/catalogo\/tren-de-navidad$/)
    await expect(page.getByTestId('product-title')).toHaveText('Tren de Navidad')
  })

  test('filtra por rango de precio y combina con la categoría', async ({ page }) => {
    await gotoApp(page, '/catalogo')
    const chip = page.getByTestId('precio-mas-200')
    await expect(chip).toContainText('(7)')
    await chip.click()
    await expect(page).toHaveURL(/[?&]precio=mas-200/)
    await expect(count(page)).toHaveText('7 juguetes')
    expect(Math.min(...(await cardPrices(page)))).toBeGreaterThan(200_000)

    // Los conteos de categoría respetan el precio activo
    await expect(page.getByTestId('cat-hidrogel')).toContainText('3')
    await page.getByTestId('cat-hidrogel').click()
    await expect(count(page)).toHaveText('3 juguetes')

    // Segundo clic quita el filtro de precio
    await page.getByTestId('precio-mas-200').click()
    await expect(page).not.toHaveURL(/precio=/)
    await expect(count(page)).toHaveText('13 juguetes')
  })

  test('la búsqueda entiende palabras sueltas y sinónimos', async ({ page }) => {
    await gotoApp(page, '/catalogo?q=patineta')
    await expect(count(page)).toHaveText('2 juguetes')
    await gotoApp(page, '/catalogo?q=carro%20remoto')
    await expect(count(page)).toHaveText('6 juguetes')
  })

  test('sin resultados ofrece preguntar por WhatsApp con la búsqueda', async ({ page }) => {
    await gotoApp(page, '/catalogo?q=zzqxwv')
    const wa = page.getByRole('link', { name: 'Pregúntanos por WhatsApp' })
    await expect(wa).toHaveAttribute('href', /zzqxwv/)
  })

  test('los productos con modelo o color piden elegir en la ficha', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=peluches')
    const card = page.getByTestId('product-card').filter({ hasText: 'Pulpo bailarín' })
    await expect(card.getByTestId('add-to-cart')).toHaveCount(0)
    await card.getByTestId('choose-variant').click()
    await expect(page).toHaveURL(/\/catalogo\/pulpo-bailarin$/)
  })

  test('la tarjeta indica cuántas unidades hay en la caja', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=scooters')
    const btn = page.getByTestId('product-card').first().getByTestId('add-to-cart')
    await btn.click()
    await expect(btn).toContainText('En tu caja · 1')
    await btn.click()
    await expect(btn).toContainText('En tu caja · 2')
  })

  test('las flechas de la tarjeta pasan las fotos sin entrar al producto', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=hidrogel')
    const card = page.getByTestId('product-card').filter({ hasText: 'Rifle francotirador' })
    await card.hover()
    await expect(card.getByTestId('card-hover-photo')).toHaveCount(0)
    await card.getByTestId('card-photo-next').click()
    await expect(page).toHaveURL(/\/catalogo\?cat=hidrogel$/)
    await expect(card.getByTestId('card-hover-photo')).toHaveAttribute('src', /rifle-francotirador\/2-600\.webp$/)
    await card.getByTestId('card-photo-prev').click()
    await card.getByTestId('card-photo-prev').click()
    await expect(card.getByTestId('card-hover-photo')).toHaveAttribute('src', /rifle-francotirador\/5-600\.webp$/)
  })

  test('el precio por unidad muestra "c/u"', async ({ page }) => {
    await gotoApp(page, '/catalogo?cat=para-ninas')
    const card = page.getByTestId('product-card').first()
    await expect(card).toContainText('Maquillaje en figuras')
    await expect(card).toContainText('c/u')
  })
})
