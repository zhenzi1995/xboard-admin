import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { IconCreditCardPay } from '@tabler/icons-react'
import { DashboardClientRow } from '@/components/rocket/dashboard-client-row'
import { DashboardNoticePanel } from '@/components/rocket/dashboard-notice-panel'
import { DashboardSubscriptionPanel } from '@/components/rocket/dashboard-subscription-panel'
import { DashboardSubscribeHero } from '@/components/rocket/dashboard-subscribe-hero'
import { Button } from '@/components/ui/button'
import { getOrders } from '@/lib/api/services/orders'
import { formatCurrency } from '@/lib/format'
import { startNavigationProgress } from '@/lib/navigation-progress'
import { useTranslation } from '@/lib/locale'

const periodLabelMap = {
  month_price: 'period.month',
  quarter_price: 'period.quarter',
  half_year_price: 'period.halfYear',
  year_price: 'period.year',
  two_year_price: 'period.twoYears',
  three_year_price: 'period.threeYears',
  onetime_price: 'period.onetime',
  reset_price: 'period.reset',
} as const

function isPeriodKey(value: string): value is keyof typeof periodLabelMap {
  return value in periodLabelMap
}

export function DashboardPage() {
  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const { t } = useTranslation()

  const pendingOrder = (ordersQuery.data ?? []).find((item) => item.status === 0)

  return (
    <div className='flex flex-col gap-3 md:gap-4'>
      {pendingOrder ? (
        <div className='pending-order-card rounded-2xl border p-4 md:p-5'>
          <div className='pending-order-card__light' />
          <div className='pending-order-card__surface' />
          <div className='pending-order-card__inner-light pending-order-card__inner-light--top' />
          <div className='pending-order-card__inner-light pending-order-card__inner-light--right' />
          <div className='pending-order-card__inner-light pending-order-card__inner-light--bottom' />
          <div className='pending-order-card__inner-light pending-order-card__inner-light--left' />
          <IconCreditCardPay className='pending-order-card__art' stroke={1.5} />
          <div className='flex flex-col gap-4 md:flex-row md:items-start md:justify-between'>
            <div className='relative z-[1] space-y-1.5'>
              <div className='text-xl font-semibold'>{t('dashboard.pending')}</div>
              <div className='text-sm text-muted-foreground'>
                {t('dashboard.orderNo')}
                <span className='break-all text-primary'>{pendingOrder.trade_no}</span>
              </div>
              <div className='text-sm'>
                {t('dashboard.plan')}{pendingOrder.plan.name}（{isPeriodKey(pendingOrder.period) ? t(periodLabelMap[pendingOrder.period]) : pendingOrder.period}）
              </div>
              <div className='text-sm font-semibold'>{t('dashboard.amount')}{formatCurrency(pendingOrder.total_amount)}</div>
            </div>
            <Button asChild className='relative z-[1] self-start bg-[#61bea9] text-[#12342f] hover:bg-[#57ae99] dark:bg-[#61bea9] dark:text-[#12342f] dark:hover:bg-[#57ae99]'>
              <Link
                to={`/orders?trade_no=${encodeURIComponent(pendingOrder.trade_no)}`}
                onClick={() => startNavigationProgress()}
              >
                {t('dashboard.payNow')}
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      <div className='grid gap-4 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_360px]'>
        <div className='flex min-w-0 flex-col gap-4'>
          <DashboardSubscribeHero />
          <DashboardClientRow />
          <DashboardSubscriptionPanel />
        </div>

        <div className='self-start'>
          <DashboardNoticePanel />
        </div>
      </div>
    </div>
  )
}
