import { useEffect, useState } from 'react'
import type { Task } from '../types/task.types'
import { getTasksAsync, deleteTaskAsync } from '../api/tasksApi'
import { extractBackendErrorMessage } from '../../../shared/api/httpClient'
import { TaskCard } from './TaskCard'
import { CreateTaskForm } from './CreateTaskForm'
import { EditTaskForm } from './EditTaskForm'

interface TaskCatalogViewProps {
  initialActivityId?: number | null
  initialCreateOpen?: boolean
  onInitialActivityConsumed?: () => void
}

export function TaskCatalogView({
  initialActivityId = null,
  initialCreateOpen = false,
  onInitialActivityConsumed,
}: TaskCatalogViewProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [networkError, setNetworkError] = useState<string | null>(null)
  const [search, setSearch] = useState<string>('')
  const [sortAsc, setSortAsc] = useState<boolean>(true)

  const [isFormOpen, setIsFormOpen] = useState<boolean>(
    initialCreateOpen || initialActivityId !== null
  )
  const [formActivityId, setFormActivityId] = useState<number | null>(initialActivityId)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    getTasksAsync()
      .then((dataFromPostgres) => {
        if (!isMounted) return
        setTasks(dataFromPostgres)
        setNetworkError(null)
      })
      .catch((error) => {
        if (!isMounted) return
        console.error('Fallo en la comunicación HTTP con .NET:', error)
        setNetworkError(extractBackendErrorMessage(error))
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const openCreateForm = () => {
    setActionError(null)
    setFormActivityId(null)
    setIsFormOpen(true)
  }

  const closeCreateForm = () => {
    setIsFormOpen(false)
    setFormActivityId(null)
    onInitialActivityConsumed?.()
  }

  const handleTaskCreated = (createdTask: Task) => {
    setTasks((currentTasks) => [...currentTasks, createdTask])
    closeCreateForm()
  }

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    )
    setEditingTask(null)
  }

  const handleEdit = (task: Task) => {
    setActionError(null)
    setIsFormOpen(false)
    setFormActivityId(null)
    setEditingTask(task)
    onInitialActivityConsumed?.()
  }

  const handleDelete = async (task: Task) => {
    const confirmed = window.confirm(
      `¿Eliminar la tarea "${task.descripcion}"?\n\nEsta acción no se puede deshacer.`
    )
    if (!confirmed) return

    try {
      setDeletingId(task.id)
      setActionError(null)

      await deleteTaskAsync(task.id)

      setTasks((currentTasks) => currentTasks.filter((item) => item.id !== task.id))
      setEditingTask((current) => (current?.id === task.id ? null : current))
    } catch (error) {
      console.error('Falló el DELETE:', error)
      setActionError(extractBackendErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const term = search.trim().toLowerCase()
    if (!term) return true

    return (
      task.descripcion.toLowerCase().includes(term) ||
      task.activityNombre.toLowerCase().includes(term) ||
      task.taskStatus.toLowerCase().includes(term)
    )
  })

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    const dateA = new Date(a.fechaEntrega).getTime()
    const dateB = new Date(b.fechaEntrega).getTime()
    return sortAsc ? dateA - dateB : dateB - dateA
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-8 border-b border-line">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">Tareas</h1>
          <p className="text-ink-muted text-sm mt-1">
            Tareas registradas en{' '}
            <code className="bg-brand-100 text-brand-700 font-mono text-xs px-1.5 py-0.5 rounded">
              Task
            </code>
            .
          </p>
        </div>

        {!isFormOpen && !editingTask && (
          <button
            type="button"
            onClick={openCreateForm}
            className="self-start sm:self-auto inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm px-4 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            + Tarea
          </button>
        )}
      </div>

      {isFormOpen && (
        <CreateTaskForm
          key={formActivityId ?? 'new'}
          initialActivityId={formActivityId}
          onTaskCreated={handleTaskCreated}
          onCancel={closeCreateForm}
        />
      )}

      {editingTask && (
        <EditTaskForm
          key={editingTask.id}
          task={editingTask}
          onTaskUpdated={handleTaskUpdated}
          onCancel={() => setEditingTask(null)}
        />
      )}

      {actionError && (
        <div className="mb-6 bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-700 flex items-center gap-2">
          <span className="text-base">🛡️</span>
          <span>
            <strong>No se pudo completar la operación:</strong> {actionError}
          </span>
        </div>
      )}

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Buscar por descripción, actividad o estado..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-md bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition"
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSortAsc((current) => !current)}
            title="Cambiar el orden por fecha de entrega"
            className="inline-flex items-center gap-2 border border-line bg-surface text-ink-muted hover:text-brand-600 hover:border-brand-400 text-xs font-medium px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            {sortAsc ? 'Próximas primero' : 'Lejanas primero'}
          </button>

          <span className="text-xs text-ink-muted">
            Mostrando <strong className="text-brand-600">{visibleTasks.length}</strong> de{' '}
            {tasks.length} tareas
          </span>
        </div>
      </div>

      {loading && (
        <div aria-busy="true" className="bg-surface border border-line rounded-2xl p-12 text-center">
          <p className="text-brand-600 font-semibold animate-pulse text-lg">
            ⏳ Consultando endpoint GET /api/Task en .NET...
          </p>
        </div>
      )}

      {!loading && networkError && (
        <div className="bg-red-50 border border-red-300 rounded-2xl p-6 text-center">
          <p className="text-red-700 font-bold text-base mb-1">🚨 Error de Comunicación Full-Stack</p>
          <p className="text-ink-muted text-sm">{networkError}</p>
        </div>
      )}

      {!loading && !networkError && filteredTasks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="font-semibold text-ink">Sin resultados</p>
          <p className="text-sm text-ink-muted mt-1">
            {search
              ? `No hay tareas que coincidan con “${search}”.`
              : 'Aún no hay tareas registradas.'}
          </p>
        </div>
      )}

      {!loading && !networkError && filteredTasks.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isDeleting={deletingId === task.id}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}
    </div>
  )
}
