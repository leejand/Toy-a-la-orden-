import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'

type ScrollApi = {
  lenis: Lenis | null
  /** Velocidad de scroll suavizada (px/frame) – la usan las marquesinas */
  velocity: { current: number }
  /**
   * Bloquea/desbloquea el scroll suave por motivo (menú, carrito, transición…).
   * El scroll solo se reactiva cuando no queda ningún bloqueo activo.
   */
  lockScroll: (reason: string, locked: boolean) => void
}

const ScrollContext = createContext<ScrollApi>({
  lenis: null,
  velocity: { current: 0 },
  lockScroll: () => {},
})

export const useSmoothScroll = () => useContext(ScrollContext)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const velocity = useRef(0)
  const locks = useRef(new Set<string>())
  const lenisRef = useRef<Lenis | null>(null)

  const lockScroll = useCallback((reason: string, locked: boolean) => {
    if (locked) locks.current.add(reason)
    else locks.current.delete(reason)
    const l = lenisRef.current
    if (!l) return
    if (locks.current.size) l.stop()
    else l.start()
  }, [])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    instance.on('scroll', (e: Lenis) => {
      velocity.current = e.velocity
      ScrollTrigger.update()
    })
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenisRef.current = instance
    if (locks.current.size) instance.stop()
    setLenis(instance)
    ;(window as unknown as { __lenis?: Lenis }).__lenis = instance
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenisRef.current = null
      setLenis(null)
    }
  }, [])

  // Recalcula los ScrollTrigger cuando cambia la altura de la página
  // (filtros del catálogo, imágenes que cargan, navegación atrás/adelante…)
  useEffect(() => {
    let t = 0
    let lastHeight = 0
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (Math.abs(h - lastHeight) < 2) return
      lastHeight = h
      window.clearTimeout(t)
      t = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    ro.observe(document.body)
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  return <ScrollContext.Provider value={{ lenis, velocity, lockScroll }}>{children}</ScrollContext.Provider>
}
