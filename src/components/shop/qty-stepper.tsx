import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MAX_QTY } from '@/lib/cart'

type Props = {
  value: number
  onChange: (n: number) => void
  min?: number
  label: string
  size?: 'sm' | 'md'
  className?: string
}

export function QtyStepper({ value, onChange, min = 1, label, size = 'md', className }: Props) {
  const btn =
    'grid place-items-center rounded-full bg-white text-tinta transition-transform duration-200 ease-[var(--ease-bounce)] hover:scale-110 active:scale-90 disabled:opacity-40 disabled:hover:scale-100'
  const dims = size === 'sm' ? 'size-10' : 'size-11'
  return (
    <div
      role="group"
      aria-label={`Cantidad de ${label}`}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border-[3px] border-tinta bg-crema text-tinta p-1 shadow-[0_3px_0_0_#151837]',
        className,
      )}
    >
      <button
        type="button"
        className={cn(btn, dims)}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Quitar uno de ${label}`}
      >
        <Minus className="size-4" strokeWidth={3} />
      </button>
      <output aria-live="polite" className={cn('min-w-8 text-center font-display', size === 'sm' ? 'text-base' : 'text-lg')}>
        {value}
      </output>
      <button
        type="button"
        className={cn(btn, dims)}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label={`Agregar uno más de ${label}`}
      >
        <Plus className="size-4" strokeWidth={3} />
      </button>
    </div>
  )
}
