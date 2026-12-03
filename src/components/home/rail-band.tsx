import { Rail } from '@/components/fx/rail'
import { RailDot } from '@/components/fx/decor'
import { cn } from '@/lib/utils'

const defaultWords = ['Tu juguete favorito', 'A la orden', 'Peluches', 'Control remoto', 'Pistas', 'Cocinas', 'Scooters', 'Regalos envueltos']

type Props = {
  words?: string[]
  tone?: 'amarillo' | 'pelota' | 'rojo' | 'morado'
  reverse?: boolean
  className?: string
}

const tones = {
  amarillo: 'bg-amarillo text-morado',
  pelota: 'bg-tinta text-white',
  rojo: 'bg-rojo text-amarillo',
  morado: 'bg-morado text-amarillo',
}

export function RailBand({ words = defaultWords, tone = 'amarillo', reverse, className }: Props) {
  return (
    <div className={cn('relative z-10 border-y-2 border-tinta', tones[tone], className)}>
      <Rail speed={1.3} reverse={reverse} className="py-3 md:py-4">
        {words.map((w, i) => (
          <span key={w} className="flex items-center">
            <span className="font-display text-xl tracking-wide uppercase md:text-3xl">{w}</span>
            <RailDot kind={i % 2 ? 'crown' : 'star'} reverse={reverse} />
          </span>
        ))}
      </Rail>
    </div>
  )
}
