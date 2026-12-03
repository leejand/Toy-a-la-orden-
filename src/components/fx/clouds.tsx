import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { Cloud } from './decor'
import { prefersReducedMotion } from './smooth-scroll'

type CloudsProps = {
  /** Posiciones verticales (en %) y tamaños de cada nube */
  items: { top: string; width: string; opacity?: number }[]
  className?: string
  /** Duración base del recorrido horizontal (s) */
  duration?: number
}

/** Nubes que cruzan la pantalla en bucle infinito (como en la referencia) */
export function Clouds({ items, className, duration = 38 }: CloudsProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const timelines: gsap.core.Timeline[] = []
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-cloud]').forEach((cloud, i) => {
        const w = cloud.getBoundingClientRect().width
        const tl = gsap.timeline({ repeat: -1 })
        tl.fromTo(cloud, { x: -w }, { x: () => window.innerWidth + w, ease: 'none', duration: duration * (0.7 + ((i * 37) % 10) / 15) })
        tl.progress(((i + 1) * 0.37) % 1)
        timelines.push(tl)
      })
    }, el)
    // Fuera de pantalla las nubes se pausan (no escriben estilos en cada frame)
    const io = new IntersectionObserver(([entry]) => {
      for (const tl of timelines) tl.paused(!entry.isIntersecting)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      ctx.revert()
    }
  }, [duration])

  return (
    <div ref={root} className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      {items.map((c, i) => (
        <div key={i} data-cloud className="absolute left-0" style={{ top: c.top, width: c.width, opacity: c.opacity ?? 1 }}>
          <Cloud className="w-full" />
        </div>
      ))}
    </div>
  )
}
