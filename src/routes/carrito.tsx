import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, Trash2 } from 'lucide-react'
import { TLink } from '@/components/fx/page-transition'
import { useSmoothScroll } from '@/components/fx/smooth-scroll'
import { QtyStepper } from '@/components/shop/qty-stepper'
import { ProductVisual } from '@/components/shop/product-visual'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { CartUpsells } from '@/components/shop/cart-upsells'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cart, useCart } from '@/lib/cart'
import { checkoutDefaults, checkoutSchema, deliveryOptions, type CheckoutValues } from '@/lib/checkout-schema'
import { buildOrderMessage, orderPhone, whatsappUrl } from '@/lib/whatsapp'
import { formatPrice, getCategory } from '@/data/catalog'
import { site } from '@/config/site'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/carrito')({
  head: () => ({
    meta: [
      { title: `Mi pedido · ${site.name}` },
      { name: 'description', content: 'Revisa tu caja de juguetes y envía tu pedido por WhatsApp.' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: CartPage,
})

const CUSTOMER_KEY = 'toy-a-la-orden:customer:v1'

const fieldClass =
  'h-13 rounded-2xl border-[3px] border-tinta bg-white px-4 text-lg text-tinta shadow-[0_3px_0_0_#151837] placeholder:text-tinta/40 md:text-lg focus-visible:ring-4 focus-visible:ring-pelota/40 focus-visible:border-tinta aria-invalid:border-rojo aria-invalid:ring-rojo/20'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-2 inline-block rounded-lg bg-rojo px-2.5 py-1 text-base font-semibold text-white">
      {message}
    </p>
  )
}

function CartPage() {
  const { items, total, count, hydrated } = useCart()
  // Datos con los que se envió el pedido: el enlace se arma con la caja actual (si luego suma algo, el enlace se actualiza)
  const [sent, setSent] = useState<CheckoutValues | null>(null)
  const sentUrl = useMemo(() => (sent && items.length > 0 ? whatsappUrl(buildOrderMessage(items, total, sent), orderPhone(sent)) : null), [sent, items, total])
  const showReady = sentUrl !== null
  const readyTitle = useRef<HTMLHeadingElement>(null)
  const { lenis } = useSmoothScroll()

  // Lleva la confirmación a la vista y le da el foco (el formulario largo desaparece y la página se acorta:
  // Lenis debe recalcular su alto antes de desplazarse, si no se queda con el límite viejo)
  useEffect(() => {
    if (!showReady) return
    const frame = requestAnimationFrame(() => {
      const target = readyTitle.current
      if (!target) return
      if (lenis) {
        lenis.resize()
        lenis.scrollTo(target, { offset: -160, force: true })
      } else target.scrollIntoView({ block: 'center' })
      target.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [showReady, lenis])

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: checkoutDefaults,
    mode: 'onTouched',
  })
  const { register, handleSubmit, control, watch, formState, reset } = form
  const delivery = watch('delivery')

  // Recuerda los datos del cliente para la próxima compra
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? 'null')
      const parsed = checkoutSchema.safeParse({ ...checkoutDefaults, ...saved, notes: '', giftWrap: false })
      if (saved && parsed.success) reset(parsed.data)
      else if (saved) reset({ ...checkoutDefaults, name: String(saved.name ?? '').slice(0, 60) })
    } catch {
      /* ignore */
    }
  }, [reset])

  const onSubmit = (values: CheckoutValues) => {
    const url = whatsappUrl(buildOrderMessage(items, total, values), orderPhone(values))
    try {
      const { name, phone, delivery: d, address, neighborhood, store } = values
      window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, delivery: d, address, neighborhood, store }))
    } catch {
      /* ignore */
    }
    setSent(values)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (!hydrated) {
    return <div className="min-h-screen" aria-busy="true" />
  }

  return (
    <>
      <section className="px-4 pt-28 pb-8 sm:pt-32 md:px-8 md:pt-40 md:pb-12 short-land:pt-24">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-6">
          <div>
            <TLink to="/catalogo" className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-white hover:underline">
              <ArrowLeft className="size-5" /> Seguir eligiendo
            </TLink>
            <h1 className="title-logo mt-3 text-[clamp(3rem,15vw,3.75rem)] md:text-8xl">Mi pedido</h1>
            <p className="mt-3 text-lg text-white md:text-xl">
              {count === 0 ? 'Tu caja está vacía por ahora.' : `${count} juguete${count === 1 ? '' : 's'} en tu caja`}
            </p>
          </div>
          <img src="/brand/boxy/enamorado.webp" alt="" className="hidden h-44 w-auto animate-bob md:block" />
        </div>
      </section>

      <section className="px-4 pt-6 pb-24 md:px-8">
        {items.length === 0 && !sentUrl ? (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-10 text-center" data-testid="empty-cart">
            <img src="/brand/boxy/sorprendido.webp" alt="" className="h-44 w-auto animate-float" />
            <h2 className="font-display text-4xl text-amarillo">¡Tu caja está vacía!</h2>
            <p className="text-xl text-white">Explora el catálogo y elige los juguetes que quieras. Boxy te los tiene a la orden.</p>
            <TLink to="/catalogo" className="btn-toy h-16 px-9 text-xl">
              Ver catálogo
            </TLink>
          </div>
        ) : sentUrl ? (
          <div className="glass-card mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center" data-testid="order-ready">
            <img src="/brand/boxy/celebrando.webp" alt="" className="h-40 w-auto animate-bob" />
            <h2 ref={readyTitle} tabIndex={-1} className="font-display text-4xl text-white outline-none">
              ¡Tu pedido está listo!
            </h2>
            <p className="text-lg text-white">
              Abrimos WhatsApp con tu pedido. Si no se abrió, toca el botón para enviarlo. Te responderemos a la orden.
            </p>
            <a
              href={sentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-toy h-16 px-8 text-xl"
              data-variant="whatsapp"
              data-testid="whatsapp-link"
            >
              <WhatsAppIcon className="size-6" /> Enviar por WhatsApp
            </a>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="btn-toy h-12 px-6 text-base"
                data-variant="glass"
                onClick={() => {
                  cart.clear()
                  setSent(null)
                }}
              >
                <Check className="size-5" /> Ya lo envié, vaciar mi caja
              </button>
              <button type="button" className="h-12 px-4 text-base font-semibold underline-offset-4 hover:underline" onClick={() => setSent(null)}>
                Editar pedido
              </button>
            </div>
          </div>
        ) : (
          // minmax(0, …): sin él la columna de la lista crecía con su contenido y aplastaba el formulario a 1024px
          <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
            {/* En móvil: lista → formulario → sugerencias (el botón de enviar queda más cerca); en escritorio las sugerencias van bajo la lista */}
            {/* Lista */}
            <div className="min-w-0">
              {/* @container: cada línea se acomoda según el ancho de la lista, no del viewport.
                  Angosta: foto + nombre + basura arriba y cantidad + subtotal abajo. Ancha: todo en una fila. */}
              <ul className="@container space-y-4" aria-label="Juguetes en tu pedido">
                {items.map(({ key, product, qty, lineTotal, variant, label }) => (
                  <li
                    key={key}
                    className="glass-card grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 p-3 @lg:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] @lg:gap-x-4 @lg:p-4"
                    data-testid="cart-page-line"
                  >
                    <TLink
                      to="/catalogo/$slug"
                      params={{ slug: product.slug }}
                      className="size-20 shrink-0 overflow-hidden rounded-2xl border-[3px] border-tinta bg-white @lg:size-24"
                      aria-label={`Ver ${product.name}`}
                    >
                      <ProductVisual product={product} sizes="96px" alt="" />
                    </TLink>
                    <div className="min-w-0">
                      <p className="font-display text-lg leading-tight break-words text-white @lg:text-xl">{product.name}</p>
                      {variant && product.variants && (
                        <p className="text-base font-semibold text-white">
                          {product.variants.label}: {variant}
                        </p>
                      )}
                      <p className="text-base text-white/90">
                        {formatPrice(product.price)} c/u · {getCategory(product.category)?.short}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => cart.remove(key)}
                      className="-mt-1 -mr-1 grid size-11 place-items-center self-start rounded-full text-white hover:bg-rojo @lg:order-last @lg:m-0 @lg:self-center"
                      aria-label={`Quitar ${label} del pedido`}
                    >
                      <Trash2 className="size-5" />
                    </button>
                    <div className="col-span-3 flex items-center justify-between gap-3 @lg:contents">
                      <QtyStepper value={qty} label={label} onChange={(n) => cart.setQty(key, n)} />
                      <p className="text-right font-display text-lg whitespace-nowrap @sm:text-xl @lg:min-w-28">{formatPrice(lineTotal)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 rounded-[24px] border-[3px] border-tinta bg-amarillo px-5 py-4 shadow-[0_6px_0_0_#151837] sm:px-6 sm:py-5">
                <span className="font-display text-2xl text-tinta">Total</span>
                <span className="font-display text-[clamp(1.75rem,9vw,2.25rem)] whitespace-nowrap text-morado" data-testid="cart-page-total">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="mt-3 text-base text-white">* El valor del domicilio y la disponibilidad se confirman por WhatsApp.</p>
            </div>

            {/* Formulario */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              // @container: los radios y la dirección van en 2 columnas solo si el formulario es ancho.
              // Sticky solo en pantallas altas: con ~1000px de formulario, en 1440×900 o 1024×768 el botón de enviar quedaba fuera de la pantalla.
              className="@container glass-card min-w-0 space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 p-5 sm:p-6 md:p-8 [@media(min-width:1024px)_and_(min-height:1100px)]:sticky [@media(min-width:1024px)_and_(min-height:1100px)]:top-24"
              aria-labelledby="checkout-title"
              data-testid="checkout-form"
            >
              <div className="flex items-center gap-3">
                <img src="/brand/boxy/guino.webp" alt="" className="h-16 w-auto" />
                <h2 id="checkout-title" className="font-display text-3xl text-white">
                  Tus datos
                </h2>
              </div>

              <div>
                <Label htmlFor="name" className="mb-2 text-lg font-semibold">
                  Nombre *
                </Label>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder="¿Cómo te llamas?"
                  className={fieldClass}
                  aria-invalid={!!formState.errors.name}
                  aria-describedby={formState.errors.name ? 'name-error' : undefined}
                  maxLength={60}
                  {...register('name')}
                />
                <FieldError id="name-error" message={formState.errors.name?.message} />
              </div>

              <div>
                <Label htmlFor="phone" className="mb-2 text-lg font-semibold">
                  Teléfono <span className="font-normal text-white/85">(opcional)</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Ej: 300 123 4567"
                  className={fieldClass}
                  aria-invalid={!!formState.errors.phone}
                  aria-describedby={formState.errors.phone ? 'phone-error' : undefined}
                  maxLength={20}
                  {...register('phone')}
                />
                <FieldError id="phone-error" message={formState.errors.phone?.message} />
              </div>

              <fieldset>
                <legend className="mb-2 text-lg font-semibold">¿Cómo lo recibes? *</legend>
                <Controller
                  control={control}
                  name="delivery"
                  render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 @md:grid-cols-2">
                      {deliveryOptions.map((o) => (
                        <Label
                          key={o.value}
                          htmlFor={`delivery-${o.value}`}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-2xl border-[3px] p-4 transition-[background-color,translate] duration-200 hover:-translate-y-0.5',
                            field.value === o.value ? 'border-tinta bg-amarillo text-tinta shadow-[0_4px_0_0_#151837]' : 'border-white/70 bg-white/15 text-white',
                          )}
                        >
                          <RadioGroupItem id={`delivery-${o.value}`} value={o.value} className="mt-1 size-5 border-[3px] border-current text-current" />
                          <span>
                            <span className="block text-lg font-semibold">{o.label}</span>
                            <span className="block text-sm font-normal opacity-85">{o.hint}</span>
                          </span>
                        </Label>
                      ))}
                    </RadioGroup>
                  )}
                />
              </fieldset>

              {/* Recoger: hay que elegir la sede (cada una con su WhatsApp) */}
              {delivery === 'recoger' && (
                <fieldset className="animate-in fade-in slide-in-from-top-2" aria-describedby={formState.errors.store ? 'store-error' : undefined}>
                  <legend className="mb-2 text-lg font-semibold">¿En qué sede lo recoges? *</legend>
                  <Controller
                    control={control}
                    name="store"
                    render={({ field }) => (
                      <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 @md:grid-cols-2" aria-invalid={!!formState.errors.store}>
                        {site.stores.map((st) => (
                          <Label
                            key={st.id}
                            htmlFor={`store-${st.id}`}
                            className={cn(
                              'flex cursor-pointer items-start gap-3 rounded-2xl border-[3px] p-4 transition-[background-color,translate] duration-200 hover:-translate-y-0.5',
                              field.value === st.id ? 'border-tinta bg-amarillo text-tinta shadow-[0_4px_0_0_#151837]' : 'bg-white/15 text-white',
                              field.value !== st.id && (formState.errors.store ? 'border-rojo' : 'border-white/70'),
                            )}
                          >
                            <RadioGroupItem id={`store-${st.id}`} value={st.id} className="mt-1 size-5 border-[3px] border-current text-current" />
                            <span>
                              <span className="block text-lg font-semibold">Sede {st.name}</span>
                              <span className="block text-sm font-normal opacity-85">{st.address}</span>
                              <span className="block text-sm font-normal opacity-85">WhatsApp {st.phoneDisplay}</span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  />
                  <FieldError id="store-error" message={formState.errors.store?.message} />
                </fieldset>
              )}

              {delivery === 'domicilio' && (
                <div className="grid gap-5 animate-in fade-in slide-in-from-top-2 @md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <Label htmlFor="address" className="mb-2 text-lg font-semibold">
                      Dirección *
                    </Label>
                    <Input
                      id="address"
                      autoComplete="street-address"
                      placeholder="Ej: Calle 123 # 45-67, apto 801"
                      className={fieldClass}
                      aria-invalid={!!formState.errors.address}
                      aria-describedby={formState.errors.address ? 'address-error' : undefined}
                      maxLength={120}
                      {...register('address')}
                    />
                    <FieldError id="address-error" message={formState.errors.address?.message} />
                  </div>
                  <div>
                    <Label htmlFor="neighborhood" className="mb-2 text-lg font-semibold">
                      Barrio
                    </Label>
                    <Input
                      id="neighborhood"
                      placeholder="Ej: Chapinero"
                      className={fieldClass}
                      aria-invalid={!!formState.errors.neighborhood}
                      aria-describedby={formState.errors.neighborhood ? 'neighborhood-error' : undefined}
                      maxLength={60}
                      {...register('neighborhood')}
                    />
                    <FieldError id="neighborhood-error" message={formState.errors.neighborhood?.message} />
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-[3px] border-dashed border-white/60 bg-white/10 p-4 text-lg font-semibold">
                <input type="checkbox" className="size-6 accent-morado" {...register('giftWrap')} />
                🎁 Envolver para regalo
              </label>

              <div>
                <Label htmlFor="notes" className="mb-2 text-lg font-semibold">
                  Notas <span className="font-normal text-white/85">(opcional)</span>
                </Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="Ej: es para un cumpleaños, ¿lo pueden entregar el sábado?"
                  className={cn(fieldClass, 'h-auto min-h-24 py-3')}
                  aria-invalid={!!formState.errors.notes}
                  aria-describedby={formState.errors.notes ? 'notes-error' : undefined}
                  maxLength={300}
                  {...register('notes')}
                />
                <FieldError id="notes-error" message={formState.errors.notes?.message} />
              </div>

              <button type="submit" className="btn-toy h-16 w-full px-4 text-lg sm:text-xl" data-variant="whatsapp" data-testid="send-order">
                <WhatsAppIcon className="size-6" /> Enviar por WhatsApp
              </button>
              <p className="text-center text-sm text-white/90">Se abrirá WhatsApp con tu pedido listo para enviar.</p>
            </form>

            <CartUpsells cartProducts={items.map((i) => i.product)} className="mt-0 min-w-0 lg:col-start-1 lg:row-start-2" />
          </div>
        )}
      </section>
    </>
  )
}
