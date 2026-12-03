import { useEffect, useRef } from 'react'
import { Trash2 } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { TLink } from '@/components/fx/page-transition'
import { useSmoothScroll } from '@/components/fx/smooth-scroll'
import { QtyStepper } from './qty-stepper'
import { ProductVisual } from './product-visual'
import { cart, useCart } from '@/lib/cart'
import { formatPrice } from '@/data/catalog'
import { buildOrderMessage, whatsappUrl } from '@/lib/whatsapp'
import { WhatsAppIcon } from './whatsapp-icon'
import { CartUpsells } from './cart-upsells'

export function CartSheet() {
  const { items, count, total, open } = useCart()
  const { lockScroll } = useSmoothScroll()

  // Recordamos qué abrió el cajón para devolverle el foco al cerrarlo
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => {
    lockScroll('cart', open)
    if (open) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }, [open, lockScroll])

  return (
    <Sheet open={open} onOpenChange={cart.setOpen}>
      <SheetContent
        side="right"
        data-lenis-prevent
        data-testid="cart-sheet"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          const prev = opener.current
          const target =
            prev && prev.isConnected && prev !== document.body
              ? prev
              : document.querySelector<HTMLElement>('[data-testid=open-cart]')
          target?.focus({ preventScroll: true })
        }}
        // En celular horizontal (pantalla baja) todo el cajón se desplaza junto: con la lista y el pie fijos
        // al lienzo apenas quedaban ~30px para ver los juguetes
        className="surface-light w-full gap-0 border-l-[3px] border-tinta bg-crema text-tinta p-0 short-land:overflow-y-auto short-land:overscroll-contain sm:max-w-md [&>button]:top-[max(1.25rem,env(safe-area-inset-top))] [&>button]:right-[max(1.25rem,env(safe-area-inset-right))] [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:rounded-full [&>button]:border-[3px] [&>button]:border-tinta [&>button]:bg-white [&>button]:opacity-100 [&>button>svg]:size-5"
      >
        {/* pr: el título no queda debajo del botón de cerrar en 320px */}
        <SheetHeader className="bg-pelota relative shrink-0 overflow-hidden border-b-[3px] border-tinta pt-[max(1.25rem,env(safe-area-inset-top))] pr-16 pb-4 pl-5 short-land:pt-3 short-land:pb-3">
          <div className="flex items-end gap-3">
            <img src="/brand/boxy/celebrando.webp" alt="" className="-mb-4 h-16 w-auto shrink-0 animate-bob sm:h-20 short-land:h-14" />
            <div className="min-w-0">
              <SheetTitle className="title-logo-sm text-[clamp(1.6rem,8.5vw,1.875rem)] whitespace-nowrap text-amarillo">Tu pedido</SheetTitle>
              <SheetDescription className="text-sm font-medium text-white sm:text-base">
                {count === 0 ? 'Tu caja de juguetes está vacía' : `${count} juguete${count === 1 ? '' : 's'} en tu caja`}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <img src="/brand/boxy/sorprendido.webp" alt="" className="h-36 w-auto animate-float" />
            <p className="font-display text-2xl text-morado">¡Aún no hay juguetes!</p>
            <p className="text-lg text-tinta/80">Explora el catálogo y elige tus favoritos. Boxy te espera a la orden.</p>
            <TLink to="/catalogo" className="btn-toy h-13 px-7 text-lg" data-variant="morado" onClick={() => cart.close()}>
              Ver catálogo
            </TLink>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 short-land:flex-none short-land:overflow-visible">
              <ul className="space-y-3" aria-label="Juguetes en tu pedido">
                {items.map(({ key, product, qty, lineTotal, variant, label }) => (
                  <li
                    key={key}
                    className="sticker-card flex items-center gap-3 p-3 animate-in fade-in slide-in-from-right-4"
                    data-testid="cart-line"
                  >
                    <div
                      className="size-20 shrink-0 overflow-hidden rounded-2xl border-[3px] border-tinta bg-white"
                    >
                      <ProductVisual product={product} sizes="80px" alt="" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-display text-lg leading-tight text-morado">{product.name}</p>
                      {variant && product.variants && (
                        <p className="text-sm font-semibold text-tinta">
                          {product.variants.label}: {variant}
                        </p>
                      )}
                      <p className="text-sm text-tinta/75">
                        {formatPrice(product.price)} c/u · <span className="font-semibold text-tinta">{formatPrice(lineTotal)}</span>
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <QtyStepper size="sm" value={qty} label={label} onChange={(n) => cart.setQty(key, n)} />
                        <button
                          type="button"
                          onClick={() => cart.remove(key)}
                          className="grid size-11 shrink-0 place-items-center rounded-full text-rojo transition-colors hover:bg-rojo/10"
                          aria-label={`Quitar ${label} del pedido`}
                        >
                          <Trash2 className="size-5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <CartUpsells cartProducts={items.map((i) => i.product)} compact />
            </div>
            {/* Pie compacto: en celulares bajos (320×640) dejaba poco espacio para la lista */}
            <div className="shrink-0 space-y-2.5 border-t-[3px] border-tinta bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:space-y-3 sm:px-5 sm:pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-semibold">Total</span>
                <span className="font-display text-3xl text-morado" data-testid="cart-total">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="text-sm text-tinta/75">El valor del domicilio se confirma por WhatsApp.</p>
              <TLink
                to="/carrito"
                className="btn-toy h-13 w-full text-lg sm:h-14"
                onClick={() => cart.close()}
                data-testid="checkout-link"
              >
                Finalizar pedido
              </TLink>
              {/* Una sola acción principal; el pedido rápido (sin datos de entrega) queda como enlace secundario */}
              <a
                href={whatsappUrl(buildOrderMessage(items, total))}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-auto flex min-h-11 w-fit items-center gap-2 rounded-full px-3 text-base font-semibold text-tinta underline underline-offset-4 hover:bg-tinta/5"
                aria-label="Pedir rápido por WhatsApp (los datos de entrega los acordamos por chat)"
              >
                <WhatsAppIcon className="size-5 text-[#1FAF38]" />o pídelo rápido por WhatsApp
              </a>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
