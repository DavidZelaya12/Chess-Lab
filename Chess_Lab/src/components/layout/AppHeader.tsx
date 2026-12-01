import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PROBLEMS, problemPath } from '../../data/problems'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { BrandMark } from './BrandMark'

const linkBase =
  'flex min-h-11 items-center gap-1 rounded-lg px-4 font-display text-label-lg transition-colors'
const linkIdle = 'text-on-surface-variant hover:text-text-primary'
const linkActive = 'bg-surface-container-high text-primary'

type Menu = 'challenges' | 'mobile'

export function AppHeader() {
  const { pathname } = useLocation()
  // El menú abierto queda ligado a la ruta: al navegar se cierra solo.
  const [openMenu, setOpenMenu] = useState<{ menu: Menu; path: string } | null>(
    null,
  )
  const current = openMenu?.path === pathname ? openMenu.menu : null
  const headerRef = useRef<HTMLElement>(null)

  const toggle = (menu: Menu) =>
    setOpenMenu(current === menu ? null : { menu, path: pathname })

  useEffect(() => {
    if (!current) return
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [current])

  const inChallenges = pathname.startsWith('/retos')

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-surface-card shadow-[0_1px_8px_rgba(0,0,0,0.4)]"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-lg"
            aria-label="Chess Algorithm Lab, ir al inicio"
          >
            <BrandMark className="transition-transform group-hover:-translate-y-0.5" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-display text-body-lg font-bold leading-tight tracking-tight text-text-primary transition-colors group-hover:text-primary sm:text-headline-sm sm:leading-none">
                Chess Algorithm Lab
              </span>
              <span className="hidden truncate text-label-sm uppercase text-text-muted min-[400px]:block">
                Suite de investigación CS 4820
              </span>
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(linkBase, isActive ? linkActive : linkIdle)
              }
            >
              Inicio
            </NavLink>
            <div className="relative">
              <button
                type="button"
                aria-expanded={current === 'challenges'}
                aria-controls="challenges-menu"
                onClick={() => toggle('challenges')}
                className={cn(linkBase, inChallenges ? linkActive : linkIdle)}
              >
                Retos
                <Icon
                  name="expand_more"
                  className={cn(
                    'text-[18px] transition-transform',
                    current === 'challenges' && 'rotate-180',
                  )}
                />
              </button>
              <div
                id="challenges-menu"
                hidden={current !== 'challenges'}
                className="absolute left-0 top-full z-50 w-60 pt-1"
              >
                <ul className="flex flex-col gap-1 rounded-lg bg-surface-card p-1 shadow-[0_8px_24px_rgba(0,0,0,0.6)] ring-1 ring-surface-card-hover">
                  <li>
                    <NavLink
                      to="/retos"
                      end
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 rounded-lg px-4 py-2.5 text-body-md transition-colors hover:bg-surface-container-high hover:text-text-primary',
                          isActive ? 'text-primary' : 'text-on-surface-variant',
                        )
                      }
                    >
                      <Icon name="grid_view" className="text-[18px]" />
                      Todos los retos
                    </NavLink>
                  </li>
                  {PROBLEMS.map((problem) => (
                    <li key={problem.id}>
                      <NavLink
                        to={problemPath(problem.id)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2 rounded-lg px-4 py-2.5 text-body-md transition-colors hover:bg-surface-container-high hover:text-text-primary',
                            isActive ? 'text-primary' : 'text-on-surface-variant',
                          )
                        }
                      >
                        <span className="flex size-5 items-center justify-center rounded bg-surface-container-lowest text-label-sm text-primary">
                          {problem.id}
                        </span>
                        {problem.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <NavLink
              to="/ayuda"
              className={({ isActive }) =>
                cn(linkBase, isActive ? linkActive : linkIdle)
              }
            >
              Ayuda y diccionario
            </NavLink>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <p className="hidden items-center rounded-lg bg-surface-container px-4 py-1.5 text-label-sm uppercase lg:flex">
            <span className="mr-1 text-text-muted">Motor:</span>
            <span className="text-primary">En definición</span>
          </p>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-lg text-on-surface hover:bg-surface-card-hover md:hidden"
            aria-expanded={current === 'mobile'}
            aria-controls="mobile-menu"
            aria-label={current === 'mobile' ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => toggle('mobile')}
          >
            <Icon name={current === 'mobile' ? 'close' : 'menu'} className="text-[26px]" />
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Principal"
        hidden={current !== 'mobile'}
        className="border-t border-surface-card-hover bg-surface-card px-4 pb-4 pt-2 md:hidden"
      >
        <ul className="flex flex-col gap-1">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(linkBase, 'w-full', isActive ? linkActive : linkIdle)
              }
            >
              <Icon name="home" className="mr-2 text-[20px]" />
              Inicio
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/retos"
              end
              className={({ isActive }) =>
                cn(linkBase, 'w-full', isActive ? linkActive : linkIdle)
              }
            >
              <Icon name="grid_view" className="mr-2 text-[20px]" />
              Retos
            </NavLink>
            <ul className="ml-7 mt-1 flex flex-col gap-1 border-l border-surface-card-hover pl-3">
              {PROBLEMS.map((problem) => (
                <li key={problem.id}>
                  <NavLink
                    to={problemPath(problem.id)}
                    className={({ isActive }) =>
                      cn(
                        linkBase,
                        'w-full text-body-md',
                        isActive ? linkActive : linkIdle,
                      )
                    }
                  >
                    {problem.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </li>
          <li>
            <NavLink
              to="/ayuda"
              className={({ isActive }) =>
                cn(linkBase, 'w-full', isActive ? linkActive : linkIdle)
              }
            >
              <Icon name="menu_book" className="mr-2 text-[20px]" />
              Ayuda y diccionario
            </NavLink>
          </li>
        </ul>
        <p className="mt-3 flex items-center rounded-lg bg-surface-container px-4 py-2 text-label-sm uppercase">
          <span className="mr-1 text-text-muted">Motor:</span>
          <span className="text-primary">En definición</span>
        </p>
      </nav>
    </header>
  )
}
