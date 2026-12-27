import { BookOpen, CalendarDays, ListChecks, Loader2, Pencil, Trash2 } from 'lucide-react'
import type { Task } from '../types/task.types'

interface TaskCardProps {
  task: Task
  isDeleting: boolean
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

// Convierte el string ISO que manda .NET a una fecha legible en hora local
const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Fecha inválida'

  return date.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function TaskCard({ task, isDeleting, onEdit, onDelete }: TaskCardProps) {
  return (
    <article className="h-full bg-surface border border-line rounded-2xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md hover:border-brand-400 transition">
      <div className="flex items-center justify-between gap-2">
        <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
          <ListChecks size={20} />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            disabled={isDeleting}
            title="Editar tarea"
            aria-label={`Editar ${task.descripcion}`}
            className="w-8 h-8 rounded-lg border border-line text-ink-muted hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            disabled={isDeleting}
            title="Eliminar tarea"
            aria-label={`Eliminar ${task.descripcion}`}
            className="w-8 h-8 rounded-lg border border-line text-ink-muted hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="bg-brand-50 border border-brand-100 text-brand-700 text-xs font-medium px-2.5 py-1 rounded-full">
          {task.taskStatus === 'EnProgreso' ? 'En Progreso' : task.taskStatus}
        </span>
        <span className="bg-canvas border border-line text-ink-muted text-xs font-medium px-2.5 py-1 rounded-full">
          {task.difficulty}
        </span>
      </div>

      <h3 className="text-lg font-bold text-ink leading-snug line-clamp-2" title={task.descripcion}>
        {task.descripcion}
      </h3>

      <div className="mt-auto flex flex-col gap-1.5 text-sm text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <BookOpen size={15} className="text-brand-600 shrink-0" />
          {task.activityNombre}
        </span>

        <span className="inline-flex items-center gap-2">
          <CalendarDays size={15} className="text-brand-600 shrink-0" />
          Entrega: {formatDate(task.fechaEntrega)}
        </span>
      </div>
    </article>
  )
}
