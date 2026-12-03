import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })}

let refreshTimer = 0
/**
 * Pide un ScrollTrigger.refresh() agrupado: varias secciones (load, fuentes, cambios de alto) lo piden a la vez
 * y cada refresh mide todos los triggers (layout forzado). Así se hace uno solo.
 */
export function scheduleScrollRefresh(delay = 120) {
  if (typeof window === 'undefined') return
  window.clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), delay)
}

export { gsap, ScrollTrigger }
