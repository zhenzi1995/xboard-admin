import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { TrafficUsageChart } from '@/components/rocket/traffic-usage-chart'
import { useAuth } from '@/features/auth/auth-store'
import { getPlans } from '@/lib/api/services/user'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { useTranslation } from '@/lib/locale'

const defaultAvatar =
  'https://github.com/dc8683/picx-images-hosting/raw/master/rocket/Avatar-Image.pfiiawar3.webp'

function pickRecommendedPrice(plan: { month_price?: number | null; onetime_price?: number | null }) {
  if (plan.month_price) return plan.month_price
  if (plan.onetime_price) return plan.onetime_price
  return null
}

export function DashboardSubscribeHero() {
  const { user, subscribe } = useAuth()
  const plansQuery = useQuery({ queryKey: ['plans'], queryFn: getPlans })
  const { t } = useTranslation()

  const displayName = user?.email?.split('@')[0] || '客官'
  const planName = subscribe?.plan ?? user?.plan
  const hasPlan = Boolean(planName)
  const showPlanLabel = planName ?? t('dashboard.noSubscription')

  const expiredAt = subscribe?.expired_at ?? user?.expired_at
  const totalTraffic = subscribe?.transfer_enable ?? user?.transfer_enable ?? 0
  const usedTraffic = subscribe?.d ?? user?.d ?? 0
  const recommended = plansQuery.data?.[0]
  const recommendedPrice = recommended ? pickRecommendedPrice(recommended) : null

  return (
    <div className='relative overflow-hidden rounded-2xl border border-primary/20 bg-[linear-gradient(135deg,#397f70_0%,#2c6258_38%,#173b35_100%)] p-5 md:p-6'>
      <div className='pointer-events-none absolute -right-10 -top-20 size-72 rounded-full bg-primary/18 blur-3xl' />

      <div className='relative flex min-h-[220px] flex-col gap-5 lg:flex-row lg:items-stretch lg:justify-between'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='flex items-center gap-3'>
            <img
              src={user?.avatar_url ?? defaultAvatar}
              alt=''
              className='size-10 rounded-full ring-2 ring-white/15'
            />
            <span className='text-xl font-semibold text-white/90'>{t('dashboard.greeting', { name: displayName })}</span>
          </div>

          <div className='mt-4'>
            <p className='text-sm text-white/45'>{t('dashboard.mySubscription')}</p>
            <p className='mt-0.5 text-2xl font-semibold tracking-tight text-white/95 md:text-[28px]'>
              {showPlanLabel}
            </p>
            <p className='mt-2 text-sm font-medium text-white/65'>
              <span className='text-white/50'>{t('dashboard.expires')}：</span>
              {expiredAt ? formatDateTime(expiredAt) : t('dashboard.permanent')}
            </p>
          </div>

          <ul className='mt-[30px] space-y-1 text-sm font-medium text-white/65'>
            <li>
              <span className='text-white/50'>{t('dashboard.accountBalance')}：</span>
              {formatCurrency(user?.balance ?? 0)}
            </li>
            <li>
              <span className='text-white/50'>{t('dashboard.commissionBalance')}：</span>
              {formatCurrency(user?.commission_balance ?? 0)}
            </li>
          </ul>
        </div>

        {hasPlan && totalTraffic > 0 ? (
          <TrafficUsageChart
            total={totalTraffic}
            used={usedTraffic}
            tone='dark'
            className='w-full shrink-0 self-center lg:w-[380px]'
          />
        ) : recommended ? (
          <div className='relative w-full shrink-0 self-center rounded-2xl bg-black/20 p-2 backdrop-blur-sm lg:w-[308px]'>
            <div className='rounded-xl bg-black/30 px-4 pb-4 pt-3'>
              <div className='flex items-start justify-between gap-4'>
                <div>
                  <p className='text-sm font-bold text-[#ffd36a]'>{t('dashboard.recommended')}</p>
                  <p className='mt-1 text-xl font-semibold text-white'>{recommended.name}</p>
                </div>
                <span className='rounded-full border border-[#ffb84d]/45 bg-[#ff7a1a]/18 px-2.5 py-1 text-[11px] font-bold text-[#ffd36a]'>
                  {t('dashboard.popular')}
                </span>
              </div>
              <div className='mt-5 flex items-center justify-between gap-4'>
                <p className='font-display text-xl font-semibold text-white/95'>
                  {recommendedPrice != null ? formatCurrency(recommendedPrice) : '--'}
                </p>
                <Button asChild className='h-9 rounded-md px-4 font-medium'>
                  <Link to={`/plans?plan=${recommended.id}`}>{t('dashboard.buyNow')}</Link>
                </Button>
              </div>
            </div>
            {recommended ? (
              <div className='px-3 pb-1 pt-2 text-center text-xs font-semibold leading-5 text-white/85'>
                <p>{t('dashboard.recommendedFixed')}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
