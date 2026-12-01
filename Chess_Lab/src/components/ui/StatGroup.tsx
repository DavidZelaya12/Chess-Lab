import { cn } from '../../lib/cn'

type Stat = { label: string; value: string; highlight?: boolean }

type StatGroupProps = {
  stats: Stat[]
  className?: string
}

/** Tira de métricas rápidas (3 columnas) con marco oscuro. */
export function StatGroup({ stats, className }: StatGroupProps) {
  return (
    <dl
      className={cn(
        'grid grid-cols-3 gap-1 rounded-lg bg-surface-card p-1 ring-2 ring-surface-container',
        className,
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-md bg-surface-container-low px-2 py-3 text-center sm:min-w-32 sm:px-4"
        >
          <dt className="text-label-sm uppercase text-text-muted">{stat.label}</dt>
          <dd
            className={cn(
              'font-display text-body-lg font-bold sm:text-headline-sm',
              stat.highlight ? 'text-primary' : 'text-text-primary',
            )}
          >
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
