import { apiClient } from '../../../shared/api/httpClient'
import type { DashboardSummary } from '../types/dashboard.types'

export const getDashboardSummaryAsync = async (): Promise<DashboardSummary> => {
  // Honduras = UTC-6 => getTimezoneOffset() devuelve 360 => mandamos -360
  const offsetMinutes = -new Date().getTimezoneOffset()

  const response = await apiClient.get<DashboardSummary>('/Dashboard/summary', {
    params: { offsetMinutes },
  })

  return response.data
}
