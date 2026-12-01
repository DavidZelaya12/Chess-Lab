import type { Colocacion, Verificacion } from '../../lib/independentSet'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { Panel } from './Panel'

type VerificationPanelProps = {
  placements: Colocacion[]
  verification: Verificacion
  total: number
  /** Óptimo garantizado (algún exacto terminó) con la misma configuración. */
  optimum: number | null
  describe: (placement: Colocacion) => string
}

/** Resultado de `verificar` sobre la colocación manual (O(k²)). */
export function VerificationPanel({
  placements,
  verification,
  total,
  optimum,
  describe,
}: VerificationPanelProps) {
  const k = placements.length
  const { valida, conflictos } = verification

  return (
    <Panel
      title="Tu colocación"
      titleId="verification-title"
      icon="fact_check"
      aside={<span className="text-body-sm text-text-muted">Verificación O(k²)</span>}
    >
      {k === 0 ? (
        <p className="text-body-md text-text-muted">
          Elige “Colocar piezas” y pulsa casillas del tablero. Cada cambio se verifica al momento comparando todos los pares de piezas.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <p
            role="status"
            className={cn(
              'flex items-start gap-2 rounded-lg p-3 text-body-md',
              valida ? 'bg-primary-container/15 text-on-surface' : 'bg-danger/15 text-on-surface',
            )}
          >
            <Icon
              name={valida ? 'check_circle' : 'error'}
              filled
              className={cn('text-[22px]', valida ? 'text-primary' : 'text-error')}
            />
            <span>
              {valida ? (
                <>
                  <strong className="text-text-primary">Válida:</strong> {k} de {total}{' '}
                  {k === 1 ? 'pieza' : 'piezas'} sin ataques entre sí.
                </>
              ) : (
                <>
                  <strong className="text-text-primary">
                    {conflictos.length} {conflictos.length === 1 ? 'conflicto' : 'conflictos'}:
                  </strong>{' '}
                  hay piezas que se atacan (marcadas en rojo).
                </>
              )}
              {valida && optimum !== null && (
                <span className="block text-body-sm text-text-muted">
                  {k === optimum
                    ? 'Igualas al óptimo: es una colocación máxima.'
                    : `El óptimo es ${optimum}. Te ${optimum - k === 1 ? 'falta 1 pieza' : `faltan ${optimum - k} piezas`}.`}
                </span>
              )}
            </span>
          </p>

          {conflictos.length > 0 && (
            <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto text-body-sm text-on-surface-variant">
              {conflictos.map(([a, b]) => (
                <li key={`${a}-${b}`} className="flex items-center gap-1.5">
                  <Icon name="swords" className="text-[16px] text-error" />
                  {describe(placements[a])} ↔ {describe(placements[b])}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Panel>
  )
}
