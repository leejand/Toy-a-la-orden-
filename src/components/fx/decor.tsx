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

export function RaysSticker({ className, color = '#FDD501', ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className} {...rest}>
      <g stroke={color} strokeWidth="11" strokeLinecap="round">
        <path d="M30 40 L18 18" />
        <path d="M52 32 L56 8" />
        <path d="M70 46 L90 30" />
      </g>
    </svg>
  )
}

export function Squiggle({ className, color = '#0070D6', ...rest }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg viewBox="0 0 60 20" aria-hidden className={className} {...rest}>
      <path d="M4 12 q7 -10 13 0 t13 0 t13 0 t13 0" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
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
