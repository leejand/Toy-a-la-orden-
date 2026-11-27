import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { Clouds } from '@/components/fx/clouds'
import { StarSticker, CrownSticker } from '@/components/fx/decor'
import { onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'

const WORD = '¡A JUGAR!'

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

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduced = prefersReducedMotion()
    const letters = gsap.utils.toArray<HTMLElement>('[data-letter]', el)
    let hoverReady = false
    const ctx = gsap.context(() => {
      if (reduced) return
      // Estados iniciales (ocultos bajo la cortina de entrada)
      gsap.set(letters, { yPercent: 140, rotate: () => gsap.utils.random(-35, 35) })
      gsap.set('[data-hero-logo]', { yPercent: -160, rotate: -8 })
      gsap.set('[data-hero-mascot]', { yPercent: 100 })
      gsap.set('[data-hero-clouds-bottom]', { yPercent: 60, autoAlpha: 0 })
      gsap.set('[data-hero-sticker]', { scale: 0 })
      gsap.set('[data-hero-tagline]', { y: 30, autoAlpha: 0 })
    }, el)

    const play = () => {
      if (reduced) {
        hoverReady = true
        return
      }
      ctx.add(() => {
        const tl = gsap.timeline()
        tl.to('[data-hero-logo]', { yPercent: 0, rotate: 0, duration: 1.1, ease: 'elastic.out(0.9,0.6)' }, 0)
          .to(letters, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'elastic.out(0.8,0.5)', stagger: 0.05 }, 0.15)
          .to('[data-hero-clouds-bottom]', { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'power2.inOut' }, 0.2)
          .to('[data-hero-mascot]', { yPercent: 0, duration: 1, ease: 'power3.out' }, 0.45)
          .to('[data-hero-sticker]', { scale: 1, duration: 0.9, ease: 'elastic.out(1,0.5)', stagger: 0.08 }, 0.8)
          .to('[data-hero-tagline]', { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 1)
          .add(() => {
            hoverReady = true
          })
        // Boxy respira (idle)
        gsap.to('[data-hero-mascot-inner]', {
          y: -14,
          rotate: 1.5,
          duration: 1.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 1.6,
        })
        // Parallax al hacer scroll
        gsap.to('[data-hero-word]', {
          yPercent: -45,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        })
        // Boxy se va caminando hacia la derecha mientras bajas (bamboleo de pasos)
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 } })
          .to('[data-hero-mascot-scroll]', { xPercent: 85, yPercent: 12, ease: 'none', duration: 1 }, 0)
          .to(
            '[data-hero-mascot-scroll]',
            { keyframes: { rotate: [0, -7, 6, -7, 6, -5, 0], y: [0, -26, 0, -26, 0, -26, 0] }, ease: 'none', duration: 1 },
            0,
          )
      })
    }
    const off = onIntroDone(play)

    // Letras que saltan al pasar el mouse (o tocar)
    const hit = (e: Event) => {
      const letter = e.currentTarget as HTMLElement
      if (!hoverReady || reduced || letter.dataset.animating) return
      letter.dataset.animating = '1'
      const dir = Math.random() < 0.5 ? -1 : 1
      gsap
        .timeline({ onComplete: () => delete letter.dataset.animating })
        .to(letter, { yPercent: -gsap.utils.random(25, 70), scaleY: 1.18, rotate: dir * gsap.utils.random(6, 16), duration: 0.28, ease: 'power2.out' })
        .to(letter, { yPercent: 0, scaleY: 1, rotate: 0, duration: 1.5, ease: 'elastic.out(1.1,0.3)' })
    }
    letters.forEach((l) => {
      l.addEventListener('pointerenter', hit)
      l.addEventListener('click', hit)
    })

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
      letters.forEach((l) => {
        l.removeEventListener('pointerenter', hit)
        l.removeEventListener('click', hit)
      })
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
      className="relative h-[100svh] min-h-[640px] overflow-hidden md:min-h-[720px]"
    >
      <Clouds items={topClouds} duration={46} />

      {/* Dos stickers, nada más */}
      <div data-depth="0.6" className="absolute top-[18%] left-[6%] md:left-[8%]">
        <div data-hero-sticker className="size-12 md:size-20">
          <StarSticker className="size-full animate-spin-slow" />
        </div>
      </div>
      <div data-depth="0.9" className="absolute top-[22%] right-[6%] md:top-[18%] md:right-[10%]">
        <div data-hero-sticker className="w-14 md:w-24">
          <CrownSticker className="w-full animate-wiggle" />
        </div>
      </div>

      {/* Logo */}
      <div className="absolute inset-x-0 top-20 flex justify-center md:top-24">
        <img
          data-hero-logo
          src="/brand/logo/logo_color_transparente.webp"
          alt="Toy a la Orden"
          width={800}
          height={928}
          fetchPriority="high"
          className="w-[120px] drop-shadow-[0_8px_0_rgba(21,24,55,0.35)] md:w-[150px] lg:w-[170px]"
        />
      </div>

      {/* Palabra gigante */}
      <div data-hero-word className="absolute inset-x-0 top-[38%] flex justify-center md:top-[34%]">
        <h1 id="hero-title" className="sr-only">
          Toy a la Orden: ¡tu juguete favorito, a la orden! Juguetería en Bogotá.
        </h1>
        <p
          data-depth="0.25"
          aria-hidden
          className="title-logo flex text-[17vw] leading-none whitespace-nowrap select-none md:text-[13.5vw] xl:text-[12.5rem]"
        >
          {WORD.split('').map((ch, i) =>
            ch === ' ' ? (
              <span key={i} className="inline-block w-[0.28em]" />
            ) : (
              <span key={i} data-letter className="hero-letter cursor-default">
                {ch}
              </span>
            ),
          )}
        </p>
      </div>

      {/* Boxy al frente */}
      <div data-hero-mascot className="absolute inset-x-0 bottom-0 flex justify-center">
        <div data-hero-mascot-scroll>
        <div data-depth="0.5">
          <img
            data-hero-mascot-inner
            src="/brand/boxy/principal.webp"
            alt="Boxy, la mascota de Toy a la Orden, saludando con el pulgar arriba"
            width={600}
            height={753}
            fetchPriority="high"
            className="h-[50svh] max-h-[560px] w-auto translate-y-[6%] drop-shadow-[0_14px_0_rgba(21,24,55,0.3)] md:h-[56svh]"
          />
        </div>
        </div>
      </div>

      <div data-hero-clouds-bottom className="pointer-events-none absolute inset-0 z-10">
        <Clouds items={bottomClouds} duration={34} />
      </div>

      {/* Tagline mínima */}
      <div data-hero-tagline className="absolute bottom-6 left-4 z-20 hidden md:bottom-9 md:left-8 md:block">
        <p className="text-sm font-semibold tracking-[0.3em] text-white uppercase">Juguetería · Bogotá</p>
        <p className="mt-1 font-display text-xl text-amarillo">¡Tu juguete favorito, a la orden!</p>
      </div>
    </section>
  )
}
