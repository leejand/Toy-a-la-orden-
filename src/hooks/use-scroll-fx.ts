import { useEffect, type RefObject } from 'react'
import { gsap, scheduleScrollRefresh } from '@/lib/gsap'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'

/**
 * Animaciones declarativas por atributos dentro de un contenedor:
 *  - data-reveal[="delay"]  → aparece con desplazamiento + escala al entrar en pantalla
 *  - data-pop               → sticker que "salta" con rebote elástico
 *  - data-parallax="0.2"    → desplazamiento vertical ligado al scroll
 *  - data-spin="180"        → rota según el progreso del scroll
 *  - data-grow              → bloques que crecen en horizontal (scaleX)
 */
export function useScrollFx(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]', root)
      reveals.forEach((el) => {
        const delay = parseFloat(el.dataset.reveal || '0') || 0
        // opacity (no autoAlpha/visibility) para que el contenido siga siendo enfocable con teclado
        const tween = gsap.fromTo(
          el,
          { y: 56, scale: 1.06, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            delay,
            ease: 'power3.out',
            // Sin translate3d: cada reveal no se sube a su propia capa compuesta (en móvil eran cientos
            // de capas creadas y destruidas por pasada de scroll); al terminar quedan sin transform
            force3D: false,
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
        // Si el foco llega antes que el scroll, revela de inmediato
        el.addEventListener('focusin', () => tween.progress(1), { once: true })
      })

      gsap.utils.toArray<HTMLElement>('[data-pop]', root).forEach((el) => {
        const delay = parseFloat(el.dataset.pop || '0') || 0
        gsap.fromTo(
          el,
          { scale: 0, rotate: -25 },
          {
            scale: 1,
            rotate: 0,
            duration: 1.1,
            delay,
            ease: 'elastic.out(1,0.5)',
            force3D: false,
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-grow]', root).forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1,
            ease: 'expo.out',
            delay: parseFloat(el.dataset.grow || '0') || 0,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.2')
        gsap.fromTo(
          el,
          { yPercent: speed * 60 },
          {
            yPercent: -speed * 60,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      gsap.utils.toArray<HTMLElement>('[data-spin]', root).forEach((el) => {
        const deg = parseFloat(el.dataset.spin || '180')
        gsap.to(el, {
          rotate: deg,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      })
    }, root)
    // Cada sección que usa el hook pide un refresh al cargar imágenes/fuentes: se agrupan en uno solo
    const refresh = () => scheduleScrollRefresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh).catch(() => {})
    return () => {
      window.removeEventListener('load', refresh)
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
