import type { TaskDifficulty, TaskStatus } from "../../tasks/types/task.types";

export type PriorityLevel = 'Baja' | 'Media' | 'MediaAlta' | 'Alta'

export interface DashboardTask {
  id: number
  descripcion: string
  fechaEntrega: string
  activityNombre: string
  taskStatus: TaskStatus
  difficulty: TaskDifficulty
  priorityScore: number
  priorityLevel: PriorityLevel
}

export interface DashboardSummary {
  pendingToday: number
  pendingTodayHighPriority: number
  overdue: number
  completed: number
  completedToday: number
  weeklyTotal: number
  weeklyCompleted: number
  weeklyProgressPercent: number
  priorityTasks: DashboardTask[]
}
