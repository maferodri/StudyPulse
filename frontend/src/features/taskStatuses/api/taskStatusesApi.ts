import { apiClient } from "../../../shared/api/httpClient";
import type { TaskStatus } from "../types/taskStatuses.types";

//GET /api/TaskStatus
export const getTaskStatusesAsync = async (): Promise<TaskStatus[]> => {
  const response = await apiClient.get<TaskStatus[]>('/TaskStatus')

  if (!Array.isArray(response.data)) {
    throw new Error('La respuesta recibida no es un arreglo JSON válido')
  }

  return response.data
}
