import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion, useSmoothScroll } from './smooth-scroll'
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
type Setter = (v: number) => void

const HEART_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>'

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
/** Factor de suavizado independiente de los fps (k es el factor por frame a 60 fps) */
const follow = (k: number, dt: number) => 1 - Math.pow(1 - k, dt * 60)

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
 *
 * Rendimiento: el ticker no lee el layout en cada frame (getBoundingClientRect/offsetWidth/scrollY después
 * de escribir estilos obligan al navegador a recalcularlos a mitad de frame). Medidas en caché (resize y
 * ResizeObserver), scroll desde Lenis, hero/footer/secciones con IntersectionObserver, y solo escribe
 * estilos cuando algo cambia (quieto o escondido no toca el DOM).
 */
export function BoxyWalker() {
  const [enabled, setEnabled] = useState(false)
  const { lenis } = useSmoothScroll()
  const lenisRef = useRef(lenis)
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
    lenisRef.current = lenis
  }, [lenis])

  useEffect(() => {
    if (!enabled) return
    const el = root.current
    const liftEl = lift.current
    const flipEl = flip.current
    const jumpEl = jump.current
    const bodyEl = body.current
    if (!el || !liftEl || !track.current || !flipEl || !bodyEl || !jumpEl || !bubble.current) return

    const hero = document.querySelector<HTMLElement>('[data-hero]')
    const heroBoxy = document.querySelector<HTMLElement>('[data-hero-boxy]')
    const footer = document.querySelector<HTMLElement>('footer')
    const climb = hero ? createHeroClimb(hero) : null
    const sectionEls = Array.from(document.querySelectorAll<HTMLElement>('[data-boxy-pose]'))

    // ── Medidas en caché: nada de getBoundingClientRect/offsetWidth/innerWidth/scrollY en cada frame ──
    let vw = window.innerWidth
    let vh = window.innerHeight
    let w = el.offsetWidth
    let bodyH = bodyEl.offsetHeight || 1
    /** Scroll nativo como respaldo (sin Lenis); se actualiza en el evento, no se lee en el ticker */
    let nativeY = window.scrollY
    const scrollY = () => lenisRef.current?.scroll ?? nativeY
    /** El hero ya pasó la mitad de la pantalla (su borde de abajo quedó por encima del 50 %) */
    let heroGone = !hero
    /** El footer todavía no entra en el 85 % de arriba de la pantalla */
    let footerAway = true
    let section: HTMLElement | null = null
    let sectionChanged = false
    /** Hay que volver a medir el botón flotante del pedido (abajo a la derecha) */
    let fabDirty = true

    const onResize = () => {
      vw = window.innerWidth
      vh = window.innerHeight
      fabDirty = true
    }
    const onScroll = () => void (nativeY = window.scrollY)
    const onCartBump = () => void (fabDirty = true)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('toy:cart-bump', onCartBump)
    const ro = new ResizeObserver(() => {
      w = el.offsetWidth
      bodyH = bodyEl.offsetHeight || 1
    })
    ro.observe(el)
    ro.observe(bodyEl)

    const observers: IntersectionObserver[] = []
    const watch = (targets: Element[], cb: IntersectionObserverCallback, rootMargin: string) => {
      if (!targets.length) return
      const io = new IntersectionObserver(cb, { rootMargin })
      targets.forEach((t) => io.observe(t))
      observers.push(io)
    }
    // Hero "ido": ya no toca la mitad de abajo de la pantalla (= su borde inferior está sobre el 50 %)
    if (hero) watch([hero], ([e]) => void (heroGone = !e.isIntersecting), '-50% 0px 0px 0px')
    // Footer "lejos": no entra en el 85 % de arriba
    if (footer) watch([footer], ([e]) => void (footerAway = !e.isIntersecting), '0px 0px -15% 0px')
    // Sección actual: la primera que cruza una franja fina al 60 % del alto
    const inside = new Set<Element>()
    watch(
      sectionEls,
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inside.add(e.target)
          else inside.delete(e.target)
        }
        const next = sectionEls.find((s) => inside.has(s)) ?? null
        if (next !== section) {
          section = next
          sectionChanged = true
        }
      },
      '-59.5% 0px -40% 0px',
    )

    const setX = gsap.quickSetter(track.current, 'x', 'px') as Setter
    const setBodyY = gsap.quickSetter(bodyEl, 'y', 'px') as Setter
    const setBodyR = gsap.quickSetter(bodyEl, 'rotate', 'deg') as Setter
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
      return (n ? gsap.quickSetter(n, 'rotate', 'deg') : () => {}) as Setter
    })
    const [setLArm, setRArm, setLLeg, setRLeg] = limbSetters
    /** Escribe solo si el valor cambió (cada escritura invalida estilos) */
    const written = new Map<Setter, number>()
    const put = (set: Setter, v: number, eps = 0.01) => {
      const prev = written.get(set)
      if (prev !== undefined && Math.abs(prev - v) < eps) return
      written.set(set, v)
      set(v)
    }

    let shown = false
    let jumping = false
    let mode: Mode = 'walk'
    let pose: Pose = 'principal'
    let x = 12
    let lastY = scrollY()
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
    let frame = 0
    let bubbleOn = false
    let rightEdge = vw
    /** Salto desde el logo: sitio del Boxy del hero medido al empezar el salto (luego se corrige con el scroll) */
    let from: { cx: number; bottom: number; height: number; y: number; to: number } | null = null
    /** Sección para la que ya se mostró el globo en esta parada (undefined = ninguna) */
    let saidFor: HTMLElement | null | undefined
    const setBubbleX = gsap.quickSetter(bubble.current, 'x', 'px') as Setter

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
      if (v) {
        fabDirty = true
        hop(90)
      } else {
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
      from = null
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
      const y = scrollY()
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
      // Sale del logo empujándose con los brazos (no escribe nada si no cambió)
      if (heroReady) climb?.(handoff >= RISE_END ? 1 : handoff / RISE_END)
      // Asomado y quieto en el logo: no hay nada más que hacer en este frame
      if (mode === 'rest') return
      // Progreso del salto (0 = sobre el logo, 1 = abajo)
      const j = clamp01((handoff - RISE_END) / (1 - RISE_END))
      const e = mode === 'handoff' ? smooth(j) : mode === 'walk' ? 1 : 0

      // ¿Dónde estamos? (hero, footer y sección llegan por IntersectionObserver)
      if (mode === 'walk') setShown((heroReady || heroGone) && footerAway)
      if (sectionChanged) {
        sectionChanged = false
        if (shown && section && mode === 'walk') hop()
      }

      // Zig-zag de lado a lado ligado al scroll
      const margin = vw < 768 ? 8 : 24
      // No pasar por detrás del botón flotante del carrito/catálogo (abajo a la derecha): se mide de vez en cuando
      if (shown && (fabDirty || frame % 90 === 0)) {
        fabDirty = false
        const fab = document.querySelector<HTMLElement>('[data-testid=floating-cart],[data-testid=floating-catalog]')
        const r = fab?.getBoundingClientRect()
        rightEdge = r && r.width ? r.left - 8 : vw - margin
      }
      const travel = Math.max(0, Math.min(vw - margin, rightEdge) - w - margin)
      const t = y / (vh * CROSSING)
      const tri = 1 - Math.abs((t % 2) - 1)
      const target = margin + tri * travel
      const dTarget = target - lastTarget
      lastTarget = target
      x += (target - x) * follow(0.14, dt)

      // Mientras se levanta lo anima el Boxy del hero; escondido abajo (sobre el footer) no se escribe nada
      if (mode === 'rise' || (!shown && !gsap.isTweening(el))) return

      put(setX, x)
      // El globo nunca se sale de la pantalla
      const half = 80
      const center = x + w / 2
      if (bubbleOn) put(setBubbleX, Math.max(0, 8 - (center - half)) - Math.max(0, center + half - (vw - 8)), 0.5)

      if (mode === 'walk' && Math.abs(dTarget) > 0.4) {
        const dir = dTarget > 0 ? 1 : -1
        if (dir !== facing) face(dir)
      }

      // Salto desde el logo: parte del tamaño y sitio del Boxy del hero y llega a su lugar abajo
      if (mode === 'handoff' && heroBoxy) {
        if (!from) {
          // Se mide una sola vez por salto; luego se corrige con el scroll
          const r = heroBoxy.getBoundingClientRect()
          from = { cx: r.left + r.width / 2, bottom: r.bottom, height: r.height, y, to: el.getBoundingClientRect().bottom }
        }
        const s0 = from.height / bodyH
        const arc = Math.sin(j * Math.PI) * Math.min(vh * 0.1, 90)
        liftEl.style.transformOrigin = `${center.toFixed(1)}px 100%`
        setLiftX((from.cx - center) * (1 - e))
        setLiftY((from.bottom - (y - from.y) - from.to) * (1 - e) - arc)
        setLiftS(s0 + (1 - s0) * e)
      }

      // Ciclo de pasos: piernas y brazos se mueven en oposición
      if (scrolled) {
        lastMove = now
        phase += Math.min(Math.abs(dy) / 55, 0.16 * dt * 60)
      }
      const moving = now - lastMove < 140
      walk += ((moving ? 1 : 0) - walk) * follow(0.15, dt)
      if (walk < 0.002) walk = 0
      // En el aire patalea y mueve los brazos aunque ya no haya scroll
      if (mode === 'handoff') phase += dt * 3.2
      const amp = mode === 'handoff' ? Math.max(walk * e, Math.sin(j * Math.PI)) : walk * e
      if (shadow.current) {
        const o = e.toFixed(2)
        if (shadow.current.style.opacity !== o) shadow.current.style.opacity = o
      }
      const s = Math.sin(phase * Math.PI)
      put(setBodyY, -Math.abs(s) * 18 * amp)
      put(setBodyR, s * 7 * amp)
      put(setLLeg, s * 20 * amp)
      put(setRLeg, -s * 20 * amp)
      put(setLArm, -s * 16 * amp)
      put(setRArm, s * 14 * amp)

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
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('toy:cart-bump', onCartBump)
      ro.disconnect()
      observers.forEach((io) => io.disconnect())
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
