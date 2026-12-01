import type { RuleEntry } from '../../data/types'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

type RuleItemProps = {
  rule: RuleEntry
  number: number
  open: boolean
  onToggle: () => void
}

export function RuleItem({ rule, number, open, onToggle }: RuleItemProps) {
  const panelId = `regla-${rule.id}-panel`
  const buttonId = `regla-${rule.id}`

  return (
    <li className="overflow-hidden rounded-lg bg-surface-container">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full scroll-mt-20 items-center gap-3 p-3 text-left transition-colors hover:bg-surface-container-high sm:gap-4 sm:p-4 md:px-5"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-card font-display text-label-lg text-primary sm:size-9">
            {number}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-display text-body-lg font-bold text-text-primary sm:text-headline-sm md:text-headline-md">
              {rule.title}
            </span>
            <span className="font-body text-body-sm text-text-muted">{rule.summary}</span>
          </span>
          <Icon
            name="expand_more"
            className={cn(
              'text-[24px] text-on-surface-variant motion-safe:transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
        className="border-t border-surface-card px-3 pb-5 pt-4 sm:px-4 md:pl-[4.75rem] md:pr-5"
      >
        <div className="flex flex-col gap-3 text-body-md text-on-surface-variant">
          {rule.paragraphs.map((paragraph) => (
            <p key={paragraph.text}>
              {paragraph.label && (
                <strong className="font-bold text-text-primary">{paragraph.label}: </strong>
              )}
              {paragraph.text}
            </p>
          ))}
          {rule.bullets && (
            <ul className="flex flex-col gap-1.5">
              {rule.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <Icon name="check_small" className="text-[20px] text-primary" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 rounded-lg border-l-4 border-primary-container bg-surface-card p-3">
            <p className="flex items-center gap-1.5 font-display text-label-md uppercase tracking-wider text-primary">
              <Icon name="memory" className="text-[16px]" />
              {rule.engineNote.label}
            </p>
            {rule.engineNote.code && (
              <code className="scrollbar-none overflow-x-auto whitespace-nowrap rounded bg-surface-container-lowest px-2 py-1 font-mono text-body-sm text-on-surface">
                {rule.engineNote.code}
              </code>
            )}
            <p className="text-body-sm">{rule.engineNote.text}</p>
          </div>
        </div>
      </div>
    </li>
  )
}
