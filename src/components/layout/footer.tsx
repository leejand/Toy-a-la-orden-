import { useRef } from 'react'
import { Clock, MapPin, Phone, Truck } from 'lucide-react'
import { Rail } from '@/components/fx/rail'
import { RailDot, StarSticker } from '@/components/fx/decor'
import { TLink } from '@/components/fx/page-transition'
import { InstagramIcon, WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { useOffscreenPause } from '@/hooks/use-offscreen-pause'
import { site } from '@/config/site'
import { greetingMessage, whatsappUrl } from '@/lib/whatsapp'

const railWords = ['Tu juguete favorito', 'A la orden', 'Juguetería en Bogotá', 'Domicilios', 'Regalos envueltos']

export function Footer() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  useOffscreenPause(ref)

  return (
    <footer ref={ref} className="relative overflow-hidden">
      {/* Ticket con Boxy y cintas cruzadas (como el cierre de la referencia) */}
      <div className="relative flex min-h-[560px] items-center justify-center py-24 md:min-h-[640px]">
        <div className="absolute inset-x-[-10%] top-1/2 -translate-y-[10%] -rotate-[7deg]">
          <Rail speed={1.4} className="border-y-2 border-tinta bg-morado py-3">
            {railWords.map((w, i) => (
              <span key={w} className="flex items-center">
                <span className="font-display text-xl text-amarillo uppercase md:text-2xl">{w}</span>
                <RailDot kind={i % 2 ? 'crown' : 'star'} />
              </span>
            ))}
          </Rail>
        </div>
        <div className="absolute inset-x-[-10%] top-1/2 translate-y-[60%] rotate-[5deg]">
          <Rail speed={1.1} reverse className="border-y-2 border-tinta bg-amarillo py-3">
            {railWords.map((w, i) => (
              <span key={w} className="flex items-center">
                <span className="font-display text-xl text-tinta uppercase md:text-2xl">{w}</span>
                <RailDot kind={i % 2 ? 'star' : 'crown'} reverse />
              </span>
            ))}
          </Rail>
        </div>

        <div className="relative z-10 flex flex-col items-center" data-reveal>
          <img
            src="/brand/boxy/celebrando.webp"
            alt="Boxy celebrando"
            width={279}
            height={283}
            className="relative z-10 -mb-6 h-40 w-auto animate-bob md:h-52"
          />
          {/* Tamaño fluido: a 320px el texto a 30px hacía el ticket más ancho que la pantalla y se recortaba */}
          <div className="relative mx-4 -rotate-3 border-[4px] border-tinta bg-rojo px-6 py-6 text-center shadow-[0_10px_0_0_#151837] sm:px-8 md:px-14 md:py-8">
            <span className="absolute top-3 left-3 size-5 border-t-4 border-l-4 border-amarillo" aria-hidden />
            <span className="absolute top-3 right-3 size-5 border-t-4 border-r-4 border-amarillo" aria-hidden />
            <span className="absolute bottom-3 left-3 size-5 border-b-4 border-l-4 border-amarillo" aria-hidden />
            <span className="absolute right-3 bottom-3 size-5 border-r-4 border-b-4 border-amarillo" aria-hidden />
            <p className="font-display text-[clamp(1.2rem,6.3vw,1.875rem)] leading-none whitespace-nowrap text-amarillo md:text-5xl">¡Gracias por jugar</p>
            <p className="font-display text-[clamp(1.2rem,6.3vw,1.875rem)] leading-none whitespace-nowrap text-amarillo md:text-5xl">con nosotros!</p>
          </div>
          <StarSticker className="absolute -top-2 -left-10 size-12 animate-wiggle" />
        </div>
      </div>

      {/* Datos de contacto */}
      {/* Espacio abajo para que el botón flotante / barra de compra no tapen el pie (más el área segura) */}
      <div className="relative pb-[calc(6rem+env(safe-area-inset-bottom))] text-white md:pb-0">
        <div className="mx-auto max-w-7xl px-4 md:px-6" aria-hidden>
          <div className="rule" />
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-[1.1fr_1fr_1fr]">
          <div className="flex flex-col items-start gap-4 md:col-span-2 lg:col-span-1">
            <img
              src="/brand/logo/logo_color_transparente-320.webp"
              alt="Toy a la Orden"
              width={160}
              height={186}
              loading="lazy"
              className="w-40"
            />
            <p className="font-display text-2xl text-amarillo">{site.slogan}</p>
          </div>

          <div>
            <h2 className="mb-4 inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">Visítanos</h2>
            <ul className="space-y-3 text-lg">
              <li className="flex gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
                <span>
                  <span className="block text-base font-semibold">Recoge tu pedido en</span>
                  {site.address}
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
                {site.hours}
              </li>
              <li className="flex gap-3">
                <Truck className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
                {site.delivery}
              </li>
              <li className="flex gap-3">
                <Phone className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
                <a href={`tel:${site.phone}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline -mt-2.5">
                  Llámanos: {site.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">Escríbenos</h2>
            <div className="flex flex-col items-start gap-3">
              <a href={whatsappUrl(greetingMessage)} target="_blank" rel="noopener noreferrer" className="btn-line text-sm">
                <WhatsAppIcon className="size-5" />
                {site.whatsappDisplay}
              </a>
              <a
                href={whatsappUrl(greetingMessage, site.whatsappAltNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-line text-sm"
              >
                <WhatsAppIcon className="size-5" />
                {site.whatsappAltDisplay}
              </a>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="btn-line text-sm">
                <InstagramIcon className="size-5" />
                {site.instagramHandle}
              </a>
            </div>
            <nav aria-label="Pie de página" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-lg">
              <TLink to="/" className="inline-block min-w-11 py-2 underline-offset-4 hover:underline">
                Inicio
              </TLink>
              <TLink to="/catalogo" className="inline-block min-w-11 py-2 underline-offset-4 hover:underline">
                Catálogo
              </TLink>
              <TLink to="/carrito" className="inline-block min-w-11 py-2 underline-offset-4 hover:underline">
                Mi pedido
              </TLink>
            </nav>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="rule" />
        </div>
        <div>
          <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-white md:px-6" suppressHydrationWarning>
            © {new Date().getFullYear()} {site.name} · Juguetería en {site.city}. Hecho con mucha alegría.
          </p>
        </div>
      </div>
    </footer>
  )
}
