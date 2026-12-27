import { useEffect, useState, type FormEvent } from 'react'
import type { Activity } from '../../activities/types/activity.types'
import type { Task, TaskDifficulty, TaskStatus, UpdateTaskDto } from '../types/task.types'
import { TASK_DIFFICULTY_OPTIONS, TASK_STATUS_OPTIONS } from '../types/task.types'
import { updateTaskAsync } from '../api/tasksApi'
import { getActivitiesAsync } from '../../activities/api/activitiesApi'
import { extractBackendErrorMessage } from '../../../shared/api/httpClient'

interface EditTaskFormProps {
  task: Task
  onTaskUpdated: (updatedTask: Task) => void
  onCancel: () => void
}

const pad = (value: number): string => String(value).padStart(2, '0')

// datetime-local espera "YYYY-MM-DDTHH:mm" en hora local
const toDateTimeLocal = (isoDate: string): string => {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function EditTaskForm({ task, onTaskUpdated, onCancel }: EditTaskFormProps) {
  const [descripcion, setDescripcion] = useState<string>(task.descripcion)
  const [fechaEntrega, setFechaEntrega] = useState<string>(toDateTimeLocal(task.fechaEntrega))
  const [activityId, setActivityId] = useState<string>(String(task.activityId))
  const [taskStatus, setTaskStatus] = useState<TaskStatus>(task.taskStatus)
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(task.difficulty)

  const [activities, setActivities] = useState<Activity[]>([])
  const [loadingOptions, setLoadingOptions] = useState<boolean>(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)

  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    getActivitiesAsync()
      .then((activitiesData) => {
        if (!isMounted) return
        setActivities(activitiesData)
        setOptionsError(null)
      })
      .catch((error) => {
        if (!isMounted) return
        console.error('Fallo al cargar actividades:', error)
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

      const newDescripcion = descripcion.trim()
      const newFechaEntrega = new Date(fechaEntrega).toISOString()
      const newActivityId = Number(activityId)

      const dto: UpdateTaskDto = {
        descripcion: newDescripcion,
        fechaEntrega: newFechaEntrega,
        activityId: newActivityId,
        taskStatus,
        difficulty,
      }

      await updateTaskAsync(task.id, dto)

      // PUT responde 204 No Content: reconstruimos la tarea en estado local
      const selectedActivity = activities.find((activity) => activity.id === newActivityId)
      const newFechaCompletada =
        taskStatus === 'Completada'
          ? (task.fechaCompletada ?? new Date().toISOString())
          : null

      onTaskUpdated({
        ...task,
        descripcion: newDescripcion,
        fechaEntrega: newFechaEntrega,
        activityId: newActivityId,
        activityNombre: selectedActivity?.nombre ?? task.activityNombre,
        taskStatus,
        difficulty,
        fechaCompletada: newFechaCompletada,
      })
    } catch (error) {
      console.error('🚨 Auditoría del rechazo de .NET (PUT Task):', error)
      setServerError(extractBackendErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  const inputsDisabled = isSaving || loadingOptions || !!optionsError

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-2xl p-5 mb-6 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-base font-bold text-ink">Editar Tarea #{task.id}</h2>
        <span className="text-xs font-mono text-brand-700 bg-brand-100 px-2 py-1 rounded border border-brand-200">
          PUT /api/Task/{task.id}
        </span>
      </div>

      {loadingOptions && (
        <p className="text-sm text-ink-muted mb-4">Cargando actividades...</p>
      )}

      {!loadingOptions && optionsError && (
        <div className="mb-4 bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-700">
          <strong>No se pudieron cargar las opciones:</strong> {optionsError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2 flex flex-col gap-1">
          <label htmlFor="edit-task-descripcion" className="text-xs font-medium text-ink-muted">
            Descripción
          </label>
          <input
            id="edit-task-descripcion"
            type="text"
            placeholder="Escribe la descripción de la tarea..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            disabled={inputsDisabled}
            required
            minLength={3}
            maxLength={100}
            autoFocus
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-fecha" className="text-xs font-medium text-ink-muted">
            Fecha de entrega
          </label>
          <input
            id="edit-task-fecha"
            type="datetime-local"
            value={fechaEntrega}
            onChange={(e) => setFechaEntrega(e.target.value)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-activity" className="text-xs font-medium text-ink-muted">
            Actividad
          </label>
          <select
            id="edit-task-activity"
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
          <label htmlFor="edit-task-status" className="text-xs font-medium text-ink-muted">
            Estado
          </label>
          <select
            id="edit-task-status"
            value={taskStatus}
            onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          >
            {TASK_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'EnProgreso' ? 'En Progreso' : status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-difficulty" className="text-xs font-medium text-ink-muted">
            Dificultad
          </label>
          <select
            id="edit-task-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as TaskDifficulty)}
            disabled={inputsDisabled}
            required
            className="bg-surface border border-line rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 transition disabled:opacity-60"
          >
            {TASK_DIFFICULTY_OPTIONS.map((level) => (
              <option key={level} value={level}>
                {level}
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
          {isSaving ? '⏳ Guardando...' : 'Guardar cambios'}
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
