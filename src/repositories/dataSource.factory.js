import { APP_CONFIG } from '@/constants'
import { wait } from '@/services/http.client'

/**
 * Dependency Inversion (DIP) factory:
 * Chọn implementation Mock hoặc HTTP tại 1 điểm duy nhất dựa trên cấu hình môi trường,
 * giúp tầng service/use-case chỉ phụ thuộc vào contract repository mà không biết chi tiết transport.
 */
export function resolveAdapter({ mock, http }, useMock = APP_CONFIG.useMockApi) {
  return useMock ? mock : http
}

/**
 * Helper mô phỏng độ trễ mạng có kiểm soát chỉ dành cho Mock Repository.
 */
export async function withMockDelay(delayMs, task) {
  if (delayMs > 0) await wait(delayMs)
  return task()
}
