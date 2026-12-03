import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { prefersReducedMotion, useSmoothScroll } from './smooth-scroll'

type RailProps = {
  children: ReactNode
  /** px por frame a 60fps */
  speed?: number
  reverse?: boolean
  className?: string
  /** Cuánto influye la velocidad del scroll */
  scrollInfluence?: number
  /** Repeticiones del contenido dentro de cada grupo */
  repeat?: number
}

/**
 * Marquesina infinita al estilo de la referencia: avanza sola y
 * acelera / cambia de sentido según la velocidad del scroll.
 */
export function Rail({ children, speed = 1.2, reverse = false, className, scrollInfluence = 0.5, repeat = 4 }: RailProps) {
  const track = useRef<HTMLDivElement>(null)
  const { velocity } = useSmoothScroll()

  useEffect(() => {
    const el = track.current
    const box = el?.parentElement
    if (!el || !box || prefersReducedMotion()) return
    const group = el.firstElementChild as HTMLElement | null
    if (!group) return
    let width = group.getBoundingClientRect().width
    let boxW = box.clientWidth
    let x = 0
    let dir = 1
    let current = speed

    // Separadores que giran con CSS (estrellas/coronas): son decenas por marquesina y cada animación CSS
    // es una capa compuesta más y obliga a recalcular su estilo en cada frame. Solo giran los que están a
    // la vista: a los demás se les quita la animación (animation-name: none; al volver empieza de nuevo,
    // fuera de la vista). Pausarla no basta: una animación en pausa sigue ocupando su capa.
    const targets =
      typeof el.getAnimations === 'function'
        ? Array.from(
            new Set(
              el
                .getAnimations({ subtree: true })
                .filter((a) => a.effect?.getTiming().iterations === Infinity)
                .map((a) => (a.effect as KeyframeEffect | null)?.target)
                .filter((t): t is HTMLElement => t instanceof HTMLElement),
            ),
          )
        : []
    type Spinner = { node: HTMLElement; left: number; right: number; on: boolean }
    const spinners: Spinner[] = targets.map((node) => ({ node, left: 0, right: 0, on: true }))
    const measure = () => {
      width = group.getBoundingClientRect().width
      boxW = box.clientWidth
      // Posición de cada separador dentro de la pista (el translate de la pista se resta solo)
      const origin = el.getBoundingClientRect().left
      for (const s of spinners) {
        const r = s.node.getBoundingClientRect()
        s.left = r.left - origin
        s.right = r.right - origin
      }
    }
    measure()
    const setSpin = (s: Spinner, on: boolean) => {
      if (s.on === on) return
      s.on = on
      s.node.style.animationName = on ? '' : 'none'
    }
    /** Margen para que el giro ya esté en marcha al entrar (las marquesinas del footer van inclinadas) */
    const SPIN_MARGIN = 120
    const updateSpinners = () => {
      for (const s of spinners) setSpin(s, s.right + x > -SPIN_MARGIN && s.left + x < boxW + SPIN_MARGIN)
    }

    const ro = new ResizeObserver(measure)
    ro.observe(group)
    ro.observe(box)
    // Pausa la marquesina (y todos sus separadores) cuando no está en pantalla
    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) for (const s of spinners) setSpin(s, false)
    })
    io.observe(el)
    const setX = gsap.quickSetter(el, 'x', 'px')
    const tick = (_t: number, delta: number) => {
      if (!visible) return
      const v = velocity.current
      if (Math.abs(v) > 0.2) dir = v > 0 ? 1 : -1
      const target = speed + Math.abs(v) * scrollInfluence
      current += (target - current) * 0.08
      const step = current * dir * (reverse ? 1 : -1) * (delta / 16.67)
      x += step
      if (width > 0) {
        if (x <= -width) x += width
        if (x > 0) x -= width
      }
      setX(x)
      updateSpinners()
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      for (const s of spinners) setSpin(s, true)
    }
  }, [speed, reverse, scrollInfluence, velocity])

  const group = (key: string, hidden: boolean) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {Array.from({ length: repeat }, (_, i) => (
        <div key={i} className="flex shrink-0 items-center" aria-hidden={i > 0 || undefined}>
          {children}
        </div>
      ))}
    </div>
  )

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div ref={track} className="rail-track">
        {group('a', false)}
        {group('b', true)}
      </div>
    </div>
  )
}
