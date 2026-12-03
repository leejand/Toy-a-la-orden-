import { test, expect, gotoApp, seedCart, readCartStorage, expectPrice, norm, cop, CART_KEY, openCartDrawer } from './fixtures'

const decodeText = (url: string) => new URL(url).searchParams.get('text') ?? ''

test.describe('Checkout /carrito', () => {
  test('estado vacío', async ({ page }) => {
    await gotoApp(page, '/carrito')
    await expect(page.getByTestId('empty-cart')).toBeVisible()
    await expect(page.getByTestId('checkout-form')).toHaveCount(0)
    await page.getByTestId('empty-cart').getByRole('link', { name: 'Ver catálogo' }).click()
    await expect(page).toHaveURL(/\/catalogo$/)
  })

  test('lista las líneas sembradas y su total', async ({ page }) => {
    await seedCart(page, [
      { id: 'cactus-bailarin', qty: 2 },
      { id: 'tren-de-navidad', qty: 1 },
    ])
    await gotoApp(page, '/carrito')
    await expect(page.getByTestId('cart-page-line')).toHaveCount(2)
    await expectPrice(page.getByTestId('cart-page-total'), 2 * 25_000 + 150_000)
    await expect(page.getByTestId('cart-count')).toHaveText('3')

    await page.getByRole('button', { name: 'Quitar Tren de Navidad del pedido' }).click()
    await expect(page.getByTestId('cart-page-line')).toHaveCount(1)
    await expectPrice(page.getByTestId('cart-page-total'), 50_000)
  })

  test('valida nombre y dirección; "Recoger en tienda" quita la dirección obligatoria', async ({ page, whatsappUrls }) => {
    await seedCart(page, [{ id: 'cactus-bailarin', qty: 1 }])
    await gotoApp(page, '/carrito')
    const form = page.getByTestId('checkout-form')

    await page.getByTestId('send-order').click()
    const alerts = form.getByRole('alert')
    await expect(alerts.filter({ hasText: 'Cuéntanos tu nombre (mínimo 2 letras).' })).toBeVisible()
    await expect(alerts.filter({ hasText: 'Necesitamos la dirección para el domicilio.' })).toBeVisible()
    await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('order-ready')).toHaveCount(0)

    // Nombre de 1 letra sigue siendo inválido
    await page.locator('#name').fill('A')
    await page.getByTestId('send-order').click()
    await expect(alerts.filter({ hasText: 'Cuéntanos tu nombre (mínimo 2 letras).' })).toBeVisible()

    await page.locator('#name').fill('Ana')
    await expect(alerts.filter({ hasText: 'Cuéntanos tu nombre' })).toHaveCount(0)

    // Cambiar a recoger en tienda: desaparece el campo dirección y su error
    await form.getByText('Recoger en tienda').click()
    await expect(page.getByRole('radio', { name: /Recoger en tienda/ })).toBeChecked()
    await expect(page.locator('#address')).toHaveCount(0)
    await expect(alerts.filter({ hasText: 'Necesitamos la dirección' })).toHaveCount(0)

    // Hay que elegir la sede
    await page.getByTestId('send-order').click()
    await expect(alerts.filter({ hasText: 'Elige en qué sede lo recoges.' })).toBeVisible()
    await expect(page.getByTestId('order-ready')).toHaveCount(0)
    await form.getByText('Sede Santa Librada').click()
    await expect(page.getByRole('radio', { name: /Sede Santa Librada/ })).toBeChecked()
    await expect(alerts).toHaveCount(0)

    await page.getByTestId('send-order').click()
    await expect(page.getByTestId('order-ready')).toBeVisible()
    await expect.poll(() => whatsappUrls.length).toBeGreaterThan(0)
    // El pedido va al WhatsApp de la sede elegida
    expect(whatsappUrls[0]).toMatch(/^https:\/\/wa\.me\/573153930742\?text=/)
    const text = norm(decodeText(whatsappUrls[0]))
    expect(text).toContain('Nombre: Ana')
    expect(text).toContain('Entrega: Recoger en la sede Santa Librada (Cl. 74b Sur # 13-62)')
    expect(text).not.toContain('Dirección')
  })

  test('envío válido a domicilio abre WhatsApp con el mensaje correcto', async ({ page, context, whatsappUrls }) => {
    await seedCart(page, [
      { id: 'cactus-bailarin', qty: 2 },
      { id: 'video-walkie-talkie', qty: 1 },
    ])
    await gotoApp(page, '/carrito')
    const total = 2 * 25_000 + 90_000 // 140.000

    await page.locator('#name').fill('Laura Gómez')
    await page.locator('#phone').fill('300 123 4567')
    await expect(page.getByRole('radio', { name: /Domicilio/ })).toBeChecked()
    await page.locator('#address').fill('Calle 123 # 45-67, apto 801')
    await page.locator('#neighborhood').fill('Chapinero')
    await page.getByRole('checkbox', { name: /Envolver para regalo/ }).check()
    await page.locator('#notes').fill('Es para un cumpleaños')

    const newPage = context.waitForEvent('page')
    await page.getByTestId('send-order').click()
    const popup = await newPage
    await popup.waitForLoadState('domcontentloaded')
    expect(popup.url()).toMatch(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//)

    await expect(page.getByTestId('order-ready')).toBeVisible()
    const href = (await page.getByTestId('whatsapp-link').getAttribute('href')) ?? ''
    expect(href).toMatch(/^https:\/\/wa\.me\/573143494227\?text=/)
    expect(whatsappUrls[0]).toBe(href)

    const text = norm(decodeText(href))
    expect(text).toContain('Cactus bailarín × 2')
    expect(text).toContain(`Cactus bailarín × 2 — ${norm(cop(50_000))}`)
    expect(text).toContain('Video walkie talkie × 1')
    expect(text).toContain(`Total: ${norm(cop(total))}`)
    expect(norm(cop(total))).toBe('$ 140.000')
    expect(text).toContain('Nombre: Laura Gómez')
    expect(text).toContain('Teléfono: 300 123 4567')
    expect(text).toContain('Entrega: Domicilio')
    expect(text).toContain('Dirección: Calle 123 # 45-67, apto 801 (Chapinero)')
    expect(text).toContain('envuelvan para regalo')
    expect(text).toContain('Notas: Es para un cumpleaños')

    // El carrito sigue intacto hasta que el cliente confirme
    expect(await readCartStorage(page)).toHaveLength(2)
  })

  test('"Ya lo envié, vaciar mi caja" vacía el carrito', async ({ page }) => {
    await seedCart(page, [{ id: 'tren-de-navidad', qty: 1 }])
    await gotoApp(page, '/carrito')
    await page.locator('#name').fill('Pedro')
    await page.getByText('Recoger en tienda').click()
    await page.getByTestId('checkout-form').getByText('Sede San Francisco').click()
    await page.getByTestId('send-order').click()
    await expect(page.getByTestId('order-ready')).toBeVisible()

    await page.getByRole('button', { name: 'Ya lo envié, vaciar mi caja' }).click()
    await expect(page.getByTestId('empty-cart')).toBeVisible()
    await expect(page.getByTestId('cart-count')).toHaveCount(0)
    expect(await page.evaluate((k) => window.localStorage.getItem(k), CART_KEY)).toBe('[]')
  })

  test('"Editar pedido" vuelve al formulario y recuerda los datos del cliente', async ({ page }) => {
    await seedCart(page, [{ id: 'tren-de-navidad', qty: 1 }])
    await gotoApp(page, '/carrito')
    await page.locator('#name').fill('Marta')
    await page.locator('#address').fill('Carrera 7 # 72-10')
    await page.getByTestId('send-order').click()
    await expect(page.getByTestId('order-ready')).toBeVisible()
    await page.getByRole('button', { name: 'Editar pedido' }).click()
    await expect(page.getByTestId('checkout-form')).toBeVisible()

    await page.reload()
    await expect(page.locator('#name')).toHaveValue('Marta')
    await expect(page.locator('#address')).toHaveValue('Carrera 7 # 72-10')
  })

  test('el carrito persiste al recargar', async ({ page }) => {
    await seedCart(page, [{ id: 'cactus-bailarin', qty: 1 }])
    await gotoApp(page, '/carrito')
    await page.getByRole('button', { name: 'Agregar uno más de Cactus bailarín' }).click()
    await expect(page.getByTestId('cart-page-line').locator('output')).toHaveText('2')
    await expectPrice(page.getByTestId('cart-page-total'), 50_000)

    await page.reload()
    await expect(page.getByTestId('cart-page-line')).toHaveCount(1)
    await expect(page.getByTestId('cart-page-line').locator('output')).toHaveText('2')
    await expectPrice(page.getByTestId('cart-page-total'), 50_000)
    await expect(page.getByTestId('cart-count')).toHaveText('2')
    expect(await readCartStorage(page)).toEqual([{ id: 'cactus-bailarin', qty: 2 }])
  })

  test('datos corruptos en localStorage se sanean', async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(
        key,
        JSON.stringify([{ id: 'cactus-bailarin', qty: 99 }, { id: 'nope', qty: 1 }, { id: 'tren-de-navidad', qty: -3 }, { id: 'cactus-bailarin', qty: 1 }, 'x']),
      )
    }, CART_KEY)
    await gotoApp(page, '/carrito')
    await expect(page.getByTestId('cart-page-line')).toHaveCount(1)
    await expect(page.getByTestId('cart-page-line').locator('output')).toHaveText('20')
  })

  test('el mensaje de WhatsApp incluye el modelo elegido', async ({ page }) => {
    await seedCart(page, [{ id: 'pulpo-bailarin', qty: 2, variant: 'Café' }])
    await gotoApp(page, '/carrito')
    await expect(page.getByTestId('cart-page-line')).toContainText('Color: Café')
    const sheet = await openCartDrawer(page)
    const href = (await sheet.getByRole('link', { name: /Pedir rápido por WhatsApp/ }).getAttribute('href')) ?? ''
    expect(decodeURIComponent(href)).toContain('Pulpo bailarín (Café) × 2')
  })
  test('"¿Le sumamos algo?" sugiere juguetes y los agrega con un toque', async ({ page }) => {
    await seedCart(page, [{ id: 'rifle-francotirador', qty: 1 }])
    await gotoApp(page, '/carrito')
    const upsells = page.getByTestId('upsells')
    await expect(upsells.getByRole('heading', { name: '¿Le sumamos algo?' })).toBeVisible()
    await expect(upsells.getByTestId('upsell-item')).toHaveCount(4)
    // Primero completa el tema: otro juguete de hidrogel (y nunca uno con modelo a elegir)
    await expect(upsells.getByTestId('upsell-item').first()).toContainText(/AK47|M416|G36|Pistola|Disparo/)

    const first = upsells.getByTestId('upsell-item').first()
    const name = norm(await first.locator('p').first().textContent())
    await first.getByTestId('upsell-add').click()
    await expect(page.getByTestId('cart-page-line')).toHaveCount(2)
    await expect(page.getByTestId('cart-page-line').filter({ hasText: name })).toHaveCount(1)
    await expect(page.getByTestId('cart-count')).toHaveText('2')
    // Lo que ya está en la caja deja de sugerirse
    await expect(upsells.getByTestId('upsell-item').filter({ hasText: name })).toHaveCount(0)
    await expect(upsells.getByTestId('upsell-item')).toHaveCount(4)
    expect(await readCartStorage(page)).toHaveLength(2)
  })

  test('el cajón del pedido también sugiere juguetes para sumar', async ({ page }) => {
    await seedCart(page, [{ id: 'cactus-bailarin', qty: 1 }])
    await gotoApp(page, '/')
    const sheet = await openCartDrawer(page)
    await expect(sheet.getByTestId('upsell-item')).toHaveCount(3)
    await sheet.getByTestId('upsell-add').first().click()
    await expect(sheet.getByTestId('cart-line')).toHaveCount(2)
    await expect(page.getByTestId('cart-count')).toHaveText('2')
  })
})
