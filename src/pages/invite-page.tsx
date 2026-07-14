import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { IconCopy, IconLink, IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { copyText } from '@/lib/clipboard'
import { transferCommissionToBalance } from '@/lib/api/services/account'
import { generateInviteCode, getInviteDetails, getInviteStat, withdrawCommission } from '@/lib/api/services/invite'
import { getApiErrorMessage } from '@/lib/api/errors'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { useAuth } from '@/features/auth/auth-store'
import type { InviteStat } from '@/lib/api/types'
import { useTranslation } from '@/lib/locale'

type WithdrawalChannel = 'alipay' | 'usdt' | 'paypal'
const commissionRecordsPerPage = 8

const withdrawalChannels: Array<{ value: WithdrawalChannel; label: string }> = [
  { value: 'alipay', label: '支付宝' },
  { value: 'usdt', label: 'USDT' },
  { value: 'paypal', label: 'PayPal' },
]

function getInviteLink(code?: string) {
  if (!code || typeof window === 'undefined') return ''
  return `${window.location.origin}/register?code=${encodeURIComponent(code)}`
}

export function InvitePage() {
  const queryClient = useQueryClient()
  const { user, patchUser } = useAuth()
  const inviteQuery = useQuery({ queryKey: ['invite'], queryFn: getInviteStat })
  const inviteDetailsQuery = useQuery({ queryKey: ['invite-details'], queryFn: getInviteDetails })
  const invite = inviteQuery.data
  const records = inviteDetailsQuery.data ?? []
  const commissionBalance = invite?.stat.commission_balance ?? 0
  const commissionPending = invite?.stat.commission_pending ?? 0
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [recordsPage, setRecordsPage] = useState(1)
  const [withdrawChannel, setWithdrawChannel] = useState<WithdrawalChannel>('alipay')
  const [withdrawAccount, setWithdrawAccount] = useState('')
  const [transferAmount, setTransferAmount] = useState('')
  const inviteRows = useMemo(() => (invite?.codes ?? []).map((item) => ({ ...item, link: getInviteLink(item.code) })), [invite?.codes])
  const totalRecordsPages = Math.max(1, Math.ceil(records.length / commissionRecordsPerPage))
  const currentRecordsPage = Math.min(recordsPage, totalRecordsPages)
  const paginatedRecords = records.slice((currentRecordsPage - 1) * commissionRecordsPerPage, currentRecordsPage * commissionRecordsPerPage)
  const { t } = useTranslation()

  const generateInviteMutation = useMutation({
    mutationFn: generateInviteCode,
    onSuccess: async () => {
      toast.success('邀请码已生成')
      await queryClient.invalidateQueries({ queryKey: ['invite'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '生成邀请码失败，请稍后重试')),
  })

  const withdrawMutation = useMutation({
    mutationFn: withdrawCommission,
    onSuccess: () => {
      toast.success('提现申请已提交')
      setWithdrawOpen(false)
      setWithdrawAccount('')
      queryClient.setQueryData<InviteStat | undefined>(['invite'], (current) => current ? { ...current, stat: { ...current.stat, commission_balance: 0 } } : current)
      patchUser({ commission_balance: 0 })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '提现申请提交失败')),
  })

  const transferMutation = useMutation({
    mutationFn: transferCommissionToBalance,
    onSuccess: (_data, amount) => {
      const nextCommissionBalance = Math.max(0, commissionBalance - (amount ?? 0))
      toast.success('佣金已划转到账户余额')
      setTransferOpen(false)
      setTransferAmount('')
      queryClient.setQueryData<InviteStat | undefined>(['invite'], (current) => current ? { ...current, stat: { ...current.stat, commission_balance: nextCommissionBalance } } : current)
      patchUser({ commission_balance: nextCommissionBalance, balance: (user?.balance ?? 0) + (amount ?? 0) })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, '佣金划转失败')),
  })

  async function copyInviteLink(link: string) {
    if (!link) return
    try {
      await copyText(link)
      toast.success('邀请链接已复制')
    } catch {
      toast.error('复制失败，请稍后重试')
    }
  }

  function handleWithdraw() {
    if (!withdrawAccount.trim()) return toast.error('请输入提现账号')
    if (commissionBalance <= 0) return toast.error('当前没有可提现佣金')
    withdrawMutation.mutate({ withdraw_method: withdrawChannel, withdraw_account: withdrawAccount.trim() })
  }

  function handleTransfer() {
    const amount = Math.round(Number(transferAmount) * 100)
    if (!amount || amount <= 0) return toast.error('请输入正确的划转金额')
    if (amount > commissionBalance) return toast.error('划转金额不能超过当前佣金')
    transferMutation.mutate(amount)
  }

  return (
    <>
      <div className='space-y-6 px-0 pb-5 pt-0 lg:px-6'>
        <section className='relative min-h-[160px] overflow-hidden rounded-xl border border-primary/15 bg-card'>
          <div className='absolute -left-20 -top-20 size-64 rounded-full bg-primary/35 blur-3xl' />
          <div className='absolute right-12 top-3 size-36 rounded-full bg-amber-300/20 blur-3xl' />
          <div className='relative grid min-h-[160px] gap-5 border border-white/40 bg-white/45 p-[25px] backdrop-blur-3xl dark:border-white/5 dark:bg-black/20 lg:grid-cols-[minmax(260px,0.85fr)_1fr] lg:items-start'>
            <div>
              <h1 className='text-xl font-semibold'>{t('invite.title')}</h1>
              <div className='mt-2 flex flex-wrap items-center gap-3'>
                <div className='font-display text-3xl font-semibold'>{formatCurrency(commissionBalance)}</div>
                <Button size='sm' className='h-9 rounded-xl px-4' onClick={() => setTransferOpen(true)}>{t('settings.transfer')}</Button>
                <Button size='sm' variant='outline' className='h-9 rounded-xl border-slate-300 bg-white px-4 text-slate-900 hover:bg-slate-100 dark:border-border dark:bg-transparent dark:text-foreground dark:hover:bg-muted' onClick={() => setWithdrawOpen(true)}>{t('settings.withdraw')}</Button>
              </div>
              <div className='text-sm text-muted-foreground'>{t('invite.current')}</div>
            </div>
            <div className='grid gap-x-6 gap-y-4 text-left sm:grid-cols-2 lg:self-center xl:grid-cols-4 xl:text-center'>
              <div><strong className='text-2xl'>{invite?.stat.invite_count ?? 0}</strong><div className='mt-1 text-sm text-muted-foreground'>{t('invite.count')}</div></div>
              <div><strong className='text-2xl'>10%</strong><div className='mt-1 text-sm text-muted-foreground'>{t('invite.rate')}</div></div>
              <div><strong className='text-2xl'>{formatCurrency(commissionPending)}</strong><div className='mt-1 text-sm text-muted-foreground'>{t('invite.pending')}</div></div>
              <div><strong className='text-2xl'>{formatCurrency(commissionBalance + commissionPending)}</strong><div className='mt-1 text-sm text-muted-foreground'>{t('invite.total')}</div></div>
            </div>
          </div>
        </section>

        <section className='rounded-2xl border border-border/50 bg-card p-6'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <h2 className='text-xl font-semibold'>{t('invite.manage')}</h2>
            <Button className='rounded-full' onClick={() => generateInviteMutation.mutate()} disabled={generateInviteMutation.isPending}>
              <IconPlus className='size-4' />
              {generateInviteMutation.isPending ? t('invite.generating') : t('invite.generate')}
            </Button>
          </div>
          <div className='mt-5 space-y-3'>
            {inviteRows.length ? inviteRows.map((row) => (
              <div key={row.code} className='grid overflow-hidden rounded-lg border border-border/70 bg-transparent md:grid-cols-[200px_minmax(0,1fr)_56px] dark:bg-black/15'>
                <div className='border-b border-border/70 px-5 py-4 text-sm font-semibold md:border-b-0 md:border-r'>{t('invite.code')}{row.code}</div>
                <div className='flex min-w-0 items-center gap-3 px-4 py-4 text-sm'>
                  <IconLink className='size-5 shrink-0' />
                  <span className='truncate'>{row.link}</span>
                </div>
                <button type='button' onClick={() => copyInviteLink(row.link)} className='flex items-center justify-center border-t border-border/70 p-4 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary md:border-l md:border-t-0'>
                  <IconCopy className='size-4' />
                </button>
              </div>
            )) : <div className='rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground'>{t('invite.empty')}</div>}
          </div>
          <div className='mt-4 text-sm text-muted-foreground'>{t('invite.share')}</div>
        </section>

        <section className='rounded-2xl border border-border/50 bg-card p-6'>
          <h2 className='text-xl font-semibold'>{t('invite.records')}</h2>
          <div className='mt-5 overflow-hidden rounded-lg border border-border/70'>
            <div className='grid grid-cols-[1fr_140px_140px] bg-white/3 px-4 py-4 text-sm font-semibold'><span>{t('invite.createdAt')}</span><span>{t('invite.orderAmount')}</span><span>{t('invite.commission')}</span></div>
            {records.length ? paginatedRecords.map((record) => (
              <div key={String(record.id)} className='grid grid-cols-[1fr_140px_140px] border-t border-border/70 px-4 py-4 text-sm text-muted-foreground'>
                <span>{formatDateTime(record.created_at)}</span><span>--</span><span>{formatCurrency(record.amount)}</span>
              </div>
            )) : <div className='border-t border-border/70 px-4 py-12 text-center text-sm text-muted-foreground'>{t('invite.noRecords')}</div>}
          </div>
          <PaginationControls
            page={currentRecordsPage}
            totalPages={totalRecordsPages}
            totalItems={records.length}
            pageSize={commissionRecordsPerPage}
            itemLabel='条记录'
            className='mt-4'
            onPageChange={setRecordsPage}
          />
        </section>
      </div>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('invite.withdrawTitle')}</DialogTitle><DialogDescription>{t('invite.withdrawDesc')}</DialogDescription></DialogHeader>
          <div className='space-y-4'>
            <Select value={withdrawChannel} onValueChange={(value) => setWithdrawChannel(value as WithdrawalChannel)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{withdrawalChannels.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
            </Select>
            <Input value={withdrawAccount} onChange={(event) => setWithdrawAccount(event.target.value)} placeholder={t('invite.account')} />
            <Button className='w-full' onClick={handleWithdraw} disabled={withdrawMutation.isPending}>{t('invite.submitWithdraw')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('invite.transferTitle')}</DialogTitle><DialogDescription>{t('invite.transferDesc')}</DialogDescription></DialogHeader>
          <div className='space-y-4'>
            <Input type='number' value={transferAmount} onChange={(event) => setTransferAmount(event.target.value)} placeholder={t('invite.amount')} />
            <Button className='w-full' onClick={handleTransfer} disabled={transferMutation.isPending}>{t('invite.confirmTransfer')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
