import { useId, type KeyboardEvent, type Ref } from 'react'
import { Check, CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Selector de modelo/color (radio accesible con flechas del teclado).
 * La opción elegida llega al carrito y al mensaje de WhatsApp.
 */
export function VariantPicker({
  ref,
  label,
  options,
  value,
  error,
  onChange,
  className,
}: {
  ref?: Ref<HTMLDivElement>
  label: string
  options: string[]
  value?: string
  error?: boolean
  onChange: (value: string) => void
  className?: string
}) {
  const id = useId()
  const current = value ? options.indexOf(value) : -1

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
    const next = (Math.max(current, dir === 1 ? -1 : 0) + dir + options.length) % options.length
    onChange(options[next])
    e.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')[next]?.focus()
  }

  return (
    <div ref={ref} className={className} data-testid="variant-picker">
      <p id={`${id}-label`} className="text-lg font-semibold">
        {label}: <span className="text-amarillo">{value ?? 'elige una opción'}</span>
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={error || undefined}
        aria-required
        className="mt-3 flex flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {options.map((o, i) => {
          const checked = o === value
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked || (current === -1 && i === 0) ? 0 : -1}
              onClick={() => onChange(o)}
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[3px] px-4 py-1.5 text-base font-semibold transition-[background-color,translate,box-shadow] duration-200',
                checked
                  ? 'border-tinta bg-amarillo text-tinta shadow-[0_3px_0_0_#151837]'
                  : 'border-tinta bg-white text-tinta hover:-translate-y-0.5',
                error && !checked && 'border-rojo',
              )}
            >
              {checked && <Check className="size-4" strokeWidth={3} aria-hidden />}
              {o}
            </button>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex w-fit items-center gap-2 rounded-xl bg-amarillo px-3 py-1.5 font-semibold text-tinta">
          <CircleAlert className="size-5 shrink-0" aria-hidden /> Elige {label.toLowerCase() === 'figura' ? 'una figura' : `un ${label.toLowerCase()}`} para agregarlo a tu pedido.
        </p>
      )}
    </div>
  )
}
