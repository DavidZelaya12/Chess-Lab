import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

type PanelProps = {
  title: string
  titleId: string
  icon: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}

/** Tarjeta de sección del laboratorio. */
export function Panel({ title, titleId, icon, aside, children, className }: PanelProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn('flex flex-col gap-4 rounded-xl bg-surface-card p-4 md:p-5', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={titleId}
          className="flex items-center gap-2 font-display text-headline-sm text-text-primary"
        >
          <Icon name={icon} className="text-[22px] text-primary" />
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

type SegmentedProps<T extends string | number> = {
  label: string
  options: { value: T; label: ReactNode; disabled?: boolean; title?: string }[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/** Grupo de botones excluyentes con `aria-pressed`. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap gap-1 rounded-lg bg-surface-container-lowest p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={option.disabled}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-label-md transition-colors disabled:cursor-not-allowed disabled:opacity-40',
              active
                ? 'bg-primary-container text-on-primary'
                : 'text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
