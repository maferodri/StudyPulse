import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flag,
  ListChecks,
  Plus,
  TrendingUp,
} from 'lucide-react'
import type { DashboardSummary, PriorityLevel } from '../types/dashboard.types'
import { getDashboardSummaryAsync } from '../api/dashboardApi'
import { extractBackendErrorMessage } from '../../../shared/api/httpClient'
import type { TaskStatus } from '../../tasks/types/task.types'
import { updateTaskAsync } from '../../tasks/api/tasksApi'

interface DashboardViewProps {
  onNavigateToTasks: () => void
  onCreateTask: () => void
  onCreateActivity: () => void
}

const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  Baja: 'Baja',
  Media: 'Media',
  MediaAlta: 'Media-Alta',
  Alta: 'Alta',
}

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  Alta: 'bg-red-50 text-red-600 border-red-200',
  MediaAlta: 'bg-amber-50 text-amber-700 border-amber-200',
  Media: 'bg-brand-50 text-brand-700 border-brand-100',
  Baja: 'bg-canvas text-ink-muted border-line',
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  Pendiente: 'Pendiente',
  EnProgreso: 'En Progreso',
  Completada: 'Completada',
}

const STATUS_STYLES: Record<TaskStatus, { pill: string; dot: string }> = {
  Pendiente: { pill: 'bg-canvas text-ink-muted border-line', dot: 'bg-ink-subtle' },
  EnProgreso: { pill: 'bg-brand-50 text-brand-700 border-brand-100', dot: 'bg-brand-600' },
  Completada: { pill: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-600' },
}

const formatDueDate = (isoDate: string): string => {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Fecha inválida'

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDue = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((startOfDue.getTime() - startOfToday.getTime()) / 86400000)
  const time = date.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })

  if (diffDays === 0) return `Hoy, ${time}`
  if (diffDays === 1) return `Mañana, ${time}`
  if (diffDays === -1) return `Ayer, ${time}`

  const day = date.toLocaleDateString('es-HN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return `${day}, ${time}`
}

const formatTodayLabel = (): string => {
  const label = new Date().toLocaleDateString('es-HN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function DashboardView({ onNavigateToTasks, onCreateTask, onCreateActivity }: DashboardViewProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    getDashboardSummaryAsync()
      .then((data) => {
        if (!isMounted) return
        setSummary(data)
        setError(null)
      })
      .catch((err) => {
        if (!isMounted) return
        console.error('Fallo al cargar el dashboard:', err)
        setError(extractBackendErrorMessage(err))
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    try {
      setUpdatingTaskId(taskId)
      setActionError(null)

      await updateTaskAsync(taskId, { taskStatus: newStatus })

      const data = await getDashboardSummaryAsync()
      setSummary(data)
      setError(null)
    } catch (err) {
      console.error('No se pudo actualizar el estado de la tarea:', err)
      setActionError(extractBackendErrorMessage(err))
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const todayLabel = formatTodayLabel()

  return (
    <div>
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-8 border-b border-line">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">¡Hola, Mafer! 👋</h1>
          <p className="text-ink-muted text-sm mt-1">Tu día de un vistazo · {todayLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm px-4 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={16} />
            Nueva Tarea
          </button>
          <button
            type="button"
            onClick={onCreateActivity}
            className="inline-flex items-center gap-2 bg-brand-100 hover:bg-brand-200 text-brand-700 font-medium text-sm px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={16} />
            Nueva Actividad
          </button>
        </div>
      </header>

      {loading && (
        <div aria-busy="true" className="bg-surface border border-line rounded-2xl p-12 text-center">
          <p className="text-brand-600 font-semibold animate-pulse text-lg">
            ⏳ Cargando tu dashboard...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-300 rounded-2xl p-6 text-center">
          <p className="text-red-700 font-bold text-base mb-1">🚨 Error al cargar el dashboard</p>
          <p className="text-ink-muted text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && summary && (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <article className="bg-surface border border-line rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-ink-muted">Pendientes hoy</p>
                <Clock size={18} className="text-brand-600" />
              </div>
              <p className="text-3xl font-bold text-brand-600 mt-2">{summary.pendingToday}</p>
              <p className="text-xs text-ink-muted mt-1">
                {summary.pendingTodayHighPriority} prioritaria
                {summary.pendingTodayHighPriority === 1 ? '' : 's'}
              </p>
            </article>

            <article className="bg-surface border border-line rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-ink-muted">Atrasadas</p>
                <AlertTriangle
                  size={18}
                  className={summary.overdue > 0 ? 'text-red-500' : 'text-ink-subtle'}
                />
              </div>
              <p className="text-3xl font-bold text-red-600 mt-2">{summary.overdue}</p>
              {summary.overdue > 0 ? (
                <span className="inline-block mt-1 text-xs font-medium bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">
                  Requiere atención
                </span>
              ) : (
                <p className="text-xs text-ink-muted mt-1">Todo al día</p>
              )}
            </article>

            <article className="bg-surface border border-line rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-ink-muted">Completadas</p>
                <CheckCircle2 size={18} className="text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600 mt-2">{summary.completed}</p>
              <p className="text-xs text-green-700 mt-1">+{summary.completedToday} hoy</p>
            </article>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 bg-surface border border-line rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <ListChecks size={20} className="text-brand-600" />
                  <h2 className="text-lg font-bold text-ink">Tareas Prioritarias</h2>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToTasks}
                  className="text-xs font-medium text-brand-700 hover:text-brand-600 border border-line bg-surface px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Ver todas
                </button>
              </div>

              {actionError && (
                <div className="mb-4 bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-700">
                  <strong>No se pudo actualizar el estado:</strong> {actionError}
                </div>
              )}

              {summary.priorityTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line p-8 text-center">
                  <p className="font-semibold text-ink">Todo al día</p>
                  <p className="text-sm text-ink-muted mt-1">
                    No tienes tareas pendientes por priorizar.
                  </p>
                </div>
              ) : (
                <ul>
                  {summary.priorityTasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start gap-3 py-4 border-b border-line last:border-b-0"
                    >
                      <input
                        type="checkbox"
                        checked={task.taskStatus === 'Completada'}
                        onChange={() => handleStatusChange(task.id, 'Completada')}
                        disabled={updatingTaskId === task.id}
                        aria-label={`Marcar ${task.descripcion} como completada`}
                        className="mt-1 h-4 w-4 shrink-0 accent-brand-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      />

                      <div className="flex flex-1 min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="bg-brand-50 border border-brand-100 text-brand-700 text-xs font-medium px-2.5 py-0.5 rounded-full">
                              {task.activityNombre}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${PRIORITY_STYLES[task.priorityLevel]}`}
                            >
                              <Flag size={12} />
                              {PRIORITY_LABELS[task.priorityLevel]}
                            </span>
                          </div>
                          <p className="font-semibold text-ink leading-snug">{task.descripcion}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-1.5 bg-canvas border border-line text-ink-muted text-xs px-2.5 py-1 rounded-lg">
                            <CalendarDays size={14} />
                            {formatDueDate(task.fechaEntrega)}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 border text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[task.taskStatus].pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLES[task.taskStatus].dot}`} />
                            {STATUS_LABELS[task.taskStatus]}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="bg-surface border border-line rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-brand-600" />
                <h2 className="text-lg font-bold text-ink">Progreso Semanal</h2>
              </div>

              <div className="flex items-center gap-5">
                <div
                  className="w-24 h-24 rounded-full grid place-items-center shrink-0"
                  style={{
                    background: `conic-gradient(var(--color-brand-600) ${summary.weeklyProgressPercent}%, var(--color-line) 0)`,
                  }}
                >
                  <div className="w-[72px] h-[72px] rounded-full bg-surface grid place-items-center">
                    <span className="text-lg font-bold text-ink">
                      {Math.round(summary.weeklyProgressPercent)}%
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-ink">Completado</p>
                  <p className="text-sm text-ink-muted mt-1">
                    {summary.weeklyCompleted} de {summary.weeklyTotal} tareas esta semana
                  </p>
                </div>
              </div>

              <div className="mt-4 h-2 rounded-full bg-canvas overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${summary.weeklyProgressPercent}%` }}
                />
              </div>
            </aside>
          </section>
        </>
      )}
    </div>
  )
}
