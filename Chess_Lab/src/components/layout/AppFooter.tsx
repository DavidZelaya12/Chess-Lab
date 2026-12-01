import { Link } from 'react-router-dom'

const YEAR = 2026

export function AppFooter() {
  return (
    <footer className="border-t border-surface-card bg-surface-container-lowest">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-8 text-center md:px-8 lg:flex-row lg:text-left">
        <div className="flex flex-col items-center gap-1 lg:items-start">
          <span className="font-display text-headline-sm tracking-tight text-text-primary">
            Chess Algorithm Lab
          </span>
          <p className="text-body-sm text-text-muted">
            Diseñado y construido por el equipo de algoritmos
          </p>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          <Link to="/retos" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">
            Retos
          </Link>
          <Link to="/ayuda" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">
            Reglas y diccionario
          </Link>
          <Link to="/ayuda#reglas" className="text-body-sm text-text-muted transition-colors hover:text-text-primary">
            Reglas especiales
          </Link>
        </nav>
        <div className="flex flex-col items-center gap-1 lg:items-end">
          <span className="text-label-md text-secondary">
            CS 4820: Análisis de algoritmos y complejidad computacional
          </span>
          <p className="text-body-sm text-on-surface-variant">
            © {YEAR} Chess Algorithm Lab.
          </p>
        </div>
      </div>
    </footer>
  )
}
