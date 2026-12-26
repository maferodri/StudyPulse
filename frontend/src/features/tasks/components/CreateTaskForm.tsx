import { useEffect, useState, type FormEvent } from 'react'
import type { Activity } from '../../activities/types/activity.types'
import type { TaskStatus } from '../../taskStatuses/types/taskStatuses.types'
import type { CreateTaskDto, Task } from '../types/task.types'
import { createTaskAsync } from '../api/tasksApi'
import { getActivitiesAsync } from '../../activities/api/activitiesApi'
import { getTaskStatusesAsync } from '../../taskStatuses/api/taskStatusesApi'
import { extractBackendErrorMessage } from '../../../shared/api/httpClient'

interface CreateTaskFormProps {
  onTaskCreated: (createdTask: Task) => void
  onCancel: () => void
  initialActivityId?: number | null
}

export function CreateTaskForm({
  onTaskCreated,
  onCancel,
  initialActivityId = null,
}: CreateTaskFormProps) {
  const [descripcion, setDescripcion] = useState<string>('')
  const [fechaEntrega, setFechaEntrega] = useState<string>('')
  const [activityId, setActivityId] = useState<string>(
    initialActivityId !== null ? String(initialActivityId) : ''
  )
  const [taskStatusId, setTaskStatusId] = useState<string>('')

  const [activities, setActivities] = useState<Activity[]>([])
  const [taskStatuses, setTaskStatuses] = useState<TaskStatus[]>([])
  const [loadingOptions, setLoadingOptions] = useState<boolean>(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)

  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    Promise.all([getActivitiesAsync(), getTaskStatusesAsync()])
      .then(([activitiesData, statusesData]) => {
        if (!isMounted) return
        setActivities(activitiesData)
        setTaskStatuses(statusesData)
        setOptionsError(null)
      })
      .catch((error) => {
        if (!isMounted) return
        console.error('Fallo al cargar actividades/estados:', error)
        setOptionsError(extractBackendErrorMessage(error))
      })
      .finally(() => {
        if (isMounted) setLoadingOptions(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      setIsSaving(true)
      setServerError(null)

      const dto: CreateTaskDto = {
        descripcion: descripcion.trim(),
        fechaEntrega: new Date(fechaEntrega).toISOString(),
        activityId: Number(activityId),
        taskStatusId: Number(taskStatusId),
      }

      const createdTask = await createTaskAsync(dto)
      onTaskCreated(createdTask)
    } catch (error) {
      console.error('🚨 Auditoría del rechazo de .NET (POST Task):', error)
      setServerError(extractBackendErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  const inputsDisabled = isSaving || loadingOptions || !!optionsError

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-2xl p-5 mb-6 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-base font-bold text-ink">Registrar Nueva Tarea</h2>
        <span className="text-xs font-mono text-brand-700 bg-brand-100 px-2 py-1 rounded border border-brand-200">
          POST /api/Task
        </span>
      </div>

      {loadingOptions && (
        <p className="text-sm text-ink-muted mb-4">Cargando actividades y estados...</p>
      )}

      {!loadingOptions && optionsError && (
        <div className="mb-4 bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-700">
          <strong>No se pudieron cargar las opciones:</strong> {optionsError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2 flex flex-col gap-1">
          <label htmlFor="create-task-descripcion" className="text-xs font-medium text-ink-muted">
            Descripción
          </label>
          <input
            id="create-task-descripcion"
            type="text"
            placeholder="Escribe la descripción de la tarea..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            disabled={inputsDisabled}
            required
            minLength={3}
            maxLength={100}
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          />
          <span
            className={
              descripcion.length > 100
                ? 'text-xs text-red-600 self-end'
                : 'text-xs text-ink-muted self-end'
            }
          >
            {descripcion.length} / 100
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="create-task-fecha" className="text-xs font-medium text-ink-muted">
            Fecha de entrega
          </label>
          <input
            id="create-task-fecha"
            type="datetime-local"
            value={fechaEntrega}
            onChange={(e) => setFechaEntrega(e.target.value)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="create-task-activity" className="text-xs font-medium text-ink-muted">
            Actividad
          </label>
          <select
            id="create-task-activity"
            value={activityId}
            onChange={(e) => setActivityId(e.target.value)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          >
            <option value="">Selecciona una actividad</option>
            {activities.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="create-task-status" className="text-xs font-medium text-ink-muted">
            Estado
          </label>
          <select
            id="create-task-status"
            value={taskStatusId}
            onChange={(e) => setTaskStatusId(e.target.value)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          >
            <option value="">Selecciona un estado</option>
            {taskStatuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <button
          type="submit"
          disabled={inputsDisabled}
          className="bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm px-5 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSaving ? '⏳ Enviando...' : 'Guardar tarea'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="border border-line bg-canvas text-ink-muted hover:text-ink hover:bg-brand-50 font-medium text-sm px-4 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Cancelar
        </button>
      </div>

      {serverError && (
        <div className="mt-4 bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-700 flex items-center gap-2">
          <span className="text-base">🛡️</span>
          <span>
            <strong>Rechazo del Servidor (.NET):</strong> {serverError}
          </span>
        </div>
      )}
    </form>
  )
}
