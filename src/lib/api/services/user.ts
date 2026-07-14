import { apiClient } from '@/lib/api/client';
import { appConfig } from '@/lib/config';
import { mockPlans, mockSubscribe, mockUser } from '@/lib/api/mock';
import type { ApiEnvelope, Plan, SubscribeInfo, UserInfo } from '@/lib/api/types';

type RawSubscribeInfo = Omit<SubscribeInfo, 'plan'> & {
  plan?: string | { name?: string | null } | null
}

type RawUserInfo = Omit<UserInfo, 'plan'> & {
  plan?: string | { name?: string | null } | null
}

function normalizeUserInfo(user: RawUserInfo): UserInfo {
  return {
    ...user,
    plan: typeof user.plan === 'string'
      ? user.plan
      : user.plan?.name ?? null,
  }
}

function normalizeSubscribeUrl(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return ''
  const rawUrl = value.trim()
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl

  const fallbackBase = typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
  const configuredBase = typeof appConfig.apiBaseUrl === 'string' && appConfig.apiBaseUrl.trim()
    ? appConfig.apiBaseUrl.trim()
    : fallbackBase

  try {
    return new URL(rawUrl, configuredBase).toString()
  } catch {
    return rawUrl
  }
}

function normalizeSubscribeInfo(subscribe: RawSubscribeInfo): SubscribeInfo {
  const normalized = {
    ...subscribe,
    plan: typeof subscribe.plan === 'string'
      ? subscribe.plan
      : subscribe.plan?.name ?? null,
  }
  return {
    ...normalized,
    subscribe_url: normalizeSubscribeUrl(normalized.subscribe_url),
  }
}

export async function getUserInfo() {
  if (appConfig.enableMock) return mockUser;
  const response = await apiClient.get<ApiEnvelope<RawUserInfo>>('/api/v1/user/info');
  return normalizeUserInfo(response.data.data);
}

export async function getSubscribeInfo() {
  if (appConfig.enableMock) return mockSubscribe;
  const response = await apiClient.get<ApiEnvelope<RawSubscribeInfo>>('/api/v1/user/getSubscribe');
  return normalizeSubscribeInfo(response.data.data);
}

function toOptionalNumber(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  return undefined
}

function normalizePlan(raw: Plan): Plan {
  const source = raw as Plan & Record<string, unknown>
  return {
    ...raw,
    transfer_enable: toOptionalNumber(source.transfer_enable) ?? raw.transfer_enable ?? null,
    speed_limit: toOptionalNumber(source.speed_limit ?? source.speed) ?? raw.speed_limit ?? null,
    device_limit: toOptionalNumber(source.device_limit) ?? raw.device_limit ?? null,
    reset_traffic_method:
      toOptionalNumber(source.reset_traffic_method) ?? raw.reset_traffic_method ?? null,
  }
}

export async function getPlans() {
  if (appConfig.enableMock) return mockPlans;
  const response = await apiClient.get<ApiEnvelope<Plan[]>>('/api/v1/user/plan/fetch');
  return (response.data.data ?? []).map(normalizePlan);
}
