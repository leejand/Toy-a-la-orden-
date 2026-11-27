import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from './smooth-scroll'

const POSES = {
  principal: '/brand/boxy/principal.webp',
  celebrando: '/brand/boxy/celebrando.webp',
  guino: '/brand/boxy/guino.webp',
  sorprendido: '/brand/boxy/sorprendido.webp',
  enamorado: '/brand/boxy/enamorado.webp',
  cool: '/brand/boxy/cool.webp',
  gamer: '/brand/boxy/gamer.webp',
} as const

type Pose = keyof typeof POSES
const poseNames = Object.keys(POSES) as Pose[]
const isPose = (p: string | undefined): p is Pose => !!p && p in POSES

/** Píxeles de scroll que necesita Boxy para cruzar la pantalla de un lado al otro */
const CROSSING = 1.5 // × alto de la ventana
/** Tiempo sin scroll para que Boxy se detenga y pose (ms) */
const IDLE_MS = 650

/**
 * Boxy camina por la parte baja de la pantalla mientras haces scroll:
 *  - se desplaza de un lado a otro (zig-zag ligado al scroll) y se voltea según la dirección
 *  - da pasos: alterna "parado" y "zancada con el brazo arriba", con saltito y bamboleo
 *  - al entrar a una sección salta con los brazos arriba
 *  - quieto, adopta la pose de la sección (`data-boxy-pose`) y dice algo (`data-boxy-say`)
 * Se oculta sobre el hero y el footer (ya tienen su propio Boxy) y con movimiento reducido.
 */
export function BoxyWalker() {
  const [enabled, setEnabled] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const flip = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const jump = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const bubbleText = useRef<HTMLSpanElement>(null)
  const imgs = useRef<Partial<Record<Pose, HTMLImageElement | null>>>({})

  useEffect(() => {
    setEnabled(!prefersReducedMotion())
  }, [])

  useEffect(() => {
    if (!enabled) return
    const el = root.current
    if (!el || !track.current || !flip.current || !body.current || !jump.current || !bubble.current) return

    const hero = document.querySelector<HTMLElement>('[data-hero]')
    const footer = document.querySelector<HTMLElement>('footer')
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>('[data-boxy-pose]'))
    let sectionEls = sections()

    const setX = gsap.quickSetter(track.current, 'x', 'px')
    const setBodyY = gsap.quickSetter(body.current, 'y', 'px')
    const setBodyR = gsap.quickSetter(body.current, 'rotate', 'deg')
    const flipTo = gsap.quickTo(flip.current, 'scaleX', { duration: 0.28, ease: 'back.out(2)' })

    let shown = false
    let jumping = false
    let pose: Pose = 'principal'
    let x = 12
    let lastY = window.scrollY
    let lastTarget = 0
    let facing = 1
    let phase = 0
    let walk = 0 // 0 = quieto, 1 = caminando (suavizado)
    let lastMove = 0
    let section: HTMLElement | null = null
    let frame = 0
    let bubbleOn = false
    let rightEdge = window.innerWidth
    /** Sección para la que ya se mostró el globo en esta parada (undefined = ninguna) */
    let saidFor: HTMLElement | null | undefined
    const setBubbleX = gsap.quickSetter(bubble.current, 'x', 'px')

    gsap.set(el, { yPercent: 140 })

    const showPose = (p: Pose) => {
      if (p === pose) return
      pose = p
      for (const name of poseNames) {
        const img = imgs.current[name]
        if (img) img.style.opacity = name === p ? '1' : '0'
      }
    }

    const say = (text: string | undefined) => {
      if (!bubble.current || !bubbleText.current) return
      if (!text && !bubbleOn) return
      bubbleOn = !!text
      if (text) bubbleText.current.textContent = text
      gsap.to(bubble.current, {
        autoAlpha: text ? 1 : 0,
        scale: text ? 1 : 0.6,
        y: text ? 0 : 10,
        duration: text ? 0.45 : 0.2,
        ease: text ? 'back.out(2.2)' : 'power2.in',
        overwrite: true,
      })
    }

    /** Salto con brazos arriba (al aparecer o al cambiar de sección) */
    const hop = (height = 70) => {
      if (!jump.current || jumping) return
      jumping = true
      showPose('celebrando')
      gsap
        .timeline({ onComplete: () => void (jumping = false) })
        .to(jump.current, { y: -height, scaleY: 1.08, scaleX: 0.94, duration: 0.32, ease: 'power2.out' })
        .to(jump.current, { y: 0, scaleY: 1, scaleX: 1, duration: 0.38, ease: 'power2.in' })
        .to(jump.current, { scaleY: 0.86, scaleX: 1.1, duration: 0.08, ease: 'power1.out' })
        .to(jump.current, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1.2,0.4)' })
    }

    const setShown = (v: boolean) => {
      if (v === shown) return
      shown = v
      gsap.to(el, { yPercent: v ? 0 : 140, duration: v ? 0.7 : 0.45, ease: v ? 'back.out(1.5)' : 'power2.in', overwrite: true })
      if (v) hop(90)
      else {
        say(undefined)
        saidFor = undefined
      }
    }

    const tick = () => {
      const now = performance.now()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      const scrolled = Math.abs(dy) > 0.5
      frame++

      // ¿Dónde estamos? (solo cuando hay scroll o cada ~10 frames)
      if (scrolled || frame % 10 === 0) {
        const heroGone = !hero || hero.getBoundingClientRect().bottom < vh * 0.5
        const footerAway = !footer || footer.getBoundingClientRect().top > vh * 0.85
        setShown(heroGone && footerAway)

        const mid = vh * 0.6
        if (frame % 60 === 0) sectionEls = sections()
        const current = sectionEls.find((s) => {
          const r = s.getBoundingClientRect()
          return r.top <= mid && r.bottom >= mid
        }) ?? null
        if (current !== section) {
          section = current
          if (shown && current) hop()
        }
      }

      // Zig-zag de lado a lado ligado al scroll
      const w = el.offsetWidth
      const margin = vw < 768 ? 8 : 24
      // No pasar por detrás del botón flotante del carrito/catálogo (abajo a la derecha)
      if (frame % 30 === 1) {
        const fab = document.querySelector<HTMLElement>('[data-testid=floating-cart],[data-testid=floating-catalog]')
        rightEdge = fab ? fab.getBoundingClientRect().left - 8 : vw - margin
      }
      const travel = Math.max(0, Math.min(vw - margin, rightEdge) - w - margin)
      const t = y / (vh * CROSSING)
      const tri = 1 - Math.abs((t % 2) - 1)
      const target = margin + tri * travel
      const dTarget = target - lastTarget
      lastTarget = target
      x += (target - x) * 0.14
      setX(x)
      // El globo nunca se sale de la pantalla
      const half = 80
      const center = x + w / 2
      setBubbleX(Math.max(0, 8 - (center - half)) - Math.max(0, center + half - (vw - 8)))

      if (Math.abs(dTarget) > 0.4) {
        const dir = dTarget > 0 ? 1 : -1
        if (dir !== facing) {
          facing = dir
          flipTo(dir)
        }
      }

      // Ciclo de pasos
      if (scrolled) {
        lastMove = now
        phase += Math.min(Math.abs(dy) / 55, 0.16)
      }
      const moving = now - lastMove < 140
      walk += ((moving ? 1 : 0) - walk) * 0.15
      const s = Math.sin(phase * Math.PI)
      setBodyY(-Math.abs(s) * 18 * walk)
      setBodyR(s * 8 * walk)

      if (!jumping) {
        if (moving) {
          showPose(Math.floor(phase) % 2 ? 'celebrando' : 'principal')
          say(undefined)
          saidFor = undefined
        } else if (now - lastMove > IDLE_MS) {
          const p = section?.dataset.boxyPose
          showPose(isPose(p) ? p : 'principal')
          if (shown && saidFor !== section) {
            saidFor = section
            say(section?.dataset.boxySay)
          }
        }
      }
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      gsap.killTweensOf([el, jump.current, bubble.current])
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed bottom-1 left-0 z-30 w-24 md:bottom-2 md:w-36"
      data-testid="boxy-walker"
    >
      <div ref={track} className="boxy-walker">
        {/* Globo de diálogo (no se voltea) */}
        <div
          ref={bubble}
          className="invisible absolute bottom-[calc(100%+6px)] left-1/2 -ml-20 w-40 origin-bottom text-center opacity-0"
        >
          <span
            ref={bubbleText}
            className="relative inline-block rounded-2xl bg-white px-3 py-2 font-display text-sm leading-tight text-tinta shadow-[0_4px_0_0_rgba(21,24,55,0.25)] md:text-base"
          />
        </div>
        <div ref={flip}>
          <div ref={jump} className="origin-bottom">
            <div ref={body} className="relative aspect-[1/1.05] origin-bottom">
              {/* Sombra */}
              <span className="absolute inset-x-[18%] -bottom-0.5 h-2 rounded-[50%] bg-tinta/30 blur-[2px]" />
              {poseNames.map((name) => (
                <img
                  key={name}
                  ref={(n) => {
                    imgs.current[name] = n
                  }}
                  src={POSES[name]}
                  alt=""
                  className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto object-contain"
                  style={{ opacity: name === 'principal' ? 1 : 0 }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
