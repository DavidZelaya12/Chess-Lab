import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type Tone = 'neutral' | 'dark' | 'primary' | 'solid'

type BadgeProps = {
  children: ReactNode
  tone?: Tone
  icon?: string
  /** Punto de estado a la izquierda (verde). */
  dot?: boolean
  className?: string
}

/** Etiqueta rectangular (4–6 px de radio, nunca píldora). */
export function Badge({
  children,
  tone = 'neutral',
  icon,
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-label-md',
        tone === 'neutral' && 'bg-surface-card text-on-surface-variant',
        tone === 'dark' && 'bg-surface-container-lowest text-on-surface-variant',
        tone === 'primary' && 'bg-surface-container-lowest text-primary',
        tone === 'solid' && 'bg-primary-container text-on-primary',
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full bg-primary"
        />
      )}
      {icon && <Icon name={icon} className="text-[16px]" />}
      {children}
    </span>
  )
}
