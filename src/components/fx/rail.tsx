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
    if (!el || prefersReducedMotion()) return
    const group = el.firstElementChild as HTMLElement | null
    if (!group) return
    let width = group.getBoundingClientRect().width
    let x = 0
    let dir = 1
    let current = speed
    const ro = new ResizeObserver(() => {
      width = group.getBoundingClientRect().width
    })
    ro.observe(group)
    // Pausa la marquesina cuando no está en pantalla
    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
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
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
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
