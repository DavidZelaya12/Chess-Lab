import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

type LabCardProps = {
  /** Antetítulo verde, p. ej. “Card 1: Definición del problema”. */
  eyebrow: string
  icon: string
  /** Etiqueta monoespaciada a la derecha. */
  tag?: ReactNode
  title?: string
  titleId?: string
  children: ReactNode
  className?: string
}

export function LabCard({
  eyebrow,
  icon,
  tag,
  title,
  titleId,
  children,
  className,
}: LabCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn('flex flex-col gap-4 rounded-xl bg-surface-card p-5 md:p-6', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-display text-label-md uppercase tracking-wider text-primary">
          <Icon name={icon} className="text-[18px]" />
          {eyebrow}
        </p>
        {tag && (
          <span className="font-mono text-label-sm text-text-muted">{tag}</span>
        )}
      </div>
      {title && (
        <h2
          id={titleId}
          className="text-headline-lg-mobile text-text-primary md:text-headline-md xl:text-headline-lg-mobile"
        >
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}
