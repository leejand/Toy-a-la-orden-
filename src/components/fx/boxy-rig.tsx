import type { CSSProperties, RefObject } from 'react'
import { cn } from '@/lib/utils'

/**
 * Boxy articulado: la pose principal cortada en capas (scripts/boxy-rig.py) para mover
 * brazos y piernas. En reposo se ve idéntico a /brand/boxy/principal.webp (600×753).
 */
export type Limb = 'larm' | 'rarm' | 'lleg' | 'rleg'
export type RigLimbs = Partial<Record<Limb, HTMLImageElement | null>>

/** Articulaciones (hombros y caderas) en % de la imagen */
const PIVOTS: Record<Limb, string> = {
  larm: '33.3% 51.8%',
  rarm: '80% 49.4%',
  lleg: '44.7% 61.9%',
  rleg: '62% 59.8%',
}

/** De atrás hacia adelante: el brazo del pulgar y las piernas van detrás del cuerpo */
const LAYERS = ['rarm', 'lleg', 'rleg', 'body', 'larm'] as const

export function BoxyRig({ limbs, className, style }: { limbs?: RefObject<RigLimbs>; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn('relative aspect-[600/753]', className)} style={style}>
      {LAYERS.map((name) => (
        <img
          key={name}
          ref={
            name === 'body' || !limbs
              ? undefined
              : (n) => {
                  limbs.current[name] = n
                }
          }
          data-limb={name === 'body' ? undefined : name}
          src={`/brand/boxy/rig/${name}.webp`}
          alt=""
          width={600}
          height={753}
          draggable={false}
          className="absolute inset-0 size-full"
          style={name === 'body' ? undefined : { transformOrigin: PIVOTS[name] }}
        />
      ))}
    </div>
  )
}
