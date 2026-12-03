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
        className="surface-light w-full gap-0 border-l-[3px] border-tinta bg-crema text-tinta p-0 sm:max-w-md [&>button]:top-5 [&>button]:right-5 [&>button]:grid [&>button]:size-10 [&>button]:place-items-center [&>button]:rounded-full [&>button]:border-[3px] [&>button]:border-tinta [&>button]:bg-white [&>button]:opacity-100 [&>button>svg]:size-5"
      >
        <SheetHeader className="bg-pelota relative overflow-hidden border-b-[3px] border-tinta px-5 pt-5 pb-4">
          <div className="flex items-end gap-3">
            <img src="/brand/boxy/celebrando.webp" alt="" className="-mb-4 h-20 w-auto animate-bob" />
            <div>
              <SheetTitle className="title-logo-sm text-3xl text-amarillo">Tu pedido</SheetTitle>
              <SheetDescription className="text-base font-medium text-white/90">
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
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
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
            <div className="space-y-3 border-t-[3px] border-tinta bg-white px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-semibold">Total</span>
                <span className="font-display text-3xl text-morado" data-testid="cart-total">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="text-sm text-tinta/75">El valor del domicilio se confirma por WhatsApp.</p>
              <TLink
                to="/carrito"
                className="btn-toy h-14 w-full text-lg"
                onClick={() => cart.close()}
                data-testid="checkout-link"
              >
                Finalizar pedido
              </TLink>
              <a
                href={whatsappUrl(buildOrderMessage(items, total))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-toy h-12 w-full text-base"
                data-variant="whatsapp"
              >
                <WhatsAppIcon className="size-5" />
                Pedir rápido por WhatsApp
              </a>
              <p className="text-center text-xs text-tinta/75">El pedido rápido va sin datos de entrega: los acordamos por chat.</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
