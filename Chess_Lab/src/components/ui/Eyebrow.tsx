import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type EyebrowProps = {
  children: ReactNode
  icon?: string
  className?: string
}

/** Antetítulo en versalitas verdes, como “Manual de consulta • Reglas FIDE”. */
export function Eyebrow({ children, icon, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-center gap-1.5 font-display text-label-md uppercase tracking-wider text-primary',
        className,
      )}
    >
      {icon && <Icon name={icon} className="text-[16px]" />}
      {children}
    </p>
  )
}
