import { apiClient } from '../../../shared/api/httpClient'
import type { Activity, CreateActivityDto, UpdateActivityDto } from '../types/activity.types'

// Re-export para no romper los imports que ya existen en los componentes
export { extractBackendErrorMessage } from '../../../shared/api/httpClient'

// GET /api/Activity
export const getActivitiesAsync = async (): Promise<Activity[]> => {
  const response = await apiClient.get<Activity[]>('/Activity')

  if (!Array.isArray(response.data)) {
    throw new Error('La respuesta recibida no es un arreglo JSON válido')
  }

  return response.data
}

// POST /api/Activity
export const createActivityAsync = async (newActivity: CreateActivityDto): Promise<Activity> => {
  const response = await apiClient.post<Activity>('/Activity', newActivity)
  return response.data
}

// PUT /api/Activity/{id}
export const updateActivityAsync = async (id: number, activity: UpdateActivityDto): Promise<void> => {
  await apiClient.put(`/Activity/${id}`, activity)
}

// DELETE /api/Activity/{id}
export const deleteActivityAsync = async (id: number): Promise<void> => {
  await apiClient.delete(`/Activity/${id}`)
}
