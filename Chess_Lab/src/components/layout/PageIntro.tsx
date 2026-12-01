import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Eyebrow } from '../ui/Eyebrow'

type PageIntroProps = {
  eyebrow: ReactNode
  eyebrowIcon?: string
  title: ReactNode
  description?: ReactNode
  /** Contenido a la derecha (métricas, badges). */
  aside?: ReactNode
  className?: string
}

/** Franja superior de página: antetítulo, H1, descripción y lateral opcional. */
export function PageIntro({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  aside,
  className,
}: PageIntroProps) {
  return (
    <section className={cn('bg-surface-container-low', className)}>
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 md:px-8 lg:flex-row lg:items-end">
        <div className="flex max-w-3xl min-w-0 flex-col gap-2">
          <Eyebrow icon={eyebrowIcon}>{eyebrow}</Eyebrow>
          <h1 className="text-headline-xl-mobile text-text-primary md:text-headline-xl">
            {title}
          </h1>
          {description && (
            <p className="text-body-lg text-on-surface-variant">{description}</p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </section>
  )
}
