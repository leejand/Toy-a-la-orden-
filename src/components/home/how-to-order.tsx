import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { TLink } from '@/components/fx/page-transition'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { greetingMessage, whatsappUrl } from '@/lib/whatsapp'

const steps = [
  {
    n: '01',
    title: 'Elige tus juguetes',
    text: 'Explora el catálogo y toca "¡Lo quiero!" en tus favoritos.',
    img: '/brand/boxy/sorprendido.webp',
  },
  {
    n: '02',
    title: 'Revisa tu caja',
    text: 'Ajusta cantidades y cuéntanos cómo quieres recibir tu pedido.',
    img: '/brand/boxy/enamorado.webp',
  },
  {
    n: '03',
    title: 'Envíalo por WhatsApp',
    text: 'Te llega el pedido listo para enviar. ¡Te respondemos a la orden!',
    img: '/brand/boxy/celebrando.webp',
  },
]

export function HowToOrder() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  return (
    <section ref={ref} id="como-pedir" data-boxy-pose="celebrando" data-boxy-say="¡Así de fácil!" aria-labelledby="como-pedir-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col gap-3 md:mb-20">
          <p data-reveal className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">
            Así de fácil
          </p>
          <h2 id="como-pedir-title" data-reveal="0.05" className="font-display text-5xl leading-none text-white md:text-7xl">
            ¿Cómo pedir?
          </h2>
        </div>

        <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.n} data-reveal={i * 0.12} className="border-t-2 border-white/25 pt-6">
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-6xl leading-none text-amarillo md:text-7xl">{s.n}</span>
                <img src={s.img} alt="" loading="lazy" className="h-24 w-auto animate-bob md:h-28" style={{ animationDelay: `${i * -0.5}s` }} />
              </div>
              <h3 className="mt-6 font-display text-2xl text-white">{s.title}</h3>
              <p className="mt-2 text-lg text-white">{s.text}</p>
            </li>
          ))}
        </ol>

        <div data-reveal className="mt-20 flex flex-wrap items-center gap-4">
          <TLink to="/catalogo" className="btn-toy h-14 px-8 text-lg">
            Empezar a elegir <ArrowRight className="size-5" />
          </TLink>
          <a href={whatsappUrl(greetingMessage)} target="_blank" rel="noopener noreferrer" className="btn-line text-sm">
            <WhatsAppIcon className="size-5" /> Tengo una pregunta
          </a>
        </div>
      </div>
    </section>
  )
}
