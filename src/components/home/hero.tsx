import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { Clouds } from '@/components/fx/clouds'
import { StarSticker } from '@/components/fx/decor'
import { onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { BoxyRig } from '@/components/fx/boxy-rig'
import { useOffscreenPause } from '@/hooks/use-offscreen-pause'

const topClouds = [
  { top: '14%', width: 'clamp(140px,16vw,260px)', opacity: 0.95 },
  { top: '30%', width: 'clamp(110px,11vw,190px)', opacity: 0.85 },
  { top: '6%', width: 'clamp(90px,9vw,150px)', opacity: 0.8 },
]
const bottomClouds = [
  { top: '80%', width: 'clamp(220px,26vw,420px)' },
  { top: '87%', width: 'clamp(260px,30vw,480px)' },
  { top: '83%', width: 'clamp(180px,22vw,360px)' },
  { top: '90%', width: 'clamp(240px,28vw,440px)' },
]

/** Las capas del logo (1400px) se ven a ≤720px: el navegador elige la versión de 720 salvo en pantallas de alta densidad */
const HERO_SIZES = '(min-width: 820px) 720px, 88vw'
const heroSrcSet = (src: string) => `${src.replace(/\.webp$/, '-720.webp')} 720w, ${src} 1400w`

function ClimbArm({ side }: { side: 'l' | 'r' }) {
  return (
    <svg data-hero-arm={side} viewBox="0 0 1400 1591" aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible opacity-0">
      <g fill="none" strokeLinecap="round">
        <path data-arm-line={side} stroke="#0b0b12" />
        <path data-arm-core={side} stroke="#26262f" />
      </g>
    </svg>
  )
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  // La estrella que gira se apaga cuando el hero sale de pantalla
  useOffscreenPause(root)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduced = prefersReducedMotion()
    // El Boxy que camina (BoxyWalker) toma el relevo de este Boxy cuando el hero ya entró
    const ready = () => void (el.dataset.boxyReady = '1')
    const ctx = gsap.context(() => {
      if (reduced) return
      // Estados iniciales (ocultos bajo la cortina de entrada)
      gsap.set('[data-hero-logo]', { yPercent: -70, scale: 0.6, rotate: -6, autoAlpha: 0 })
      gsap.set('[data-hero-peek-head]', { yPercent: 30 })
      gsap.set('[data-hero-peek-hands]', { yPercent: -8, autoAlpha: 0 })
      gsap.set('[data-hero-peek-sparks]', { scale: 0.6, autoAlpha: 0 })
      gsap.set('[data-hero-clouds-bottom]', { yPercent: 60, autoAlpha: 0 })
      gsap.set('[data-hero-sticker]', { scale: 0 })
      gsap.set('[data-hero-tagline]', { y: 30, autoAlpha: 0 })
    }, el)

    // Vaivén de Boxy asomado y tamborileo de los guantes (tweens infinitos): en pausa si el hero no se ve
    const idle: gsap.core.Tween[] = []
    let heroVisible = true
    const io = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting
      for (const t of idle) t.paused(!heroVisible)
    })
    io.observe(el)

    const play = () => {
      if (reduced) {
        ready()
        return
      }
      ctx.add(() => {
        gsap
          .timeline()
          .to('[data-hero-logo]', { yPercent: 0, scale: 1, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'elastic.out(0.9,0.6)' }, 0)
          .to('[data-hero-clouds-bottom]', { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'power2.inOut' }, 0.2)
          // Boxy se asoma por detrás del logo y se agarra de las letras
          .to('[data-hero-peek-head]', { yPercent: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.6)
          .to('[data-hero-peek-hands]', { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(2.5)' }, 0.95)
          .to('[data-hero-peek-sparks]', { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'elastic.out(1,0.5)' }, 1.05)
          .to('[data-hero-sticker]', { scale: 1, duration: 0.9, ease: 'elastic.out(1,0.5)', stagger: 0.08 }, 0.8)
          .to('[data-hero-tagline]', { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 1)
          .add(ready)
        // Boxy asomado se mece un poco (idle)
        const sway = gsap.to('[data-hero-peek-head]', {
          rotate: 2.5,
          yPercent: -1,
          transformOrigin: '50% 48%',
          duration: 1.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 1.6,
          paused: !heroVisible,
        })
        idle.push(sway)
        // Los guantes tamborilean sobre las letras, uno después del otro (al ritmo del vaivén)
        ;(['l', 'r'] as const).forEach((k, i) => {
          const drum = gsap.to(`[data-hero-glove=${k}] [data-hero-peek-hands]`, {
            yPercent: 0.45,
            rotate: k === 'l' ? -3 : 3,
            transformOrigin: k === 'l' ? '30.3% 45.4%' : '75.1% 46.3%',
            duration: 0.8,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: 1.6 + i * 0.8,
            paused: !heroVisible,
          })
          idle.push(drum)
        })
      })
    }
    const off = onIntroDone(play)

    // Parallax suave con el puntero (quickTo: un solo tween reutilizado por elemento)
    const movers = gsap.utils.toArray<HTMLElement>('[data-depth]', el).map((t) => ({
      depth: parseFloat(t.dataset.depth || '0'),
      x: gsap.quickTo(t, 'x', { duration: 1, ease: 'power3.out' }),
      y: gsap.quickTo(t, 'y', { duration: 1, ease: 'power3.out' }),
    }))
    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== 'mouse') return
      const x = e.clientX / window.innerWidth - 0.5
      const y = e.clientY / window.innerHeight - 0.5
      for (const m of movers) {
        m.x(x * m.depth * 60)
        m.y(y * m.depth * 40)
      }
    }
    el.addEventListener('pointermove', onMove)

    return () => {
      off()
      io.disconnect()
      delete el.dataset.boxyReady
      el.removeEventListener('pointermove', onMove)
      gsap.killTweensOf(gsap.utils.toArray('[data-depth]', el))
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      data-hero
      // --hero-h: alto real del hero (mínimo 640/720px; en celular horizontal basta con 480px para que el logo
      // quepa completo en la primera pantalla). El lienzo del logo se dimensiona con esa misma variable.
      className="relative h-[var(--hero-h)] overflow-hidden [--hero-h:max(100svh,640px)] md:[--hero-h:max(100svh,720px)] short-land:[--hero-h:max(100svh,480px)]"
    >
      <Clouds items={topClouds} duration={46} />

      {/* Un sticker, nada más */}
      {/* Con mouse, las capas del parallax quedan en su propia capa: moverlas no repinta el logo (en táctil no se mueven) */}
      <div data-depth="0.6" className="absolute top-[18%] left-[6%] md:left-[8%] [@media(pointer:fine)]:will-change-transform">
        <div data-hero-sticker className="size-12 md:size-20">
          <StarSticker className="size-full animate-spin-slow" />
        </div>
      </div>

      <h1 id="hero-title" className="sr-only">
        Toy a la Orden: ¡tu juguete favorito, a la orden! Juguetería en Bogotá.
      </h1>

      {/*
        Logo grande con Boxy asomado (cabeza detrás de las letras y manos agarrando el borde).
        Detrás del logo espera el Boxy articulado: al bajar, BoxyWalker anima la salida
        (fx/boxy-climb: se empuja con los brazos, salta y queda de pie) y luego lo hace
        saltar y seguir caminando por la página.
        Todas las capas comparten el mismo lienzo (1400×1591; el logo ocupa la parte de abajo).
      */}
      {/* El lienzo se limita por ancho y por el alto del hero: el logo termina antes de las nubes de abajo (~80%)
          y nunca se mete bajo el header, también en pantallas bajas/anchas y en horizontal */}
      <div className="absolute inset-x-0 top-[88px] bottom-[18%] flex items-center justify-center md:top-[100px]">
        <div data-depth="0.3" className="relative aspect-[1400/1591] [@media(pointer:fine)]:will-change-transform w-[min(88vw,720px,calc((var(--hero-h)*0.82-112px)/1.14))]">
          {/* Brazos de goma mientras se empuja: van del cuerpo a los guantes agarrados a las letras
              (el derecho por detrás del cuerpo y el izquierdo por delante, como en el Boxy normal) */}
          <ClimbArm side="r" />
          <div data-hero-boxy className="pointer-events-none absolute bottom-[53.1%] left-[31%] w-[38%] opacity-0">
            <BoxyRig />
          </div>
          <ClimbArm side="l" />
          <div data-hero-peek-head-wrap className="pointer-events-none absolute inset-0">
            <img
              data-hero-peek-head
              src="/brand/logo/peek/cabeza.webp"
              srcSet={heroSrcSet('/brand/logo/peek/cabeza.webp')}
              sizes={HERO_SIZES}
              alt=""
              width={1400}
              height={1591}
              fetchPriority="high"
              className="absolute inset-0 size-full"
            />
          </div>
          <img
            data-hero-logo
            src="/brand/logo/logo_texto.webp"
            srcSet={heroSrcSet('/brand/logo/logo_texto.webp')}
            sizes={HERO_SIZES}
            alt="Toy a la Orden"
            width={1400}
            height={891}
            fetchPriority="high"
            className="absolute inset-x-0 bottom-0 h-auto w-full drop-shadow-[0_10px_0_rgba(21,24,55,0.3)]"
          />
          <img
            data-hero-peek-sparks
            src="/brand/logo/peek/destellos.webp"
            srcSet={heroSrcSet('/brand/logo/peek/destellos.webp')}
            sizes={HERO_SIZES}
            alt=""
            width={1400}
            height={1591}
            className="pointer-events-none absolute inset-0 size-full"
          />
          {/* Guantes agarrados a la T y a la Y (una misma imagen recortada en dos para moverlos por separado) */}
          <div data-hero-peek-hands-wrap className="pointer-events-none absolute inset-0">
            <div data-hero-glove="l" className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
              <img
                data-hero-peek-hands
                src="/brand/logo/peek/manos.webp"
                srcSet={heroSrcSet('/brand/logo/peek/manos.webp')}
                sizes={HERO_SIZES}
                alt="Boxy, la mascota de Toy a la Orden, asomado detrás del logo"
                width={1400}
                height={1591}
                className="absolute inset-0 size-full"
              />
            </div>
            <div data-hero-glove="r" className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
              <img
                data-hero-peek-hands
                src="/brand/logo/peek/manos.webp"
                srcSet={heroSrcSet('/brand/logo/peek/manos.webp')}
                sizes={HERO_SIZES}
                alt=""
                width={1400}
                height={1591}
                className="absolute inset-0 size-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div data-hero-clouds-bottom className="pointer-events-none absolute inset-0 z-10">
        <Clouds items={bottomClouds} duration={34} />
      </div>

      {/* Tagline mínima */}
      {/* Contorno tinta (como sticker) para que se lea aunque pase una nube blanca por detrás */}
      <div
        data-hero-tagline
        className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-4 z-20 hidden [paint-order:stroke_fill] md:bottom-9 md:left-8 md:block"
      >
        <p className="text-sm font-semibold tracking-[0.3em] text-white uppercase [-webkit-text-stroke:3px_#151837]">Juguetería · Bogotá</p>
        <p className="mt-1 font-display text-xl text-amarillo [-webkit-text-stroke:5px_#151837]">¡Tu juguete favorito, a la orden!</p>
      </div>
    </section>
  )
}
