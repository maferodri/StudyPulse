//Lo que devuelve el GET /api/Task y el POST
export interface Task {
  id: number
  descripcion: string
  fechaCreacion: string
  fechaEntrega: string
  activityId: number
  activityNombre: string
  taskStatusId: number
  taskStatusNombre: string
}

//POST /api/Task
export interface CreateTaskDto {
  descripcion: string
  fechaEntrega: string
  activityId: number
  taskStatusId: number
}

//PUT /api/Task
export interface UpdateTaskDto {
  descripcion?: string
  fechaEntrega?: string
  activityId?: number
  taskStatusId?: number
}
