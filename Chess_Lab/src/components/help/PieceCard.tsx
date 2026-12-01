import { Link } from 'react-router-dom'
import type { PieceEntry } from '../../data/types'
import { PIECE_IMAGES, type PieceCode } from '../../lib/chess'
import { MiniBoard } from '../board/MiniBoard'
import { Icon } from '../ui/Icon'

const CODES: Record<PieceEntry['id'], PieceCode> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: 'P',
}

export function PieceCard({ piece }: { piece: PieceEntry }) {
  const image = PIECE_IMAGES[CODES[piece.id]]
  const titleId = `pieza-${piece.id}`

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col gap-5 rounded-lg bg-surface-card p-5 md:p-6"
    >
      <header className="flex items-start gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest p-1.5">
          <img src={image} alt="" className="size-full" />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <h3 id={titleId} className="font-display text-headline-md text-text-primary">
              {piece.name}{' '}
              <span className="font-body text-body-lg font-medium text-text-muted">
                ({piece.englishName})
              </span>
            </h3>
            <p className="text-label-md uppercase tracking-wider text-primary">
              {piece.tagline}
            </p>
          </div>
          <span className="rounded bg-surface-container-lowest px-2 py-1 text-label-md text-primary">
            {piece.value}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 rounded-lg bg-surface-container p-3 min-[400px]:grid-cols-[minmax(0,9rem)_1fr] md:max-lg:grid-cols-1">
        <MiniBoard
          spec={piece.board}
          pieceImage={image}
          className="mx-auto w-full max-w-[9rem]"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-display text-label-lg text-text-primary">
            {piece.vectorTitle}:
          </p>
          <code className="rounded bg-surface-container-lowest px-2 py-1 font-mono text-body-sm text-on-surface [overflow-wrap:anywhere]">
            {piece.vectorFormula}
          </code>
          <p className="text-body-sm text-on-surface-variant">{piece.reach}</p>
        </div>
      </div>

      <ul className="flex flex-1 flex-col gap-2">
        {piece.notes.map((note) => (
          <li key={note.title} className="flex items-start gap-2 text-body-md text-on-surface-variant">
            <Icon name="check_circle" className="mt-0.5 text-[18px] text-primary" />
            <span>
              <strong className="font-bold text-text-primary">{note.title}:</strong>{' '}
              {note.body}
            </span>
          </li>
        ))}
      </ul>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-label-sm text-text-muted">
        <span>
          Símbolo FIDE: <span className="text-on-surface">{piece.fide}</span>
          {piece.fideNote && <span> {piece.fideNote}</span>}
        </span>
        {piece.specialRule && (
          <Link to={{ hash: '#regla-en-passant' }} className="text-on-surface hover:text-primary hover:underline">
            Regla especial: {piece.specialRule}
          </Link>
        )}
      </footer>
    </article>
  )
}
