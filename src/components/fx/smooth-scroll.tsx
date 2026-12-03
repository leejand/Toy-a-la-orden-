import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, scheduleScrollRefresh } from '@/lib/gsap'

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
    // Primero en el ticker (prioritize): Lenis mueve el scroll y ScrollTrigger lo lee con el layout limpio,
    // antes de que tweens, marquesinas y Boxy escriban estilos en este frame. Si va al final (los hijos
    // registran sus tickers antes que este efecto), esa lectura obliga a recalcular estilos a mitad de frame
    gsap.ticker.add(tick, false, true)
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
    let lastHeight = 0
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (Math.abs(h - lastHeight) < 2) return
      lastHeight = h
      scheduleScrollRefresh(150)
    })
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [])

  return <ScrollContext.Provider value={{ lenis, velocity, lockScroll }}>{children}</ScrollContext.Provider>
}
