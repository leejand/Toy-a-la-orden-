import { useRef } from 'react'
import { useScrollFx } from '@/hooks/use-scroll-fx'

function PatternBlock({ className = '' }: { className?: string }) {
  return (
    <span
      data-grow
      aria-hidden
      style={{ backgroundSize: '110px 110px' }}
      className={`bg-confeti inline-block h-[0.8em] origin-left rounded-full align-middle ${className}`}
    />
  )
}

function Mascot({ src, alt = '', className = '' }: { src: string; alt?: string; className?: string }) {
  return (
    <span data-pop className="inline-block align-middle">
      <img src={src} alt={alt} loading="lazy" className={`h-[1.05em] w-auto animate-wiggle ${className}`} />
    </span>
  )
}

/** Gran titular en filas con bloques de patrón y personajes (estilo "FESTIVAL STARTER PACK") */
export function IntroLines() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  return (
    <section ref={ref} aria-labelledby="intro-title" data-boxy-pose="sorprendido" data-boxy-say="¡Hay juguetes para todos!" className="relative overflow-hidden px-3 pt-16 pb-16 md:px-6 md:pt-24 md:pb-24">
      <h2
        id="intro-title"
        className="font-display text-[12.5vw] leading-[1.02] text-white uppercase md:text-[6.6vw] 2xl:text-[7.2rem]"
      >
        <span className="flex flex-wrap items-center justify-center gap-x-[0.18em] gap-y-1" data-reveal>
          <span>¡Juguetes</span>
          <PatternBlock className="w-[1.8em] md:w-[2.2em]" />
          <span>para</span>
          <Mascot src="/brand/boxy/cool.webp" />
        </span>
        <span className="flex flex-wrap items-center justify-center gap-x-[0.18em] gap-y-1" data-reveal="0.1">
          <PatternBlock className="w-[1.2em] md:w-[1.6em]" />
          <span>todas las</span>
          <Mascot src="/brand/pandilla/dino_tito.webp" className="[animation-delay:-1.2s]" />
          <span>edades!</span>
        </span>
      </h2>
      <p data-reveal="0.2" className="mx-auto mt-8 max-w-2xl text-center text-xl leading-relaxed text-white/85 md:text-2xl">
        Juguetes seguros, elegidos con cariño y listos para regalar. Tú escoges, nosotros te lo tenemos{' '}
        <strong className="font-semibold text-amarillo">a la orden</strong>.
      </p>
    </section>
  )
}
