import { useEffect } from 'react'
import { useLocation } from '@tanstack/react-router'
import { prefersReducedMotion } from './smooth-scroll'

/**
 * Pausa las animaciones CSS infinitas (animate-bob, wiggle, spin-slow…) mientras su elemento no está en pantalla.
 *
 * Cada animación CSS en marcha es una capa compuesta más y obliga a recalcular el estilo de su elemento en
 * cada frame en que el hilo principal pinta algo (con GSAP/Lenis/Boxy eso es casi siempre al hacer scroll),
 * aunque esté lejísimos de la vista. Fuera de pantalla se les quita la animación (animation-name: none, que a
 * diferencia de pausarla también suelta la capa); al volver empieza de nuevo. Las marquesinas (`.rail-track`)
 * gestionan sus propios separadores.
 * Se vuelve a buscar en cada cambio de ruta; lo que aparezca después simplemente sigue animándose.
 */
export function OffscreenAnimations() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (prefersReducedMotion() || typeof document.getAnimations !== 'function' || typeof IntersectionObserver === 'undefined') return
    const managed = new Set<HTMLElement | SVGElement>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement | SVGElement
          const name = entry.isIntersecting ? '' : 'none'
          if (node.style.animationName !== name) node.style.animationName = name
        }
      },
      { rootMargin: '120px 0px' },
    )
    const scan = () => {
      for (const anim of document.getAnimations()) {
        if (!(anim instanceof CSSAnimation) || anim.effect?.getTiming().iterations !== Infinity) continue
        const target = (anim.effect as KeyframeEffect | null)?.target
        if (!(target instanceof HTMLElement || target instanceof SVGElement) || managed.has(target) || target.closest('.rail-track')) continue
        managed.add(target)
        io.observe(target)
      }
    }
    // Tras montar la ruta (y otra vez cuando terminan de entrar imágenes/reveals)
    const timers = [window.setTimeout(scan, 300), window.setTimeout(scan, 2500)]
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      io.disconnect()
      for (const node of managed) node.style.animationName = ''
    }
  }, [pathname])

  return null
}
