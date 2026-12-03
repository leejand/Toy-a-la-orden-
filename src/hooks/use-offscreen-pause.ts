import { useEffect, type RefObject } from 'react'

/**
 * Marca el contenedor con `data-offscreen` mientras está fuera de pantalla (con un margen para que las
 * animaciones arranquen antes de verse). En styles.css las animaciones CSS decorativas en bucle
 * (animate-spin-slow, animate-bob, animate-wiggle, animate-float) se apagan dentro de un contenedor marcado:
 * así no recalculan estilo en cada frame ni ocupan capas compuestas mientras nadie las ve.
 */
export function useOffscreenPause(ref: RefObject<HTMLElement | null>, margin = '120px') {
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => el.toggleAttribute('data-offscreen', !entry.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => {
      io.disconnect()
      el.removeAttribute('data-offscreen')
    }
  }, [ref, margin])
}
