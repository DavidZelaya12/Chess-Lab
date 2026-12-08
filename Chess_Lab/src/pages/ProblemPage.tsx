import { useParams } from 'react-router-dom'
import { ChessBoard } from '../components/board/ChessBoard'
import { getProblem } from '../data/problems'
import type { Problem } from '../data/types'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { NotFoundPage } from './NotFoundPage'
import { Problem1Page } from './Problem1Page'
import { Problem2Page } from './Problem2Page'
import { Problem3Page } from './Problem3Page'

/** Resuelve `/retos/:problemId`; un id inválido muestra la 404. */
export function ProblemRoute() {
  const { problemId } = useParams()
  const problem = getProblem(Number(problemId))
  if (!problem || String(problem.id) !== problemId) return <NotFoundPage />
  if (problem.id === 1) return <Problem1Page problem={problem} />
  if (problem.id === 2) return <Problem2Page problem={problem} />
  if (problem.id === 3) return <Problem3Page problem={problem} />
  return <ProblemPage key={problem.id} problem={problem} />
}

/** Plantilla: solo título y tablero hasta que se defina el algoritmo. */
function ProblemPage({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-center text-headline-lg-mobile text-text-primary sm:text-headline-xl-mobile lg:text-headline-xl">
        {problem.name}
      </h1>
      <ChessBoard label={`Tablero de ${problem.name}`} className="w-full max-w-[620px]" />
    </div>
  )
}
