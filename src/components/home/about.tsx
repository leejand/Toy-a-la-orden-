import { useEffect, useRef, useState } from 'react'
import { Shuffle } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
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
  { title: 'Calidad', text: 'Juguetes que elegimos con cuidado para que duren y diviertan.' },
  { title: 'Mejor precio', text: 'Precios justos para que regalar sea fácil.' },
  { title: 'Envíos seguros', text: 'Tu pedido llega bien empacado hasta tu casa en Bogotá.' },
  { title: 'A la orden', text: 'Te atendemos de cerca por WhatsApp, todos los días.' },
]

/** Boxy cambia de pose sobre un círculo de color (sin marco ni tarjeta) */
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
      <div className="relative grid aspect-square place-items-center">
        <span
          aria-hidden
          className="absolute inset-[6%] rounded-full transition-colors duration-500"
          style={{ backgroundColor: pose.bg }}
        />
        <img
          ref={img}
          key={pose.src}
          src={pose.src}
          alt={`Boxy ${pose.name}`}
          className="relative h-[70%] w-auto"
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-4">
        <span className="text-sm font-bold tracking-[0.2em] text-white tabular-nums">
          {i + 1}/{boxyPoses.length}
        </span>
        <p className="flex-1 text-center" aria-live="polite">
          <span className="block font-display text-2xl text-amarillo">{pose.name}</span>
          <span className="block text-base text-white">{pose.mood}</span>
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

export function About() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  return (
    <section ref={ref} id="nosotros" data-boxy-pose="guino" data-boxy-say="¡Toy a la orden!" aria-labelledby="about-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2 md:gap-20">
        <BoxyShow />

        <div>
          <p data-reveal className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">
            ¿Quiénes somos?
          </p>
          <h2 id="about-title" data-reveal="0.05" className="mt-4 font-display text-[clamp(2.5rem,12vw,3rem)] leading-[1.02] text-white md:text-6xl">
            Dos jóvenes, una juguetería a la orden
          </h2>
          <p data-reveal="0.1" className="mt-6 text-xl leading-relaxed text-white">
            Somos dos jóvenes apasionados por el emprendimiento, y <strong className="text-amarillo">Toy a la Orden</strong> es el
            reflejo de nuestra personalidad: alegre, divertida y siempre con ganas de jugar.
          </p>
          <p data-reveal="0.15" className="mt-4 text-lg leading-relaxed text-white">
            Queremos que comprar un juguete te dé confianza: productos de calidad al mejor precio, atención cercana por
            WhatsApp y envíos seguros en Bogotá. Escogemos cada juguete pensando en la sonrisa de quien lo va a abrir.
          </p>
          <p data-reveal="0.2" className="mt-4 text-lg leading-relaxed text-white">
            <strong className="text-amarillo">"Toy"</strong> es juguete en inglés y suena a <em>"estoy"</em>. Y{' '}
            <strong className="text-amarillo">"a la orden"</strong> es como decimos en Colombia que estamos listos para
            atenderte, siempre con una sonrisa.
          </p>
          <div data-reveal="0.25">
            <a href={whatsappUrl(greetingMessage)} target="_blank" rel="noopener noreferrer" className="btn-line mt-8 text-sm">
              <WhatsAppIcon className="size-5" /> Escríbenos
            </a>
          </div>
        </div>
      </div>

      <ul className="mx-auto mt-24 grid max-w-6xl grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4">
        {personality.map((p, i) => (
          <li key={p.title} data-reveal={i * 0.08} className="min-w-0 border-t-2 border-white/25 pt-5">
            {/* Fluido: "Imaginativa" a 24px no cabía en media columna de 320px y ensanchaba toda la página */}
            <p className="font-display text-[clamp(1.1rem,5.6vw,1.5rem)] text-amarillo">{p.title}</p>
            <p className="mt-2 text-base leading-snug text-white">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
