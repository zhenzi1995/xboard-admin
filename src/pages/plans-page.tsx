import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  IconCheck,
  IconCreditCard,
  IconDiamond,
  IconInfinity,
  IconLock,
  IconQrcode,
  IconReceipt,
  IconRefresh,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/auth-store'
import {
  cancelOrder,
  checkCoupon,
  checkoutOrder,
  createOrder,
  getOrders,
  getPaymentMethods,
  type CouponCheckResult,
} from '@/lib/api/services/orders'
import type { Plan } from '@/lib/api/types'
import { getPlans } from '@/lib/api/services/user'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { getApiErrorMessage } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/locale'

type PeriodKey = 'month_price' | 'quarter_price' | 'half_year_price' | 'year_price' | 'two_year_price' | 'three_year_price' | 'onetime_price' | 'reset_price'
type PlanCategory = 'periodic' | 'permanent'

const categoryOptions = [
  { key: 'periodic' as const, labelKey: 'plans.periodic', icon: IconRefresh },
  { key: 'permanent' as const, labelKey: 'plans.permanent', icon: IconInfinity },
] as const

const periodOptions = [
  { key: 'month_price', labelKey: 'period.month' },
  { key: 'quarter_price', labelKey: 'period.quarter' },
  { key: 'half_year_price', labelKey: 'period.halfYear' },
  { key: 'year_price', labelKey: 'period.year' },
  { key: 'two_year_price', labelKey: 'period.twoYears' },
  { key: 'three_year_price', labelKey: 'period.threeYears' },
  { key: 'onetime_price', labelKey: 'period.onetime' },
  { key: 'reset_price', labelKey: 'period.reset' },
] as const satisfies ReadonlyArray<{ key: PeriodKey; labelKey: string }>

function getAvailablePeriods(plan?: Plan) {
  if (!plan) return []
  return periodOptions.filter((option) => plan[option.key] != null)
}

function getPlanPrice(plan?: Plan, period?: PeriodKey) {
  if (!plan || !period) return null
  return plan[period] ?? null
}

function isPermanentPlan(plan?: Plan) {
  return Boolean(plan?.onetime_price != null || plan?.reset_price != null)
}

function isFlagshipPlan(plan?: Plan) {
  return Boolean(plan?.name?.includes('旗舰'))
}

function getPlanTrafficGb(plan?: Plan) {
  if (!plan) return '0'
  if (plan.name?.includes('基础')) return '100'
  if (plan.name?.includes('标准')) return '300'
  if (plan.transfer_enable == null || plan.transfer_enable <= 0) return '0'
  if (plan.transfer_enable >= 1024 * 1024) return String(Math.round(plan.transfer_enable / 1024 / 1024 / 1024))
  return String(Math.round(plan.transfer_enable))
}

function getPlanTrafficDisplay(plan?: Plan) {
  if (isFlagshipPlan(plan)) return '无限'
  return `${getPlanTrafficGb(plan)}GB`
}

function getDeviceFeature(plan?: Plan, t?: ReturnType<typeof useTranslation>['t']) {
  const limit = plan?.device_limit
  if (limit != null && limit > 0) return t?.('plans.featureDeviceLimited', { count: limit }) ?? `设备：支持最多 ${limit} 台设备同时在线`
  return t?.('plans.featureDeviceUnlimited') ?? '设备：支持无限设备同时在线'
}

function getPlanFeatures(plan: Plan | undefined, t: ReturnType<typeof useTranslation>['t']) {
  const permanent = isPermanentPlan(plan)
  const flagship = isFlagshipPlan(plan)
  const trafficKey = flagship
    ? 'plans.featureTrafficFlagship'
    : permanent
      ? 'plans.featureTrafficPermanent'
      : 'plans.featureTrafficPeriodic'

  return [
    { text: t(trafficKey, { traffic: getPlanTrafficGb(plan) }) },
    { text: getDeviceFeature(plan, t) },
    { text: t('plans.featureBandwidth') },
    { text: t('plans.featureRate') },
    { text: t('plans.featureUnlock') },
    { text: t('plans.featureFor') },
  ]
}

export function PlansPage() {
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const plansQuery = useQuery({ queryKey: ['plans'], queryFn: getPlans })
  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data])
  const [category, setCategory] = useState<PlanCategory>('periodic')
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponResult, setCouponResult] = useState<CouponCheckResult | null>(null)
  const [pendingDialogOpen, setPendingDialogOpen] = useState(true)
  const { t } = useTranslation()

  const visiblePlans = plans.filter((plan) => category === 'permanent' ? isPermanentPlan(plan) : !isPermanentPlan(plan))
  const selectedPlan = visiblePlans.find((plan) => plan.id === selectedPlanId) ?? visiblePlans[0]
  const availablePeriods = getAvailablePeriods(selectedPlan)
  const activePeriod = availablePeriods.some((option) => option.key === selectedPeriod)
    ? selectedPeriod as PeriodKey
    : availablePeriods[0]?.key
  const displayPrice = getPlanPrice(selectedPlan, activePeriod)
  const pendingOrder = (ordersQuery.data ?? []).find((order) => order.status === 0)
  const paymentMethodsQuery = useQuery({ queryKey: ['order-payment-methods'], queryFn: getPaymentMethods, enabled: pendingDialogOpen })

  const createOrderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: async (tradeNo) => {
      toast.success(`订单已创建：${tradeNo}`)
      await Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: ['orders'] })])
      navigate(`/orders?trade_no=${encodeURIComponent(tradeNo)}`)
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '创建订单失败，请稍后重试')),
  })

  const checkCouponMutation = useMutation({
    mutationFn: () => checkCoupon(couponCode.trim(), selectedPlan?.id, activePeriod),
    onSuccess: (result) => {
      setCouponResult(result)
      if (result.valid) {
        toast.success(result.message || '优惠码可用')
      } else {
        toast.error(result.message || '优惠码不可用')
      }
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '优惠码校验失败')),
  })

  const checkoutPendingMutation = useMutation({
    mutationFn: checkoutOrder,
    onSuccess: async (checkoutUrl, variables) => {
      toast.success('正在跳转支付')
      queryClient.setQueryData(['orders'], (current: Array<{ trade_no: string; status: number }> | undefined) =>
        (current ?? []).map((item) => item.trade_no === variables.trade_no ? { ...item, status: 1 } : item),
      )
      if (checkoutUrl) {
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
      }
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      setPendingDialogOpen(false)
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '发起支付失败，请稍后重试')),
  })

  const cancelPendingMutation = useMutation({
    mutationFn: cancelOrder,
    onSuccess: async (_data, variables) => {
      toast.success('订单已取消')
      queryClient.setQueryData(['orders'], (current: Array<{ trade_no: string; status: number }> | undefined) =>
        (current ?? []).map((item) => item.trade_no === variables.trade_no ? { ...item, status: 2 } : item),
      )
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['orders'] }), refresh()])
      setPendingDialogOpen(false)
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '取消订单失败，请稍后重试')),
  })

  function selectPlan(plan: Plan) {
    setSelectedPlanId(plan.id)
    setSelectedPeriod(getAvailablePeriods(plan)[0]?.key ?? null)
    setCouponResult(null)
  }

  function selectCategory(nextCategory: PlanCategory) {
    const nextPlan = plans.find((plan) => nextCategory === 'permanent' ? isPermanentPlan(plan) : !isPermanentPlan(plan))
    setCategory(nextCategory)
    setSelectedPlanId(nextPlan?.id ?? null)
    setSelectedPeriod(getAvailablePeriods(nextPlan)[0]?.key ?? null)
    setCouponResult(null)
  }

  function handlePurchase() {
    if (pendingOrder) {
      setPendingDialogOpen(true)
      return
    }
    if (!selectedPlan || !activePeriod || displayPrice == null) return
    createOrderMutation.mutate({
      plan_id: selectedPlan.id,
      period: activePeriod,
      coupon_code: couponResult?.valid && couponCode.trim() ? couponCode.trim() : undefined,
    })
  }

  function handlePayPendingOrder() {
    if (!pendingOrder) return
    const method = paymentMethodsQuery.data?.[0]?.id
    if (method == null) {
      toast.error('暂无可用支付方式，请前往订单中心处理')
      navigate(`/orders?trade_no=${encodeURIComponent(pendingOrder.trade_no)}`)
      return
    }
    checkoutPendingMutation.mutate({ trade_no: pendingOrder.trade_no, method })
  }

  function handleCancelPendingOrder() {
    if (!pendingOrder) return
    cancelPendingMutation.mutate({ trade_no: pendingOrder.trade_no })
  }

  return (
    <div className='px-0 pb-5 pt-0 lg:px-6'>
      <div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]'>
        <section className='rocket-dark-surface min-w-0 rounded-2xl border border-border/70 bg-card p-5 dark:border-white/5 dark:bg-[#1e1f1e] md:p-6'>
          <div className='mb-5 inline-flex rounded-2xl border border-border/70 bg-slate-100/80 p-1 shadow-inner dark:border-white/10 dark:bg-black/20'>
            {categoryOptions.map((item) => {
              const active = category === item.key
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  type='button'
                  onClick={() => selectCategory(item.key)}
                  className={cn(
                    'flex min-w-32 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ease-out active:scale-[0.98]',
                    active
                      ? 'bg-[#31564f] text-white shadow-md'
                      : 'text-muted-foreground hover:bg-white/80 hover:text-foreground dark:hover:bg-white/5',
                  )}
                >
                  <Icon className='size-5' stroke={1.75} />
                  {t(item.labelKey)}
                </button>
              )
            })}
          </div>

          <div className='flex gap-3 overflow-x-auto pb-3'>
            {visiblePlans.map((plan) => {
              const period = getAvailablePeriods(plan)[0]
              const price = getPlanPrice(plan, period?.key)
              const active = plan.id === selectedPlan?.id
              return (
                <button
                  key={plan.id}
                  type='button'
                  onClick={() => selectPlan(plan)}
                  style={active ? { borderColor: '#55aa9a', background: 'radial-gradient(circle at 92% 88%, rgba(91, 171, 155, 0.24) 0%, rgba(91, 171, 155, 0.1) 22%, transparent 48%), linear-gradient(135deg, #355e56 0%, #31564f 100%)' } : undefined}
                  className={cn(
                    'min-w-[250px] flex-1 rounded-xl border p-4 text-left transition-all duration-200 ease-out hover:border-primary/60 hover:shadow-xl sm:min-w-[220px]',
                    active
                      ? 'border-[#55aa9a] text-white shadow-[0_8px_18px_rgba(46,139,122,0.08)] [&_.text-foreground]:text-white [&_.text-muted-foreground]:text-white/60'
                      : 'border-border/70 bg-white dark:border-white/5 dark:bg-[#111312]',
                  )}
                >
                  <div className='flex items-center gap-2 border-b border-border/70 pb-2 text-sm text-muted-foreground dark:border-white/10'>
                    <IconDiamond className='size-5 text-foreground' />
                    {period?.key === 'onetime_price' || period?.key === 'reset_price' ? t('plans.onetime') : t('plans.recurring')}
                  </div>
                  <div className='mt-1 text-lg font-semibold'>{plan.name}</div>
                  <div className='flex items-end gap-1'>
                    <span className='text-sm'>¥</span>
                    <span className='font-display text-2xl font-semibold'>{price != null ? (price / 100).toFixed(2) : '--'}</span>
                    <span className='text-sm text-muted-foreground'>{period ? `/ ${t(period.labelKey)}` : ''}</span>
                  </div>
                  <div className='mt-2 text-sm text-muted-foreground'>
                    {t('plans.traffic')}{getPlanTrafficDisplay(plan)}
                  </div>
                </button>
              )
            })}
          </div>

          <div style={{ borderLeftColor: '#56b4a2' }} className='mt-6 border-l-4 pl-3 text-sm font-semibold'>{selectedPlan?.name ?? '--'} - {t('plans.features')}</div>
          <div className='mt-2 grid gap-x-4 gap-y-2 bg-slate-100 p-4 dark:bg-[#050606] md:grid-cols-2'>
            {getPlanFeatures(selectedPlan, t).map((feature) => (
              <div key={feature.text} className='flex items-center gap-2 text-sm text-foreground'>
                <IconCheck className='size-5 text-primary' />
                {feature.text}
              </div>
            ))}
          </div>

          <div style={{ borderLeftColor: '#56b4a2' }} className='mt-5 border-l-4 pl-3 text-sm font-semibold'>{t('plans.period')}</div>
          <div className='mt-2 flex flex-wrap gap-2'>
            {availablePeriods.map((period) => (
              <button
                key={period.key}
                type='button'
                onClick={() => setSelectedPeriod(period.key)}
                className={cn(
                  'min-w-36 rounded-xl border px-4 py-3 text-sm transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]',
                  activePeriod === period.key
                    ? 'border-[#55aa9a] bg-[#e8f5f2] text-[#0f5c4f] shadow-[0_6px_14px_rgba(46,139,122,0.1)] dark:bg-[#294c46] dark:text-white'
                    : 'border-border/70 bg-transparent text-muted-foreground dark:border-border/60 dark:bg-black/20',
                )}
              >
                {t(period.labelKey)} <span className='ml-2 font-semibold'>{formatCurrency(getPlanPrice(selectedPlan, period.key) ?? 0)}</span>
              </button>
            ))}
          </div>

          <div style={{ borderLeftColor: '#56b4a2' }} className='mt-5 border-l-4 pl-3 text-sm font-semibold'>{t('plans.payment')}</div>
          <div className='mt-2 inline-flex min-w-40 items-center gap-3 rounded-xl border border-[#55aa9a] bg-[#e8f5f2] px-4 py-3 text-[#0f5c4f] dark:border-[#55aa9a] dark:bg-[#294c46] dark:text-white'>
            <IconCreditCard className='size-6' />
            {t('plans.alipay')}
          </div>

          <div style={{ borderLeftColor: '#56b4a2' }} className='mt-5 border-l-4 pl-3 text-sm font-semibold'>{t('plans.coupon')}</div>
          <div className='mt-2 flex'>
            <Input
              value={couponCode}
              onChange={(event) => {
                setCouponCode(event.target.value)
                setCouponResult(null)
              }}
              placeholder={t('plans.couponPlaceholder')}
              className='h-10 rounded-r-none bg-transparent dark:bg-black/20'
            />
            <Button
              className='h-10 rounded-l-none bg-[#147f70] text-white hover:bg-[#0f685c]'
              disabled={!couponCode.trim() || checkCouponMutation.isPending}
              onClick={() => checkCouponMutation.mutate()}
            >
              {checkCouponMutation.isPending ? t('plans.validating') : t('plans.validateCoupon')}
            </Button>
          </div>
        </section>

        <aside className='rocket-dark-surface relative self-start overflow-hidden rounded-2xl bg-card shadow-[0_16px_36px_rgba(0,0,0,0.18)] dark:bg-[#222222]'>
          <div className='pointer-events-none absolute inset-x-5 top-0 z-20 h-px bg-[linear-gradient(90deg,transparent_0%,#58aa9c_12%,#58aa9c_88%,transparent_100%)]' />
          <div className='relative flex h-[170px] flex-col items-center justify-center overflow-hidden rounded-t-2xl border border-b-0 border-[#8bbab1] bg-[linear-gradient(135deg,#e5efed,#f7fafa)] px-6 dark:border-[#477b72] dark:bg-[linear-gradient(135deg,#292f2d,#252525)]'>
            <div className='pointer-events-none absolute left-1/2 top-0 h-20 w-48 -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(73,145,132,0.2)_0%,rgba(58,113,104,0.09)_38%,transparent_74%)]' />
            <IconQrcode className='relative size-10' />
            <div className='relative mt-3 text-xl font-semibold'>{t('plans.invoice')}</div>
          </div>
          <div className='absolute inset-x-0 top-[170px] h-px bg-[repeating-linear-gradient(90deg,#515655_0_4px,transparent_4px_7px)]' />
          <div className='absolute left-0 top-[170px] size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background' />
          <div className='absolute right-0 top-[170px] size-7 translate-x-1/2 -translate-y-1/2 rounded-full bg-background' />
          <div className='space-y-4 p-5 text-sm'>
            <div className='flex justify-between gap-4 text-muted-foreground'><span>{t('plans.name')}</span><strong className='text-right text-foreground'>{selectedPlan?.name ?? '--'}</strong></div>
            <div className='flex justify-between gap-4 text-muted-foreground'><span>{t('plans.period')}</span><span className='rounded border border-lime-600/70 bg-transparent px-2 py-0.5 text-lime-600 dark:border-lime-700/60 dark:text-lime-400'>{periodOptions.find((item) => item.key === activePeriod) ? t(periodOptions.find((item) => item.key === activePeriod)!.labelKey) : '--'}</span></div>
            <div className='flex justify-between gap-4 text-muted-foreground'><span>{t('plans.payment')}</span><span className='rounded border border-lime-600/70 bg-transparent px-2 py-0.5 text-lime-600 dark:border-lime-700/60 dark:text-lime-400'>{t('plans.alipay')}</span></div>
            <div className='flex justify-between gap-4 text-muted-foreground'><span>{t('plans.original')}</span><strong className='text-foreground'>{displayPrice != null ? formatCurrency(displayPrice) : '--'}</strong></div>
            <div className='flex items-end justify-between gap-4 text-muted-foreground'><span>{t('plans.payable')}</span><strong className='font-display text-3xl text-foreground'>{displayPrice != null ? formatCurrency(displayPrice) : '--'}</strong></div>
            <Button className='h-10 w-full rounded-lg' onClick={handlePurchase} disabled={createOrderMutation.isPending || displayPrice == null}>
              {createOrderMutation.isPending ? t('plans.creating') : t('dashboard.payNow')}
            </Button>
            <div className='flex items-center justify-center gap-2 text-base'><IconLock className='size-5 text-emerald-300' />{t('plans.secure')}</div>
          </div>
        </aside>
      </div>

      <Dialog open={pendingDialogOpen && !!pendingOrder} onOpenChange={setPendingDialogOpen}>
        <DialogContent className='max-w-[460px] overflow-visible border-[#d6dedb] bg-[#fbfdfc] p-0 text-slate-900 shadow-2xl shadow-black/25 dark:border-[#d6dedb] dark:bg-[#fbfdfc]'>
          {pendingOrder ? (
            <div className='relative overflow-hidden rounded-2xl border border-[#d6dedb] bg-[radial-gradient(circle_at_100%_100%,rgba(93,190,168,0.16)_0%,transparent_34%),linear-gradient(145deg,#ffffff_0%,#fbfdfc_72%,#eefaf7_100%)] px-7 pb-7 pt-8'>
              <div className='absolute -right-3 -top-10 rotate-[-12deg] text-[#3174f2] drop-shadow-[0_14px_18px_rgba(49,116,242,0.26)]'>
                <div className='relative flex h-28 w-28 items-center justify-center rounded-[28px] bg-[linear-gradient(145deg,#eef3ff,#8eb5ff)] shadow-lg'>
                  <IconCreditCard className='size-16' stroke={1.5} />
                  <div className='absolute -bottom-3 -left-5 flex size-11 items-center justify-center rounded-2xl bg-[#ffd94e] text-white shadow-lg'>
                    <IconReceipt className='size-6' />
                  </div>
                </div>
              </div>

              <DialogHeader className='relative space-y-2 pr-20 text-left'>
                <DialogTitle className='text-3xl font-semibold tracking-tight text-slate-900'>{t('plans.pending')}</DialogTitle>
                <DialogDescription className='text-slate-500'>{t('plans.pendingDesc')}</DialogDescription>
              </DialogHeader>

              <div className='relative mt-6 space-y-2 text-base leading-7'>
                <div className='text-slate-500'>
                  {t('dashboard.orderNo')}
                  <span className='break-all text-[#2e72f6]'>{pendingOrder.trade_no}</span>
                </div>
                <div className='text-slate-500'>{t('plans.orderedAt')}{formatDateTime(pendingOrder.created_at)}</div>
                <div className='flex flex-wrap items-center gap-2 font-semibold text-slate-900'>
                  <span>{t('dashboard.plan')}{pendingOrder.plan.name}</span>
                  <span className='rounded-md bg-[#eaf3ff] px-2 py-0.5 font-medium text-[#2e72f6]'>
                    {periodOptions.find((item) => item.key === pendingOrder.period) ? t(periodOptions.find((item) => item.key === pendingOrder.period)!.labelKey) : pendingOrder.period}
                  </span>
                </div>
                <div className='font-semibold text-slate-900'>{t('dashboard.amount')}{formatCurrency(pendingOrder.total_amount)}</div>
              </div>

              <div className='relative mt-12 flex flex-col gap-3'>
                <Button
                  className='h-12 rounded-xl bg-[#59b7a2] text-lg font-semibold text-white hover:bg-[#4da992]'
                  disabled={checkoutPendingMutation.isPending || paymentMethodsQuery.isLoading}
                  onClick={handlePayPendingOrder}
                >
                  {checkoutPendingMutation.isPending ? t('plans.paying') : t('dashboard.payNow')}
                </Button>
                <Button
                  variant='outline'
                  className='h-12 rounded-xl border-rose-400 bg-white text-lg text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:bg-white dark:text-rose-500 dark:hover:bg-rose-50 dark:hover:text-rose-600'
                  disabled={cancelPendingMutation.isPending}
                  onClick={handleCancelPendingOrder}
                >
                  {cancelPendingMutation.isPending ? t('plans.cancelling') : t('plans.cancel')}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
