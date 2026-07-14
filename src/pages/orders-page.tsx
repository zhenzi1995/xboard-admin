import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PaginationControls } from '@/components/ui/pagination-controls'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  cancelOrder,
  checkOrderStatus,
  checkoutOrder,
  getOrderDetail,
  getOrders,
  getPaymentMethods,
} from '@/lib/api/services/orders'
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { Order, OrderDetail, PaymentMethod } from '@/lib/api/types'
import { useAuth } from '@/features/auth/auth-store'
import { useTranslation } from '@/lib/locale'

const periodLabelMap = {
  month_price: 'period.month', quarter_price: 'period.quarter', half_year_price: 'period.halfYear', year_price: 'period.year',
  two_year_price: 'period.twoYears', three_year_price: 'period.threeYears', onetime_price: 'period.onetime', reset_price: 'period.reset',
} as const

const statusMap = {
  0: { labelKey: 'orders.pending', variant: 'warning', summaryKey: 'orders.statusPending' },
  1: { labelKey: 'orders.status', variant: 'secondary', summaryKey: 'orders.statusProcessing' },
  2: { labelKey: 'orders.cancelled', variant: 'destructive', summaryKey: 'orders.statusCancelled' },
  3: { labelKey: 'orders.completed', variant: 'success', summaryKey: 'orders.statusCompleted' },
  4: { labelKey: 'orders.completed', variant: 'success', summaryKey: 'orders.statusOffset' },
} as const

function getPeriodLabel(period: string | undefined, t: ReturnType<typeof useTranslation>['t']) {
  if (!period) return '--'
  return period in periodLabelMap ? t(periodLabelMap[period as keyof typeof periodLabelMap]) : period
}

function getStatusMeta(status: number, t: ReturnType<typeof useTranslation>['t']) {
  const item = statusMap[status as keyof typeof statusMap] ?? statusMap[0]
  return { ...item, label: t(item.labelKey), summary: t(item.summaryKey) }
}

function getPlanPeriodPrice(detail: OrderDetail) {
  const plan = detail.plan as unknown as Record<string, number | null | undefined>
  return plan[detail.period] ?? detail.total_amount
}

function sortOrders(orders: Order[]) {
  return [...orders].sort((a, b) => b.created_at - a.created_at)
}

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = 'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined
    const message = maybeResponse?.data?.message
    if (typeof message === 'string' && message.trim()) return message

    const directMessage = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (typeof directMessage === 'string' && directMessage.trim()) return directMessage
  }

  return fallback
}

function getPaymentFallbackMeta(name: string) {
  if (name.includes('支付宝')) {
    return { label: '支', className: 'bg-[#1677ff] text-white' }
  }
  if (name.includes('微信')) {
    return { label: '微', className: 'bg-[#07c160] text-white' }
  }
  if (name.includes('余额')) {
    return { label: '¥', className: 'bg-amber-500 text-white' }
  }
  return { label: name.slice(0, 1) || '?', className: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100' }
}

function getPaymentIconClass(name: string) {
  if (name.includes('支付宝')) {
    return 'h-7 w-7'
  }
  if (name.includes('微信')) {
    return 'h-[1.875rem] w-10'
  }
  if (name.includes('余额')) {
    return 'h-7 w-7'
  }
  return 'h-[1.875rem] w-[1.875rem]'
}

function PaymentMethodIcon({ method }: { method: PaymentMethod }) {
  const [broken, setBroken] = useState(false)
  const fallback = getPaymentFallbackMeta(method.name)
  const iconClassName = getPaymentIconClass(method.name)

  return (
    <div className='flex h-10 w-11 shrink-0 items-center justify-center overflow-hidden'>
      {!broken ? (
        <img
          src={method.icon}
          alt={method.name}
          className={`${iconClassName} object-contain`}
          onError={() => setBroken(true)}
        />
      ) : (
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-semibold ${fallback.className}`}>
          {fallback.label}
        </div>
      )}
    </div>
  )
}

type OrderFilter = 'all' | 'pending' | 'completed' | 'cancelled'
const ordersPerPage = 8

export function OrdersPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const highlightedTradeNo = searchParams.get('trade_no')
  const [selectedTradeNo, setSelectedTradeNo] = useState<string | null>(null)
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<number | null>(null)
  const { t } = useTranslation()

  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const paymentMethodsQuery = useQuery({ queryKey: ['order-payment-methods'], queryFn: getPaymentMethods })
  const orders = useMemo(() => sortOrders(ordersQuery.data ?? []), [ordersQuery.data])
  const filteredOrders = useMemo(() => orders.filter((order) => {
    switch (orderFilter) {
      case 'pending':
        return order.status === 0
      case 'completed':
        return order.status === 3
      case 'cancelled':
        return order.status === 2
      default:
        return true
    }
  }), [orderFilter, orders])
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ordersPerPage))
  const currentOrdersPage = Math.min(currentPage, totalPages)
  const paginatedOrders = useMemo(() => {
    const start = (currentOrdersPage - 1) * ordersPerPage
    return filteredOrders.slice(start, start + ordersPerPage)
  }, [currentOrdersPage, filteredOrders])

  const activeTradeNo = useMemo(() => {
    if (highlightedTradeNo && paginatedOrders.some((item) => item.trade_no === highlightedTradeNo)) {
      return highlightedTradeNo
    }
    if (selectedTradeNo && paginatedOrders.some((item) => item.trade_no === selectedTradeNo)) {
      return selectedTradeNo
    }
    return paginatedOrders[0]?.trade_no ?? null
  }, [highlightedTradeNo, paginatedOrders, selectedTradeNo])

  useEffect(() => {
    setCurrentPage(1)
    setSelectedTradeNo(null)
  }, [orderFilter])

  useEffect(() => {
    if (!highlightedTradeNo) return
    const index = filteredOrders.findIndex((order) => order.trade_no === highlightedTradeNo)
    if (index >= 0) setCurrentPage(Math.floor(index / ordersPerPage) + 1)
  }, [filteredOrders, highlightedTradeNo])

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  const activePaymentMethodId = useMemo(() => {
    const methods = paymentMethodsQuery.data ?? []
    if (selectedPaymentMethodId != null && methods.some((method) => method.id === selectedPaymentMethodId)) {
      return selectedPaymentMethodId
    }
    return methods[0]?.id ?? null
  }, [paymentMethodsQuery.data, selectedPaymentMethodId])

  useEffect(() => {
    if (!highlightedTradeNo || activeTradeNo !== highlightedTradeNo) return
    const next = new URLSearchParams(searchParams)
    next.delete('trade_no')
    setSearchParams(next, { replace: true })
  }, [activeTradeNo, highlightedTradeNo, searchParams, setSearchParams])

  const detailQuery = useQuery({
    queryKey: ['order-detail', activeTradeNo],
    queryFn: () => getOrderDetail(activeTradeNo as string),
    enabled: activeTradeNo != null,
    refetchInterval: (query) => {
      const detail = query.state.data as OrderDetail | undefined
      if (!detail) return false
      return detail.status === 0 || detail.status === 1 ? 10000 : false
    },
    refetchIntervalInBackground: true,
  })

  const detail = detailQuery.data
  const balance = user?.balance ?? 0
  const isFullyPaidByBalance = Boolean(detail && detail.total_amount <= 0)

  const orderStatusQuery = useQuery({
    queryKey: ['order-status', activeTradeNo],
    queryFn: () => checkOrderStatus(activeTradeNo as string),
    enabled: activeTradeNo != null && (detail?.status === 0 || detail?.status === 1),
    refetchInterval: 10000,
    refetchIntervalInBackground: true,
  })
  useEffect(() => {
    if (!activeTradeNo || orderStatusQuery.data == null) return
    queryClient.setQueryData<Order[]>(['orders'], (current) => sortOrders((current ?? []).map((item) => (
      item.trade_no === activeTradeNo ? { ...item, status: orderStatusQuery.data as number } : item
    ))))
    queryClient.setQueryData<OrderDetail | undefined>(['order-detail', activeTradeNo], (current) => current ? { ...current, status: orderStatusQuery.data as number } : current)
  }, [activeTradeNo, orderStatusQuery.data, queryClient])

  const cancelOrderMutation = useMutation({
    mutationFn: cancelOrder,
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<Order[]>(['orders'], (current) => sortOrders((current ?? []).map((item) => (
        item.trade_no === variables.trade_no ? { ...item, status: 2 } : item
      ))))
      queryClient.setQueryData<OrderDetail | undefined>(['order-detail', variables.trade_no], (current) => current ? { ...current, status: 2 } : current)
      toast.success('订单已取消')
      setCancelDialogOpen(false)
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, '取消订单失败，请稍后重试'))
    },
  })

  const checkoutOrderMutation = useMutation({
    mutationFn: checkoutOrder,
    onSuccess: (checkoutUrl, variables) => {
      toast.success('正在跳转支付')
      setPaymentDialogOpen(false)
      queryClient.setQueryData<Order[]>(['orders'], (current) => sortOrders((current ?? []).map((item) => (
        item.trade_no === variables.trade_no ? { ...item, status: 1 } : item
      ))))
      queryClient.setQueryData<OrderDetail | undefined>(['order-detail', variables.trade_no], (current) => current ? { ...current, status: 1 } : current)
      if (checkoutUrl) {
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, '发起支付失败，请稍后重试'))
    },
  })

  const pendingCount = orders.filter((item) => item.status === 0).length
  const completedCount = orders.filter((item) => item.status === 3).length
  const cancelledCount = orders.filter((item) => item.status === 2).length
  const totalAmount = orders.reduce((sum, item) => sum + item.total_amount, 0)
  const summaryCards = [
    {
      label: t('orders.count'),
      value: orders.length,
    },
    {
      label: t('orders.pending'),
      value: pendingCount,
    },
    {
      label: t('orders.completed'),
      value: completedCount,
    },
    {
      label: t('orders.totalAmount'),
      value: formatCurrency(totalAmount),
    },
  ]

  function handleCancelOrder() {
    if (!activeTradeNo) {
      toast.error('请先选择订单')
      return
    }
    cancelOrderMutation.mutate({ trade_no: activeTradeNo })
  }

  function handleCheckoutOrder() {
    if (!activeTradeNo) {
      toast.error('请先选择订单')
      return
    }
    if (isFullyPaidByBalance) {
      checkoutOrderMutation.mutate({ trade_no: activeTradeNo, method: 0 })
      return
    }

    if (activePaymentMethodId == null) {
      toast.error('请选择支付方式')
      return
    }
    checkoutOrderMutation.mutate({ trade_no: activeTradeNo, method: activePaymentMethodId })
  }

  return (
    <div className='space-y-6'>
      <div className='px-4 lg:px-6'>
        <section className='relative min-h-[160px] overflow-hidden rounded-xl border border-primary/15 bg-card'>
          <div className='absolute -left-20 -top-20 size-64 rounded-full bg-primary/35 blur-3xl' />
          <div className='absolute right-12 top-3 size-36 rounded-full bg-sky-400/20 blur-3xl' />
          <div className='relative grid min-h-[160px] gap-5 border border-white/40 bg-white/45 p-[25px] backdrop-blur-3xl dark:border-white/5 dark:bg-black/20 lg:grid-cols-[minmax(220px,0.8fr)_1fr] lg:items-start'>
            <div>
              <h2 className='text-xl font-semibold text-slate-950 dark:text-foreground'>{t('orders.list')}</h2>
              <p className='mt-2 text-sm text-slate-500 dark:text-muted-foreground'>{t('orders.listDesc')}</p>
            </div>
            <div className='grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:self-center xl:grid-cols-4'>
              {summaryCards.map((card) => (
                <div
                  key={card.label}
                  className='min-w-0 text-left lg:text-center'
                >
                  <div className='font-display text-2xl font-semibold leading-none text-slate-950 dark:text-foreground'>{card.value}</div>
                  <div className='mt-2 text-sm font-medium text-slate-500 dark:text-muted-foreground'>{card.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className='px-4 lg:px-6'>
        <div className='grid gap-5 xl:grid-cols-[0.95fr_1.05fr]'>
          <Card className='border-slate-200/90 bg-white/96 shadow-lg shadow-slate-200/60 dark:border-border/70 dark:bg-card dark:shadow-none'>
            <CardHeader className='space-y-4'>
              <div>
                <CardTitle>{t('orders.list')}</CardTitle>
                <CardDescription>{t('orders.listDesc')}</CardDescription>
              </div>
              <div className='flex flex-wrap gap-2'>
                {[
                  { key: 'all' as const, label: `${t('orders.all')} ${orders.length}` },
                  { key: 'pending' as const, label: `${t('orders.pending')} ${pendingCount}` },
                  { key: 'completed' as const, label: `${t('orders.completed')} ${completedCount}` },
                  { key: 'cancelled' as const, label: `${t('orders.cancelled')} ${cancelledCount}` },
                ].map((item) => (
                  <Button
                    key={item.key}
                    variant={orderFilter === item.key ? 'default' : 'outline'}
                    className={orderFilter === item.key ? 'rounded-2xl' : 'rounded-2xl bg-white/90 dark:bg-transparent'}
                    onClick={() => setOrderFilter(item.key)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent className='space-y-3'>
              {ordersQuery.isError ? (
                <div className='rounded-3xl border border-rose-200 bg-rose-50/80 p-6 dark:border-rose-500/30 dark:bg-rose-500/10'>
                  <div className='text-base font-medium text-rose-700 dark:text-rose-300'>订单列表加载失败</div>
                  <div className='mt-2 text-sm text-rose-600/90 dark:text-rose-200/80'>订单暂时加载失败，请稍后重新加载。</div>
                  <div className='mt-4'>
                    <Button variant='outline' className='bg-white/90 dark:bg-transparent' onClick={() => ordersQuery.refetch()}>
                      重新加载
                    </Button>
                  </div>
                </div>
              ) : ordersQuery.isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className='rounded-3xl border border-slate-200/80 bg-slate-50/85 p-5 dark:border-border/70 dark:bg-background/35'>
                    <div className='h-5 w-40 rounded-full bg-slate-200/80 dark:bg-white/10' />
                    <div className='mt-3 h-4 w-32 rounded-full bg-slate-200/60 dark:bg-white/5' />
                  </div>
                ))
              ) : paginatedOrders.map((order) => {
                const status = getStatusMeta(order.status, t)
                const active = order.trade_no === activeTradeNo
                const highlighted = order.trade_no === highlightedTradeNo
                return (
                  <button
                    key={order.trade_no}
                    type='button'
                    onClick={() => setSelectedTradeNo(order.trade_no)}
                    className={active
                      ? `w-full rounded-3xl border p-4 text-left shadow-sm transition ${highlighted ? 'border-sky-400 bg-sky-50/70 dark:border-sky-400/50 dark:bg-sky-500/10' : 'border-primary/35 bg-primary/5 dark:bg-primary/10'}`
                      : `w-full rounded-3xl border p-4 text-left transition hover:border-primary/30 hover:bg-white dark:border-border/70 dark:bg-background/35 dark:hover:bg-background/50 ${highlighted ? 'border-sky-300 bg-sky-50/60 dark:border-sky-500/30 dark:bg-sky-500/5' : 'border-slate-200/80 bg-slate-50/85'}`}
                  >
                    <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
                      <div className='min-w-0 space-y-2'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <div className='break-all font-semibold text-slate-900 dark:text-foreground'>{order.trade_no}</div>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <div className='break-words text-sm text-slate-900 dark:text-foreground'>{order.plan.name} · {getPeriodLabel(order.period, t)}</div>
                        <div className='text-sm text-slate-500 dark:text-muted-foreground'>{t('orders.createdAt')}{formatDateTime(order.created_at)}</div>
                      </div>
                      <div className='text-base font-semibold text-slate-900 dark:text-foreground'>{formatCurrency(order.total_amount)}</div>
                    </div>
                  </button>
                )
              })}
              {!ordersQuery.isLoading && orders.length === 0 ? (
                <div className='rounded-3xl border border-dashed border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground'>暂无订单记录。</div>
              ) : null}
              {!ordersQuery.isLoading && orders.length > 0 && filteredOrders.length === 0 ? (
                <div className='rounded-3xl border border-dashed border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground'>当前筛选条件下没有匹配的订单。</div>
              ) : null}
              {!ordersQuery.isLoading ? (
                <PaginationControls
                  page={currentOrdersPage}
                  totalPages={totalPages}
                  totalItems={filteredOrders.length}
                  pageSize={ordersPerPage}
                  itemLabel='条订单'
                  onPageChange={setCurrentPage}
                />
              ) : null}
            </CardContent>
          </Card>

          <Card className='border-slate-200/90 bg-white/96 shadow-lg shadow-slate-200/60 dark:border-border/70 dark:bg-card dark:shadow-none'>
            <CardHeader>
              <CardTitle>{t('orders.detail')}</CardTitle>
              <CardDescription>{t('orders.detailDesc')}</CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              {detailQuery.isError ? (
                <div className='rounded-3xl border border-rose-200 bg-rose-50/80 p-6 dark:border-rose-500/30 dark:bg-rose-500/10'>
                  <div className='text-base font-medium text-rose-700 dark:text-rose-300'>订单详情加载失败</div>
                  <div className='mt-2 text-sm text-rose-600/90 dark:text-rose-200/80'>订单详情暂时加载失败，请点击按钮重新加载。</div>
                  <div className='mt-4'>
                    <Button variant='outline' className='bg-white/90 dark:bg-transparent' onClick={() => detailQuery.refetch()}>
                      重新加载详情
                    </Button>
                  </div>
                </div>
              ) : detailQuery.isLoading ? (
                <div className='space-y-3'>
                  <div className='h-6 w-48 rounded-full bg-slate-200/80 dark:bg-white/10' />
                  <div className='h-24 rounded-3xl bg-slate-100/80 dark:bg-white/5' />
                </div>
              ) : detail ? (
                <>
                  <div className='rounded-3xl border border-slate-200/80 bg-slate-50/85 p-4 dark:border-border/70 dark:bg-background/35'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Badge variant={getStatusMeta(detail.status, t).variant}>{getStatusMeta(detail.status, t).label}</Badge>
                      <Badge variant='outline' className='bg-white/90 dark:bg-transparent'>{getPeriodLabel(detail.period, t)}</Badge>
                      {(detail.status === 0 || detail.status === 1) ? (
                        <Badge variant='outline' className='border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300'>
                          {t('orders.polling')}
                        </Badge>
                      ) : null}
                    </div>
                    <div className='mt-2 break-words text-lg font-semibold text-slate-900 dark:text-foreground'>{detail.plan.name}</div>
                    <div className='mt-1.5 break-all text-xs text-slate-500 dark:text-muted-foreground'>{t('dashboard.orderNo')}{detail.trade_no}</div>
                    <div className='mt-1 text-xs text-slate-500 dark:text-muted-foreground'>{t('orders.createdAt')}{formatDateTime(detail.created_at)}</div>
                    {(detail.status === 0 || detail.status === 1) ? (
                      <div className='mt-3 rounded-2xl border border-sky-200/80 bg-sky-50/80 px-4 py-3 text-sm text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200'>
                        {t('orders.updating')}
                      </div>
                    ) : null}
                  </div>

                  <div className='grid gap-3 sm:grid-cols-2'>
                    <div className='rounded-3xl border border-slate-200/80 bg-slate-50/85 p-4 dark:border-border/70 dark:bg-background/35'>
                      <div className='text-xs text-slate-500 dark:text-muted-foreground'>{t('orders.traffic')}</div>
                      <div className='mt-1.5 text-base font-semibold text-slate-900 dark:text-foreground'>{detail.plan.transfer_enable} GB</div>
                    </div>
                    <div className='rounded-3xl border border-slate-200/80 bg-slate-50/85 p-4 dark:border-border/70 dark:bg-background/35'>
                      <div className='text-xs text-slate-500 dark:text-muted-foreground'>{t('orders.statusDesc')}</div>
                      <div className='mt-1.5 text-sm text-slate-900 dark:text-foreground'>{getStatusMeta(detail.status, t).summary}</div>
                    </div>
                  </div>

                  <div className='space-y-2 rounded-3xl border border-slate-200/80 bg-white/90 p-4 dark:border-border/70 dark:bg-background/20'>
                    <div className='text-sm font-medium text-slate-900 dark:text-foreground'>{t('orders.summary')}</div>
                    <div className='flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-muted-foreground'><span>{t('orders.price')}</span><span>{formatCurrency(getPlanPeriodPrice(detail))}</span></div>
                    <div className='flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-muted-foreground'><span>{t('orders.balance')}</span><span>{formatCurrency(detail.balance_amount)}</span></div>
                    <div className='flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-muted-foreground'><span>{t('orders.discount')}</span><span>{formatCurrency(detail.discount_amount)}</span></div>
                    <div className='flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-muted-foreground'><span>{t('orders.fee')}</span><span>{formatCurrency(detail.handling_amount)}</span></div>
                    <div className='h-px bg-slate-200/80 dark:bg-border' />
                    <div className='flex flex-col gap-1 text-sm font-semibold text-slate-900 sm:flex-row sm:items-center sm:justify-between dark:text-foreground'><span>{t('orders.total')}</span><span>{formatCurrency(detail.total_amount)}</span></div>
                  </div>

                  <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap'>
                    {detail.status === 0 ? (
                      <>
                        <Button className='w-full sm:w-auto' onClick={() => setPaymentDialogOpen(true)} disabled={checkoutOrderMutation.isPending}>{t('orders.continue')}</Button>
                        <Button variant='outline' className='w-full bg-white/90 sm:w-auto dark:bg-transparent' onClick={() => setCancelDialogOpen(true)} disabled={cancelOrderMutation.isPending}>{t('plans.cancel')}</Button>
                      </>
                    ) : null}
                    <Button variant='outline' className='w-full bg-white/90 sm:w-auto dark:bg-transparent' onClick={() => detailQuery.refetch()} disabled={detailQuery.isFetching}>{t('orders.refresh')}</Button>
                  </div>
                </>
              ) : (
                <div className='rounded-3xl border border-dashed border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground'>请选择一条订单查看详情。</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className='border-slate-200/90 bg-white/96 shadow-2xl shadow-slate-200/70 dark:border-border dark:bg-card dark:shadow-black/30'>
          <DialogHeader>
            <DialogTitle>选择支付方式</DialogTitle>
            <DialogDescription>{isFullyPaidByBalance ? '订单已由账户余额抵扣，确认后即可开通。' : '请选择一个可用的在线支付方式完成剩余金额。'}</DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            {detail && detail.balance_amount > 0 ? (
              <div className='rounded-3xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'>
                已使用账户余额抵扣 {formatCurrency(detail.balance_amount)}，当前余额 {formatCurrency(balance)}。
              </div>
            ) : null}

            {!isFullyPaidByBalance && paymentMethodsQuery.isError ? (
              <div className='rounded-3xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'>
                支付方式加载失败，请稍后重试。
              </div>
            ) : !isFullyPaidByBalance && paymentMethodsQuery.data?.length ? paymentMethodsQuery.data.map((method: PaymentMethod) => {
              const active = method.id === activePaymentMethodId
              return (
                <button
                  key={method.id}
                  type='button'
                  onClick={() => setSelectedPaymentMethodId(method.id)}
                  className={active
                    ? 'flex w-full items-center gap-4 rounded-3xl border border-primary/35 bg-primary/5 p-4 text-left dark:bg-primary/10'
                    : 'flex w-full items-center gap-4 rounded-3xl border border-slate-200/80 bg-slate-50/85 p-4 text-left dark:border-border/70 dark:bg-background/35'}
                >
                  <PaymentMethodIcon method={method} />
                  <div className='font-medium text-slate-900 dark:text-foreground'>{method.name}</div>
                </button>
              )
            }) : !isFullyPaidByBalance ? (
              <div className='rounded-3xl border border-dashed border-slate-200/80 bg-slate-50/70 p-6 text-sm text-slate-500 dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground'>
                当前没有可用的支付方式。
              </div>
            ) : null}
            <div className='flex flex-col gap-3 sm:flex-row'>
              <Button className='w-full sm:w-auto' onClick={handleCheckoutOrder} disabled={checkoutOrderMutation.isPending}>{checkoutOrderMutation.isPending ? '处理中...' : isFullyPaidByBalance ? '确认开通' : '确认支付'}</Button>
              <Button variant='outline' className='w-full bg-white/90 sm:w-auto dark:bg-transparent' onClick={() => setPaymentDialogOpen(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className='border-slate-200/90 bg-white/96 shadow-2xl shadow-slate-200/70 dark:border-border dark:bg-card dark:shadow-black/30'>
          <DialogHeader>
            <DialogTitle>确认取消订单？</DialogTitle>
            <DialogDescription>取消后该订单将不可继续支付，请确认是否继续。</DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='break-all rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-sm text-slate-600 dark:border-border/70 dark:bg-background/35 dark:text-muted-foreground'>
              当前订单：{detail ? `${detail.trade_no} · ${detail.plan.name}` : '--'}
            </div>
            <div className='flex flex-col gap-3 sm:flex-row'>
              <Button className='w-full sm:w-auto' variant='destructive' onClick={handleCancelOrder} disabled={cancelOrderMutation.isPending}>{cancelOrderMutation.isPending ? '取消中...' : '确认取消'}</Button>
              <Button variant='outline' className='w-full bg-white/90 sm:w-auto dark:bg-transparent' onClick={() => setCancelDialogOpen(false)}>返回</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
