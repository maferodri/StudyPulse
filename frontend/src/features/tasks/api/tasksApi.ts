import { apiClient } from "../../../shared/api/httpClient"
import type { Task, CreateTaskDto, UpdateTaskDto } from '../types/task.types'

//GET /api/Task
export const getTasksAsync = async (): Promise<Task[]> => {
  const response = await apiClient.get<Task[]>('/Task')

  if (!Array.isArray(response.data)) {
    throw new Error('La respuesta recibida no es un arreglo JSON válido')
  }

  return response.data
}

//POST /api/Task
export const createTaskAsync = async (newTask: CreateTaskDto): Promise<Task> => {
  const response = await apiClient.post<Task>('/Task', newTask)
  return response.data
}

//PUT /api/Task/{id}
export const updateTaskAsync = async (id: number, task: UpdateTaskDto): Promise<void> => {
  await apiClient.put(`/Task/${id}`, task)
}

//DELETE /api/Task/{id}
export const deleteTaskAsync = async (id: number): Promise<void> => {
  await apiClient.delete(`/Task/${id}`)
}
