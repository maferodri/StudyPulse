export type TaskStatus = 'Pendiente' | 'EnProgreso' | 'Completada'
export type TaskDifficulty = 'Baja' | 'Media' | 'Alta'

export const TASK_STATUS_OPTIONS: TaskStatus[] = ['Pendiente', 'EnProgreso', 'Completada']
export const TASK_DIFFICULTY_OPTIONS: TaskDifficulty[] = ['Baja', 'Media', 'Alta']

//Lo que devuelve el GET /api/Task y el POST
export interface Task {
  id: number
  descripcion: string
  fechaCreacion: string
  fechaEntrega: string
  fechaCompletada: string | null
  activityId: number
  activityNombre: string
  taskStatus: TaskStatus
  difficulty: TaskDifficulty
}

//POST /api/Task
export interface CreateTaskDto {
  descripcion: string
  fechaEntrega: string
  activityId: number
  taskStatus: TaskStatus
  difficulty: TaskDifficulty
}

//PUT /api/Task
export interface UpdateTaskDto {
  descripcion?: string
  fechaEntrega?: string
  activityId?: number
  taskStatus?: TaskStatus
  difficulty?: TaskDifficulty
}
