import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, ListChecks, LayoutDashboard, type LucideIcon } from 'lucide-react'
import { getActivitiesAsync } from '../features/activities/api/activitiesApi'

export type AppView = 'dashboard' | 'activities' | 'tasks'

interface AppLayoutProps {
  children: ReactNode
  activeView: AppView
  onNavigate: (view: AppView) => void
}

interface MenuItem {
  label: string
  icon: LucideIcon
  view?: AppView
}

const menu: MenuItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, view: 'dashboard'},
  { label: 'Actividades', icon: BookOpen, view: 'activities' },
  { label: 'Tareas', icon: ListChecks, view: 'tasks' }
]

export function AppLayout({ children, activeView, onNavigate }: AppLayoutProps) {
  // Contador del sidebar: comparte la misma capa de servicios que el catálogo
  const [totalActivities, setTotalActivities] = useState<number>(0)

  useEffect(() => {
    let isMounted = true
    getActivitiesAsync()
      .then((data) => {
        if (isMounted) setTotalActivities(data.length)
      })
      .catch((error) => {
        console.error('No se pudo cargar el contador de actividades:', error)
      })
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* ===== SIDEBAR (escritorio) ===== */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:sticky md:top-0 md:h-screen shrink-0 justify-between bg-sidebar p-5">
        <div>
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center font-bold text-sidebar shadow-sm">
              SP
            </div>
            <span className="text-xl font-bold tracking-tight text-white">StudyPulse</span>
          </div>

          <nav className="space-y-1.5">
            {menu.map(({ label, icon: Icono, view }) => {
              const isActive = view === activeView
              const isAvailable = view !== undefined

              return (
                <button
                  key={label}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => view && onNavigate(view)}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/15 text-white text-sm font-medium cursor-pointer'
                      : isAvailable
                        ? 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white text-sm font-medium cursor-pointer transition-colors'
                        : 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 text-sm font-medium cursor-not-allowed'
                  }
                >
                  <Icono size={18} strokeWidth={2} />
                  <span className="flex-1 text-left">{label}</span>

                  {isActive && view === 'activities' ? (
                    <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                      {totalActivities}
                    </span>
                  ) : !isAvailable ? (
                    <span className="text-[10px] uppercase tracking-wider">Pronto</span>
                  ) : null}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Estado de sesión (se conecta con JWT en la Unidad 3) */}
        <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
          <p className="text-xs text-white/70 mb-1">Sesión</p>
          <p className="text-sm font-semibold text-white">Modo invitado</p>
        </div>
      </aside>

      {/* ===== HEADER MÓVIL ===== */}
      <header className="md:hidden bg-sidebar px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-sm text-sidebar">
            SP
          </div>
          <span className="font-bold text-lg text-white">StudyPulse</span>
        </div>
        <span className="text-xs bg-white/15 text-white px-2.5 py-1 rounded-md font-medium">
          Invitado
        </span>
      </header>

      {/* ===== ÁREA CENTRAL DE CONTENIDO ===== */}
      {/* pb-24 deja espacio para que la barra inferior no tape las últimas tarjetas */}
      <main className="flex-1 p-6 pb-24 md:p-10">{children}</main>

      {/* ===== BARRA DE NAVEGACIÓN INFERIOR (móvil) ===== */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-surface border-t border-line shadow-[0_-4px_16px_rgba(23,17,55,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3">
          {menu.map(({ label, icon: Icono, view }) => {
            const isActive = view === activeView
            const isAvailable = view !== undefined

            return (
              <button
                key={label}
                type="button"
                disabled={!isAvailable}
                onClick={() => view && onNavigate(view)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={isAvailable ? label : `${label} (próximamente)`}
                className={
                  isActive
                    ? 'flex flex-col items-center justify-center gap-1 py-2.5 text-brand-600 cursor-pointer'
                    : isAvailable
                      ? 'flex flex-col items-center justify-center gap-1 py-2.5 text-ink-muted hover:text-brand-600 cursor-pointer transition-colors'
                      : 'flex flex-col items-center justify-center gap-1 py-2.5 text-ink-subtle/60 cursor-not-allowed'
                }
              >
                <Icono size={21} strokeWidth={isActive ? 2.4 : 2} />
                <span className="text-[11px] font-medium leading-none">{label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
