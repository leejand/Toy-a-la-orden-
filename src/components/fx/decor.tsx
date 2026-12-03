import type { CSSProperties, SVGProps } from 'react'
import { cn } from '@/lib/utils'

const INK = '#151837'

export function StarSticker({ color = '#FDD501', className, ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} {...rest}>
      <path
        d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36 Z"
        fill={color}
        stroke={INK}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CrownSticker({ className, color = '#FDD501', ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 300 200" aria-hidden className={className} {...rest}>
      <path
        d="M30 150 L40 50 L100 110 L150 30 L200 110 L260 50 L270 150 Q150 180 30 150 Z"
        fill="none"
        stroke={color}
        strokeWidth="20"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Cloud({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 220 110" aria-hidden className={cn('block', className)} style={style}>
      <path
        d="M40 96 C14 96 6 70 26 60 C20 34 52 22 70 38 C78 12 120 6 134 34 C150 18 186 26 184 54 C210 56 214 94 186 96 Z"
        fill="#ffffff"
      />
      <path d="M48 84 C70 90 150 90 176 84" fill="none" stroke="#E8DDF3" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

/** Separador de las marquesinas: corona o estrella girando */
export function RailDot({ kind = 'star', reverse = false }: { kind?: 'star' | 'crown'; reverse?: boolean }) {
  return (
    <span
      className={cn('mx-5 inline-flex size-8 shrink-0 items-center justify-center md:size-9', 'animate-spin-slow')}
      style={{ animationDirection: reverse ? 'reverse' : 'normal' }}
      aria-hidden
    >
      {kind === 'star' ? <StarSticker className="size-full" /> : <CrownSticker className="size-full" />}
    </span>
  )
}

/** Destello de tres rayitas (como los que acompañan a Boxy en el manual de marca) */
export function Sparkle({ color = '#FDD501', className, ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} {...rest}>
      <g stroke={color} strokeWidth="11" strokeLinecap="round" fill="none">
        <path d="M18 40 L44 52" />
        <path d="M40 10 L54 40" />
        <path d="M76 12 L66 42" />
      </g>
    </svg>
  )
}

/** Subrayado hecho a mano */
export function Squiggle({ color = '#FDD501', className, ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden className={className} {...rest}>
      <path d="M4 16 C40 4 70 22 104 12 S170 4 204 14 S262 20 296 8" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}

/** Estallido (estrella de muchas puntas) para poner detrás de un producto */
export function Burst({ color = '#FDD501', className, style }: { color?: string; className?: string; style?: CSSProperties }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    const r = i % 2 === 0 ? 50 : 42
    return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} style={style}>
      <polygon points={points} fill={color} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  )
}

/** Confeti del patrón de marca: puntos y estrellitas en los colores del manual */
export function Confetti({ className }: { className?: string }) {
  const star = 'M0 -10 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1 z'
  return (
    <svg viewBox="0 0 240 240" aria-hidden className={className}>
      <path transform="translate(30 34) scale(1.4)" d={star} fill="#FDD501" />
      <path transform="translate(186 150) scale(1.1)" d={star} fill="#92C918" />
      <circle cx="120" cy="60" r="7" fill="#D50423" />
      <circle cx="210" cy="40" r="5" fill="#FCF3E6" />
      <circle cx="60" cy="170" r="6" fill="#FF8FB1" />
      <circle cx="150" cy="210" r="4" fill="#FDD501" />
    </svg>
  )
}
