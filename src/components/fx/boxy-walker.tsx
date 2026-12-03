import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from './smooth-scroll'
import { BoxyRig, type RigLimbs } from './boxy-rig'
import { createHeroClimb } from './boxy-climb'

/** Poses en imagen fija. 'principal' es el Boxy articulado (camina moviendo brazos y piernas). */
const IMAGE_POSES = {
  celebrando: '/brand/boxy/celebrando.webp',
  guino: '/brand/boxy/guino.webp',
  sorprendido: '/brand/boxy/sorprendido.webp',
  enamorado: '/brand/boxy/enamorado.webp',
  cool: '/brand/boxy/cool.webp',
  gamer: '/brand/boxy/gamer.webp',
} as const

type Pose = 'principal' | keyof typeof IMAGE_POSES
const imagePoseNames = Object.keys(IMAGE_POSES) as (keyof typeof IMAGE_POSES)[]
const poseNames: Pose[] = ['principal', ...imagePoseNames]
const isPose = (p: string | undefined): p is Pose => !!p && (p === 'principal' || p in IMAGE_POSES)

/** Píxeles de scroll que necesita Boxy para cruzar la pantalla de un lado al otro */
const CROSSING = 1.5 // × alto de la ventana
/** Tiempo sin scroll para que Boxy se detenga y pose (ms) */
const IDLE_MS = 650
/** Al empezar a bajar: sale del logo empujándose con los brazos (RISE_S) y salta hasta su sitio abajo (JUMP_S) */
const RISE_S = 1.5
const JUMP_S = 0.9
const RISE_END = RISE_S / (RISE_S + JUMP_S)
/** Gestos que hace mientras camina (en orden) y cuánto dura cada uno */
const GESTURES: Pose[] = ['guino', 'enamorado', 'sorprendido', 'cool', 'celebrando', 'gamer']
const GESTURE_MS = 1100

/** rest: asomado en el logo · rise: levantándose · handoff: saltando · walk: caminando */
type Mode = 'rest' | 'rise' | 'handoff' | 'walk'

const HEART_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>'

const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Boxy camina por la parte baja de la pantalla mientras haces scroll:
 *  - en el inicio está asomado detrás del logo del hero; al empezar a bajar sale empujándose
 *    con los brazos (boxy-climb, Boxy de pie = `data-hero-boxy`), salta y aterriza abajo.
 *    Al volver arriba hace el camino inverso
 *  - mientras camina hace gestos: guiño, corazones, sorpresa, gafas, celebra, juega
 *  - se desplaza de un lado a otro (zig-zag ligado al scroll) y se voltea según la dirección
 *  - da pasos moviendo piernas y brazos, con saltito y bamboleo
 *  - al entrar a una sección salta con los brazos arriba
 *  - quieto, adopta la pose de la sección (`data-boxy-pose`) y dice algo (`data-boxy-say`)
 * Se oculta sobre el footer (tiene su propio Boxy) y con movimiento reducido.
 */
export function BoxyWalker() {
  const [enabled, setEnabled] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const lift = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const flip = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const jump = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const bubbleText = useRef<HTMLSpanElement>(null)
  const shadow = useRef<HTMLSpanElement>(null)
  const fx = useRef<HTMLDivElement>(null)
  const poses = useRef<Partial<Record<Pose, HTMLElement | null>>>({})
  const limbs = useRef<RigLimbs>({})

  useEffect(() => {
    setEnabled(!prefersReducedMotion())
  }, [])

  useEffect(() => {
    if (!enabled) return
    const el = root.current
    const liftEl = lift.current
    const flipEl = flip.current
    const jumpEl = jump.current
    if (!el || !liftEl || !track.current || !flipEl || !body.current || !jumpEl || !bubble.current) return

    const hero = document.querySelector<HTMLElement>('[data-hero]')
    const heroBoxy = document.querySelector<HTMLElement>('[data-hero-boxy]')
    const footer = document.querySelector<HTMLElement>('footer')
    const climb = hero ? createHeroClimb(hero) : null
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>('[data-boxy-pose]'))
    let sectionEls = sections()

    const setX = gsap.quickSetter(track.current, 'x', 'px')
    const setBodyY = gsap.quickSetter(body.current, 'y', 'px')
    const setBodyR = gsap.quickSetter(body.current, 'rotate', 'deg')
    const setLiftX = gsap.quickSetter(liftEl, 'x', 'px')
    const setLiftY = gsap.quickSetter(liftEl, 'y', 'px')
    const setLiftSX = gsap.quickSetter(liftEl, 'scaleX')
    const setLiftSY = gsap.quickSetter(liftEl, 'scaleY')
    const setLiftS = (v: number) => {
      setLiftSX(v)
      setLiftSY(v)
    }
    const limbSetters = (['larm', 'rarm', 'lleg', 'rleg'] as const).map((k) => {
      const n = limbs.current[k]
      return n ? gsap.quickSetter(n, 'rotate', 'deg') : () => {}
    })
    const [setLArm, setRArm, setLLeg, setRLeg] = limbSetters

    let shown = false
    let jumping = false
    let mode: Mode = 'walk'
    let pose: Pose = 'principal'
    let x = 12
    let lastY = window.scrollY
    let lastNow = performance.now()
    /** 0 = sobre el logo, 1 = abajo caminando */
    let handoff = 1
    let wasReady = false
    let gesture: Pose | null = null
    let gestureUntil = 0
    let gestureIdx = 0
    let nextGesture = 2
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
        const node = poses.current[name]
        if (node) node.style.opacity = name === p ? '1' : '0'
      }
    }

    /** Cambio de pose con rebote (no aplica al Boxy articulado) */
    const pop = (p: Pose) => {
      const node = poses.current[p]
      if (!node || p === 'principal') return
      gsap.fromTo(node, { scale: 0.8, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.4, ease: 'back.out(3)', transformOrigin: '50% 100%', overwrite: true })
    }

    /** Corazones que salen flotando (gesto enamorado) */
    const hearts = () => {
      const host = fx.current
      if (!host) return
      for (let i = 0; i < 5; i++) {
        const h = document.createElement('span')
        h.className = 'absolute left-1/2 top-0 text-rojo'
        h.innerHTML = HEART_SVG
        const size = gsap.utils.random(14, 24)
        h.style.width = h.style.height = `${size}px`
        h.style.marginLeft = `${-size / 2}px`
        host.appendChild(h)
        gsap
          .timeline({ delay: i * 0.12, onComplete: () => h.remove() })
          .fromTo(
            h,
            { x: gsap.utils.random(-18, 18), y: 0, scale: 0 },
            { x: `+=${gsap.utils.random(-40, 40)}`, y: -gsap.utils.random(70, 120), scale: 1, duration: 1.3, ease: 'power1.out' },
          )
          .to(h, { opacity: 0, duration: 0.5, ease: 'power1.in' }, 0.8)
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

    const face = (dir: number, instant = false) => {
      facing = dir
      if (instant) gsap.set(flipEl, { scaleX: dir, overwrite: true })
      else gsap.to(flipEl, { scaleX: dir, duration: 0.28, ease: 'back.out(2)', overwrite: true })
    }

    /** Salto con brazos arriba (al aparecer o al cambiar de sección) */
    const hop = (height = 70) => {
      if (jumping) return
      jumping = true
      showPose('celebrando')
      gsap
        .timeline({ onComplete: () => void (jumping = false) })
        .to(jumpEl, { y: -height, scaleY: 1.08, scaleX: 0.94, duration: 0.32, ease: 'power2.out' })
        .to(jumpEl, { y: 0, scaleY: 1, scaleX: 1, duration: 0.38, ease: 'power2.in' })
        .to(jumpEl, { scaleY: 0.86, scaleX: 1.1, duration: 0.08, ease: 'power1.out' })
        .to(jumpEl, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1.2,0.4)' })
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

    const resetLift = () => {
      setLiftX(0)
      setLiftY(0)
      setLiftS(1)
    }

    const enterMode = (next: Mode) => {
      const prev = mode
      mode = next
      gsap.killTweensOf(el)
      if (next === 'walk') {
        resetLift()
        if (heroBoxy) heroBoxy.style.visibility = 'hidden'
        nextGesture = phase + 2
        // Desde el reposo (p. ej. un enlace que salta de sección) entra desde abajo como siempre
        if (prev === 'rest' || prev === 'rise') {
          gsap.set(el, { autoAlpha: 1, yPercent: 140 })
          shown = false
        }
        return
      }
      // rest, rise y handoff: Boxy está "en" el hero, sin saltos, gestos ni globos
      gesture = null
      gsap.killTweensOf(jumpEl)
      gsap.set(jumpEl, { y: 0, scaleX: 1, scaleY: 1 })
      jumping = false
      say(undefined)
      saidFor = undefined
      showPose('principal')
      face(1, true)
      if (next === 'rest' || next === 'rise') {
        gsap.set(el, { autoAlpha: 0, yPercent: 0 })
        resetLift()
        shown = false
        if (heroBoxy) heroBoxy.style.visibility = ''
      } else {
        gsap.set(el, { autoAlpha: 1, yPercent: 0 })
        shown = true
        if (heroBoxy) heroBoxy.style.visibility = 'hidden'
      }
    }

    const tick = () => {
      const now = performance.now()
      const dt = Math.min(0.1, (now - lastNow) / 1000)
      lastNow = now
      const vw = window.innerWidth
      const vh = window.innerHeight
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      const scrolled = Math.abs(dy) > 0.5
      frame++

      // ¿Boxy sigue sobre el logo, va saltando o ya camina?
      const heroReady = !!heroBoxy && hero?.dataset.boxyReady === '1'
      // Al terminar la entrada del hero, si estamos arriba Boxy arranca sobre el logo
      if (heroReady && !wasReady && y <= 2) handoff = 0
      wasReady = heroReady
      const want = heroReady && y <= 2 ? 0 : 1
      const stepT = dt / (RISE_S + JUMP_S)
      handoff = want > handoff ? Math.min(want, handoff + stepT) : Math.max(want, handoff - stepT)
      const nextMode: Mode = !heroReady
        ? 'walk'
        : handoff <= 0
          ? 'rest'
          : handoff <= RISE_END
            ? 'rise'
            : handoff < 1
              ? 'handoff'
              : 'walk'
      if (nextMode !== mode) enterMode(nextMode)
      // Sale del logo empujándose con los brazos
      if (heroReady) climb?.(handoff >= RISE_END ? 1 : handoff / RISE_END)
      // Progreso del salto (0 = sobre el logo, 1 = abajo)
      const j = Math.min(1, Math.max(0, (handoff - RISE_END) / (1 - RISE_END)))
      const e = mode === 'handoff' ? smooth(j) : mode === 'walk' ? 1 : 0

      // ¿Dónde estamos? (solo cuando hay scroll o cada ~10 frames)
      if (scrolled || frame % 10 === 0) {
        if (mode === 'walk') {
          const heroGone = heroReady || !hero || hero.getBoundingClientRect().bottom < vh * 0.5
          const footerAway = !footer || footer.getBoundingClientRect().top > vh * 0.85
          setShown(heroGone && footerAway)
        }

        const mid = vh * 0.6
        if (frame % 60 === 0) sectionEls = sections()
        const current =
          sectionEls.find((s) => {
            const r = s.getBoundingClientRect()
            return r.top <= mid && r.bottom >= mid
          }) ?? null
        if (current !== section) {
          section = current
          if (shown && current && mode === 'walk') hop()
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

      if (mode === 'walk' && Math.abs(dTarget) > 0.4) {
        const dir = dTarget > 0 ? 1 : -1
        if (dir !== facing) face(dir)
      }

      // Salto desde el logo: parte del tamaño y sitio del Boxy del hero y llega a su lugar abajo
      if (mode === 'handoff' && heroBoxy) {
        const from = heroBoxy.getBoundingClientRect()
        const to = el.getBoundingClientRect()
        const bh = body.current?.offsetHeight || 1
        const s0 = from.height / bh
        const arc = Math.sin(j * Math.PI) * Math.min(vh * 0.1, 90)
        liftEl.style.transformOrigin = `${center}px 100%`
        setLiftX((from.left + from.width / 2 - center) * (1 - e))
        setLiftY((from.bottom - to.bottom) * (1 - e) - arc)
        setLiftS(s0 + (1 - s0) * e)
      }

      // Ciclo de pasos: piernas y brazos se mueven en oposición
      if (scrolled) {
        lastMove = now
        phase += Math.min(Math.abs(dy) / 55, 0.16)
      }
      const moving = now - lastMove < 140
      walk += ((moving ? 1 : 0) - walk) * 0.15
      // En el aire patalea y mueve los brazos aunque ya no haya scroll
      if (mode === 'handoff') phase += dt * 3.2
      const amp = mode === 'handoff' ? Math.max(walk * e, Math.sin(j * Math.PI)) : walk * e
      if (shadow.current) shadow.current.style.opacity = String(e)
      const s = Math.sin(phase * Math.PI)
      setBodyY(-Math.abs(s) * 18 * amp)
      setBodyR(s * 7 * amp)
      setLLeg(s * 20 * amp)
      setRLeg(-s * 20 * amp)
      setLArm(-s * 16 * amp)
      setRArm(s * 14 * amp)

      if (!jumping && mode === 'walk') {
        if (moving) {
          // Cada pocos pasos hace un gesto
          if (!gesture && phase >= nextGesture) {
            gesture = GESTURES[gestureIdx++ % GESTURES.length]
            gestureUntil = now + GESTURE_MS
            if (gesture === 'enamorado') hearts()
          }
          if (gesture && now >= gestureUntil) {
            gesture = null
            nextGesture = phase + gsap.utils.random(2.5, 4.5)
          }
          const p = gesture ?? 'principal'
          if (p !== pose) {
            showPose(p)
            pop(p)
          }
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
      gsap.killTweensOf([el, jumpEl, flipEl, bubble.current])
      if (heroBoxy) heroBoxy.style.visibility = ''
      climb?.(0)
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
      <div ref={lift} className="boxy-walker">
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
          {/* Efectos (corazones), no se voltean */}
          <div ref={fx} className="absolute inset-x-0 bottom-[70%] h-0" />
          <div ref={flip}>
            <div ref={jump} className="origin-bottom">
              <div ref={body} className="relative aspect-[1/1.05] origin-bottom">
                {/* Sombra */}
                <span ref={shadow} className="absolute inset-x-[18%] -bottom-0.5 h-2 rounded-[50%] bg-tinta/30 blur-[2px]" />
                <div
                  ref={(n) => {
                    poses.current.principal = n
                  }}
                  className="absolute bottom-0 left-1/2 h-full -translate-x-1/2"
                >
                  <BoxyRig limbs={limbs} className="h-full" />
                </div>
                {imagePoseNames.map((name) => (
                  <img
                    key={name}
                    ref={(n) => {
                      poses.current[name] = n
                    }}
                    src={IMAGE_POSES[name]}
                    alt=""
                    className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto object-contain"
                    style={{ opacity: 0 }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
