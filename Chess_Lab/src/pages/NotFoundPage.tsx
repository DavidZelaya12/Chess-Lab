import { ChessBoard } from '../components/board/ChessBoard'
import { ButtonLink } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'
import { parseFen } from '../lib/chess'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Rey negro ahogado en h8: no está en jaque, pero no tiene jugadas legales. */
const STALEMATE = parseFen('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1')

export function NotFoundPage() {
  useDocumentTitle('Página no encontrada')

  return (
    <section className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-4 py-12 md:px-8 lg:grid-cols-2 lg:py-16">
      <div className="flex flex-col items-start gap-5">
        <Eyebrow icon="block">Error 404 • Tablas por ahogado</Eyebrow>
        <h1 className="text-headline-xl-mobile text-text-primary md:text-headline-xl">
          Rey ahogado: esta ruta no tiene movimientos legales
        </h1>
        <p className="max-w-xl text-body-lg text-text-muted">
          La página que buscas no existe o cambió de casilla. Vuelve al inicio o
          elige uno de los retos del laboratorio.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink to="/" icon="home">
            Volver al inicio
          </ButtonLink>
          <ButtonLink to="/retos" variant="secondary" icon="grid_view">
            Ver los retos
          </ButtonLink>
        </div>
      </div>
      <div className="flex justify-center lg:justify-end">
        <ChessBoard
          label="Posición de rey ahogado: rey negro en h8, dama blanca en g6 y rey blanco en f7"
          position={STALEMATE}
          marks={{ h8: 'active' }}
          className="w-full max-w-[420px]"
        />
      </div>
    </section>
  )
}
