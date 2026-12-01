import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'

/** Al cambiar de ruta sube al inicio, o al ancla si la URL trae `#`. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    // Las páginas son lazy: reintenta unos frames hasta que exista el ancla.
    let frame = 0
    let attempts = 0
    const seek = () => {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView()
      } else if (attempts++ < 60) {
        frame = requestAnimationFrame(seek)
      }
    }
    seek()
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
  return null
}

function PageFallback() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center p-16 text-body-md text-text-muted">
      Cargando…
    </div>
  )
}

export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#contenido"
        className="sr-only z-[60] rounded-lg bg-primary-container px-4 py-2 font-display text-label-lg text-text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <ScrollManager />
      <AppHeader />
      <main id="contenido" className="flex flex-1 flex-col">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  )
}
