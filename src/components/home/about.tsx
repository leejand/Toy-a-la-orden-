import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BadgeCheck, HeartHandshake, Rocket, Shuffle, Sparkles, Tag, Truck, type LucideIcon } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { Burst, Cloud, Confetti, Sparkle, Squiggle, StarSticker } from '@/components/fx/decor'
import { greetingMessage, whatsappUrl } from '@/lib/whatsapp'

export const boxyPoses = [
  { src: '/brand/boxy/principal.webp', name: 'Boxy', mood: '¡Hola! Soy Boxy, a la orden.', bg: '#FDD501' },
  { src: '/brand/boxy/guino.webp', name: 'Buena onda', mood: 'Saludos, tips y mucha diversión.', bg: '#92C918' },
  { src: '/brand/boxy/sorprendido.webp', name: 'Sorprendido', mood: '¡Llegaron novedades!', bg: '#FCF3E6' },
  { src: '/brand/boxy/enamorado.webp', name: 'Enamorado', mood: 'Peluches y regalos con amor.', bg: '#FF8FB1' },
  { src: '/brand/boxy/cool.webp', name: 'Cool', mood: 'Ofertas exclusivas y productos top.', bg: '#7023B8' },
  { src: '/brand/boxy/gamer.webp', name: 'Gamer', mood: 'Videojuegos y tecnología.', bg: '#E1760A' },
  { src: '/brand/boxy/celebrando.webp', name: 'Celebrando', mood: '¡Cumpleaños y fechas especiales!', bg: '#D50423' },
] as const

/** Lo que prometemos a cada cliente */
const personality = [
  { title: 'Calidad', text: 'Juguetes que elegimos con cuidado para que duren y diviertan.', icon: BadgeCheck, color: '#FDD501' },
  { title: 'Mejor precio', text: 'Precios justos para que regalar sea fácil.', icon: Tag, color: '#FF8FB1' },
  { title: 'Envíos seguros', text: 'Tu pedido llega bien empacado hasta tu casa en Bogotá.', icon: Truck, color: '#92C918' },
  { title: 'A la orden', text: 'Te atendemos de cerca por WhatsApp, todos los días.', icon: HeartHandshake, color: '#E1760A' },
]

/**
 * Boxy cambia de pose sobre un estallido del color de la pose. Todas las poses van en el mismo
 * marco cuadrado (object-contain), así se ven del mismo tamaño aunque unas sean más altas que otras.
 */
function BoxyShow() {
  const [i, setI] = useState(0)
  const img = useRef<HTMLImageElement>(null)
  const pose = boxyPoses[i]

  const next = () => setI((n) => (n + 1) % boxyPoses.length)

  useEffect(() => {
    if (!img.current || prefersReducedMotion()) return
    const tween = gsap.fromTo(
      img.current,
      { scale: 0.4, rotate: -14, yPercent: 20 },
      { scale: 1, rotate: 0, yPercent: 0, duration: 0.9, ease: 'elastic.out(1,0.5)' },
    )
    return () => {
      tween.kill()
    }
  }, [i])

  return (
    <div data-reveal className="relative mx-auto w-full max-w-md">
      <div className="relative aspect-square">
        <Burst color={pose.bg} className="absolute inset-[4%] size-[92%] transition-[fill] duration-500 animate-spin-slow [animation-duration:40s]" />
        <Sparkle className="absolute top-[2%] left-[4%] w-[16%]" />
        <Sparkle className="absolute right-[2%] bottom-[14%] w-[14%] rotate-180" color="#FCF3E6" />
        <StarSticker className="absolute top-[8%] right-[8%] w-[11%] animate-wiggle" color="#FF8FB1" />
        {/* Marco fijo para todas las poses */}
        <div className="absolute inset-[18%]">
          <img
            ref={img}
            key={pose.src}
            src={pose.src}
            alt={`Boxy ${pose.name}`}
            className="size-full object-contain drop-shadow-[0_6px_0_rgba(21,24,55,0.35)]"
          />
        </div>
        {/* Nombre en etiqueta tipo sticker */}
        <span className="absolute bottom-[4%] left-1/2 -translate-x-1/2 -rotate-3 rounded-full border-[3px] border-tinta bg-white px-5 py-1.5 font-display text-xl whitespace-nowrap text-morado shadow-[0_4px_0_0_#151837] md:text-2xl">
          {pose.name}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold tracking-[0.2em] text-white tabular-nums">
          {i + 1}/{boxyPoses.length}
        </span>
        <p className="flex-1 text-center text-base text-white" aria-live="polite">
          <span className="sr-only">Boxy {pose.name}: </span>
          {pose.mood}
        </p>
        <button
          type="button"
          onClick={next}
          className="grid size-12 place-items-center rounded-full border-2 border-white text-white transition-[background-color,color,scale,rotate] duration-300 ease-[var(--ease-bounce)] hover:rotate-12 hover:scale-110 hover:border-amarillo hover:bg-amarillo hover:text-tinta active:scale-90"
          aria-label="Cambiar la pose de Boxy"
          data-testid="boxy-next"
        >
          <Shuffle className="size-5" strokeWidth={2.6} />
        </button>
      </div>
    </div>
  )
}

/** Tarjeta de texto con ícono en moneda de color: título corto + texto (jerarquía clara) */
function InfoCard({ icon: Icon, color, title, children, tilt = 0, reveal }: { icon: LucideIcon; color: string; title: string; children: ReactNode; tilt?: number; reveal?: number }) {
  return (
    <div
      data-reveal={reveal}
      className="sticker-card flex gap-4 bg-crema p-5 transition-transform duration-500 ease-[var(--ease-bounce)] hover:rotate-0 hover:-translate-y-1 md:p-6"
      style={{ rotate: `${tilt}deg` }}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-tinta shadow-[0_3px_0_0_#151837]" style={{ backgroundColor: color }}>
        <Icon className="size-6 text-tinta" aria-hidden strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-tight text-morado md:text-2xl">{title}</h3>
        <div className="mt-1.5 text-base leading-relaxed text-tinta md:text-[1.05rem]">{children}</div>
      </div>
    </div>
  )
}

/**
 * "¿Quiénes somos?": título y una línea de entrada; debajo, dividido en dos: Boxy animado (cambia
 * de pose) a un lado y tarjetas con la historia, la promesa, los valores y el porqué del nombre al otro.
 */
export function About() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  return (
    <section ref={ref} id="nosotros" data-boxy-pose="guino" data-boxy-say="¡Toy a la orden!" aria-labelledby="about-title" className="relative overflow-x-clip px-4 py-24 md:px-8 md:py-32">
      {/* Decoración (no interactiva) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Confetti className="absolute top-[3%] right-[4%] w-28 md:w-36" />
        <Confetti className="absolute bottom-[6%] left-[2%] w-24 rotate-90 opacity-80 md:w-32" />
        <div data-parallax="0.3" className="absolute top-[30%] -left-14 hidden w-48 opacity-90 lg:block">
          <Cloud className="w-full" />
        </div>
        <div data-spin="200" className="absolute top-[14%] left-[46%] hidden size-10 md:block">
          <StarSticker className="size-full" />
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl">
        {/* Encabezado: jerarquía clara (etiqueta → título → una sola línea de entrada) */}
        <div className="max-w-3xl">
          <p data-reveal className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">
            ¿Quiénes somos?
          </p>
          <h2 id="about-title" data-reveal="0.05" className="mt-4 font-display text-[clamp(2.25rem,9.5vw,3rem)] leading-[1.05] text-white md:text-6xl">
            Dos jóvenes, una juguetería{' '}
            <span className="relative inline-block whitespace-nowrap">
              a la orden
              <Squiggle className="absolute -bottom-[0.25em] left-0 h-[0.2em] w-full" />
            </span>
          </h2>
          <p data-reveal="0.1" className="mt-6 text-xl leading-relaxed text-white md:text-2xl">
            Emprendimos con una idea sencilla: que encontrar el juguete perfecto sea tan divertido como jugar con él.
          </p>
        </div>

        <div className="mt-14 grid items-start gap-12 md:mt-20 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14">
          {/* Imagen animada: queda fija mientras se leen las tarjetas */}
          <div className="md:sticky md:top-28">
            <BoxyShow />
          </div>

          <div className="relative flex flex-col gap-5 max-md:mt-12">
            {/* Bloqui (de la pandilla) se asoma sobre las tarjetas */}
            <img
              data-pop="0.2"
              src="/brand/pandilla/bloqui.webp"
              alt=""
              loading="lazy"
              className="pointer-events-none absolute -top-20 right-2 h-24 w-auto rotate-6 md:-top-24 md:h-28"
            />
            <InfoCard icon={Rocket} color="#FDD501" title="Nuestra historia" tilt={-1} reveal={0}>
              Somos dos jóvenes apasionados por el emprendimiento. <strong>Toy a la Orden</strong> es el reflejo de nuestra
              personalidad: alegre, divertida y siempre con ganas de jugar.
            </InfoCard>
            <InfoCard icon={HeartHandshake} color="#FF8FB1" title="Nuestra promesa" tilt={1} reveal={0.08}>
              Que comprar un juguete te dé confianza: productos de calidad al mejor precio, atención cercana por WhatsApp
              y envíos seguros en Bogotá.
            </InfoCard>

            {/* Valores en tarjetitas */}
            <ul className="grid grid-cols-2 gap-3 md:gap-4">
              {personality.map((p, i) => (
                <li key={p.title} data-reveal={0.12 + i * 0.05} className="sticker-card min-w-0 bg-white p-4">
                  <span className="grid size-9 place-items-center rounded-full border-2 border-tinta" style={{ backgroundColor: p.color }}>
                    <p.icon className="size-5 text-tinta" aria-hidden strokeWidth={2.4} />
                  </span>
                  <p className="mt-2 font-display text-lg leading-tight text-morado">{p.title}</p>
                  <p className="mt-1 text-sm leading-snug text-tinta md:text-[0.95rem]">{p.text}</p>
                </li>
              ))}
            </ul>

            <InfoCard icon={Sparkles} color="#92C918" title="¿Por qué «Toy a la Orden»?" tilt={-0.5} reveal={0.2}>
              <strong>"Toy"</strong> es juguete en inglés y suena a <em>"estoy"</em>. Y <strong>"a la orden"</strong> es como
              decimos en Colombia que estamos listos para atenderte, siempre con una sonrisa.
            </InfoCard>

            <div data-reveal="0.25">
              <a href={whatsappUrl(greetingMessage)} target="_blank" rel="noopener noreferrer" className="btn-toy h-13 px-6 text-base" data-variant="whatsapp">
                <WhatsAppIcon className="size-5" /> Escríbenos por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
