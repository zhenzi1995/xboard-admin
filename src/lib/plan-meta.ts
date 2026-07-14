import type { Plan } from '@/lib/api/types'
import type { TranslationKey } from '@/lib/locale'
import { formatBytes } from '@/lib/format'

type Translate = (key: TranslationKey, variables?: Record<string, string | number>) => string

/** 套餐 API 的 transfer_enable 可能是 GB（如 100）或字节（如 107374182400） */
export function formatPlanTraffic(value?: number | null) {
  if (value == null || value <= 0) return '0 GB'
  if (value >= 1024 * 1024) return formatBytes(value)
  return `${Math.round(value)} GB`
}

export function formatPlanTrafficGbNumber(value?: number | null) {
  if (value == null || value <= 0) return '0'
  if (value >= 1024 * 1024) return String(Math.round(value / 1024 / 1024 / 1024))
  return String(Math.round(value))
}

export function isPermanentPlan(plan?: Plan) {
  return Boolean(plan?.onetime_price != null || plan?.reset_price != null)
}

export function formatPlanBandwidth(plan?: Plan) {
  const limit = plan?.speed_limit
  if (limit == null || limit <= 0) return 'unlimited'
  return `${limit} Mbps`
}

export function formatPlanDeviceLimit(plan?: Plan) {
  const limit = plan?.device_limit
  if (limit == null || limit <= 0) return 'unlimited'
  return String(limit)
}

export type PlanUsagePeriodKey = 'permanent' | 'monthly' | 'followSystem'

export function getPlanUsagePeriodKey(plan?: Plan): PlanUsagePeriodKey {
  if (!plan) return 'monthly'
  if (isPermanentPlan(plan)) return 'permanent'
  const method = plan.reset_traffic_method
  if (method === 2) return 'permanent'
  return 'monthly'
}

/** 首页套餐推荐卡片：流量 / 带宽 / 设备 / 周期展示文案 */
export function getPlanRecommendSummary(plan: Plan | undefined, t: Translate) {
  if (!plan) return null

  const traffic = formatPlanTraffic(plan.transfer_enable)
  const permanent = isPermanentPlan(plan)

  const speedLimit = plan.speed_limit
  const bandwidth =
    speedLimit != null && speedLimit > 0
      ? `${speedLimit} Mbps`
      : permanent
        ? t('dashboard.bandwidthUnlimited')
        : '100 Mbps'

  const deviceLimit = plan.device_limit
  const devices =
    deviceLimit != null && deviceLimit > 0
      ? t('dashboard.devicesCount', { count: deviceLimit })
      : permanent
        ? t('dashboard.devicesUnlimited')
        : t('dashboard.devicesCount', { count: 5 })

  const periodKey = getPlanUsagePeriodKey(plan)
  const period =
    periodKey === 'permanent'
      ? t('dashboard.periodPermanent')
      : t('dashboard.periodMonthly')

  return { traffic, bandwidth, devices, period }
}
