import { useRef, type CSSProperties } from 'react'
import { ArrowRight, Gift, Store, Truck } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { useOffscreenPause } from '@/hooks/use-offscreen-pause'
import { TLink } from '@/components/fx/page-transition'
import { Burst, Cloud, Confetti, Sparkle, Squiggle, StarSticker } from '@/components/fx/decor'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { greetingMessage, whatsappUrl } from '@/lib/whatsapp'
import { site } from '@/config/site'
import { cn } from '@/lib/utils'

const steps = [
  {
    n: '01',
    title: 'Elige tus juguetes',
    text: 'Explora el catálogo y toca "¡Lo quiero!" en tus favoritos.',
    img: '/brand/boxy/sorprendido.webp',
    color: '#FDD501',
    tilt: -2.5,
  },
  {
    n: '02',
    title: 'Revisa tu caja',
    text: 'Ajusta cantidades y cuéntanos cómo quieres recibir tu pedido.',
    img: '/brand/boxy/enamorado.webp',
    color: '#FF8FB1',
    tilt: 2,
  },
  {
    n: '03',
    title: 'Envíalo por WhatsApp',
    text: 'Te llega el pedido listo para enviar. ¡Te respondemos a la orden!',
    img: '/brand/boxy/celebrando.webp',
    color: '#92C918',
    tilt: -1.5,
  },
]

const perks = [
  { icon: Truck, text: site.delivery },
  { icon: Store, text: `Recoge en ${site.address.replace(/, Bogotá$/, '')}` },
  { icon: Gift, text: 'Lo envolvemos para regalo' },
]

/** Flecha punteada hecha a mano entre dos pasos (solo escritorio) */
function StepArrow({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 120 60" aria-hidden className={className} style={flip ? { scale: '1 -1' } : undefined}>
      <path d="M6 44 C34 6 78 6 104 30" fill="none" stroke="#FCF3E6" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
      <path d="M92 18 L108 33 L88 38" fill="none" stroke="#FCF3E6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * "¿Cómo pedir?": tres pasos en tarjetas tipo sticker (número en moneda amarilla, Boxy saliendo
 * de un estallido de color) unidas por flechas punteadas, con decoración del manual de marca.
 */
export function HowToOrder() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  useOffscreenPause(ref)
  return (
    <section
      ref={ref}
      id="como-pedir"
      data-boxy-pose="celebrando"
      data-boxy-say="¡Así de fácil!"
      aria-labelledby="como-pedir-title"
      className="relative overflow-x-clip px-4 py-24 md:px-8 md:py-32"
    >
      {/* Decoración (no interactiva) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Confetti className="absolute top-[4%] right-[6%] w-28 md:w-40" />
        <Confetti className="absolute right-[34%] bottom-[2%] hidden w-28 -rotate-45 opacity-80 md:block" />
        <div data-parallax="0.3" className="absolute top-[16%] -right-10 hidden w-48 opacity-90 md:block">
          <Cloud className="w-full" />
        </div>
        <div data-spin="220" className="absolute top-[10%] left-[48%] hidden size-12 md:block">
          <StarSticker className="size-full" color="#FF8FB1" />
        </div>
        <div data-spin="-180" className="absolute bottom-[18%] left-[3%] size-9 md:size-11">
          <StarSticker className="size-full" color="#92C918" />
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col gap-3 md:mb-20">
          <p data-reveal className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">
            Así de fácil
          </p>
          <h2 id="como-pedir-title" data-reveal="0.05" className="font-display text-5xl leading-none text-white md:text-7xl">
            ¿Cómo{' '}
            <span className="relative inline-block">
              pedir?
              <Squiggle className="absolute -bottom-[0.3em] left-0 h-[0.22em] w-full" />
              <Sparkle className="absolute -top-[0.45em] -right-[0.55em] w-[0.6em]" />
            </span>
          </h2>
          <p data-reveal="0.1" className="mt-4 max-w-md text-lg text-white">
            Sin registros ni complicaciones: armas tu caja aquí y la confirmamos contigo por WhatsApp.
          </p>
        </div>

        <ol className="relative grid gap-14 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li
              key={s.n}
              data-reveal={i * 0.12}
              className="relative"
              style={{ '--tilt': `${s.tilt}deg` } as CSSProperties}
            >
              <div className="group sticker-card relative flex h-full rotate-[var(--tilt)] flex-col bg-crema px-6 pt-20 pb-7 transition-transform duration-500 ease-[var(--ease-bounce)] hover:rotate-0 hover:-translate-y-1.5">
                {/* Boxy saliendo de un estallido del color del paso */}
                <div className="absolute -top-14 right-3 size-32 md:size-36">
                  <Burst color={s.color} className="absolute inset-0 size-full transition-[rotate,scale] duration-700 ease-[var(--ease-bounce)] group-hover:scale-110 group-hover:rotate-[30deg]" />
                  <img
                    src={s.img}
                    alt=""
                    loading="lazy"
                    className="absolute inset-[12%] size-[76%] animate-bob object-contain drop-shadow-[0_4px_0_rgba(21,24,55,0.35)]"
                    style={{ animationDelay: `${i * -0.5}s` }}
                  />
                </div>
                {/* Número en moneda amarilla */}
                <span className="absolute -top-6 left-5 grid size-16 place-items-center rounded-full border-[3px] border-tinta bg-amarillo font-display text-2xl text-tinta shadow-[0_4px_0_0_#151837]">
                  {s.n}
                </span>
                <h3 className="font-display text-2xl text-morado">{s.title}</h3>
                <p className="mt-2 text-lg text-tinta">{s.text}</p>
              </div>
              {i < steps.length - 1 && (
                <StepArrow flip={i % 2 === 1} className="absolute top-1/2 -right-11 z-10 hidden w-16 -translate-y-1/2 md:block lg:-right-12 lg:w-20" />
              )}
            </li>
          ))}
        </ol>

        {/* Pastillas de confianza */}
        <ul data-reveal className="mt-14 flex flex-wrap gap-3">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="inline-flex items-center gap-2 rounded-full border-2 border-white/60 bg-white/10 px-4 py-2 text-base font-semibold text-white">
              <Icon className="size-5 text-amarillo" aria-hidden /> {text}
            </li>
          ))}
        </ul>

        <div data-reveal className="relative mt-10 flex flex-wrap items-center gap-4">
          <TLink to="/catalogo" className="btn-toy h-14 px-8 text-lg">
            Empezar a elegir <ArrowRight className="size-5" />
          </TLink>
          <a href={whatsappUrl(greetingMessage)} target="_blank" rel="noopener noreferrer" className="btn-line text-sm">
            <WhatsAppIcon className="size-5" /> Tengo una pregunta
          </a>
          {/* Dino Tito (de la pandilla) anima a empezar */}
          <img
            data-pop="0.3"
            src="/brand/pandilla/dino_tito-300.webp"
            alt=""
            width={300}
            height={313}
            decoding="async"
            loading="lazy"
            className={cn('pointer-events-none absolute -top-16 right-0 hidden h-36 w-auto -rotate-6 md:block lg:right-10')}
          />
        </div>
      </div>
    </section>
  )
}
