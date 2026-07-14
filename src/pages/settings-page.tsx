import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import QRCode from 'qrcode'
import { IconCopy, IconLinkOff, IconQrcodeOff, IconRefresh, IconUserCircle } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { QuickImportButton } from '@/components/rocket/quick-import-button'
import { TrafficUsageChart } from '@/components/rocket/traffic-usage-chart'
import { useAuth } from '@/features/auth/auth-store'
import { copyText } from '@/lib/clipboard'
import { openClientImport, quickImportClients } from '@/lib/client-import'
import { formatBytes, formatCurrency, formatDateTime } from '@/lib/format'
import { transferCommissionToBalance } from '@/lib/api/services/account'
import { withdrawCommission } from '@/lib/api/services/invite'
import { changePassword, resetSubscribeSecurity, updateReminderSettings } from '@/lib/api/services/settings'
import { getUserInfo } from '@/lib/api/services/user'
import { isReminderEnabled, toReminderFlag } from '@/lib/api/reminders'
import type { UserInfo } from '@/lib/api/types'
import { useTranslation } from '@/lib/locale'

type PasswordForm = {
  old_password: string
  new_password: string
  new_password_2: string
}

type WithdrawalChannel = 'alipay' | 'usdt' | 'paypal'

const depositAmounts = [30, 50, 100, 200, 300, 500]

const withdrawalChannels: Array<{ value: WithdrawalChannel; label: string }> = [
  { value: 'alipay', label: '支付宝' },
  { value: 'usdt', label: 'USDT' },
  { value: 'paypal', label: 'PayPal' },
]

const defaultAvatar =
  'https://github.com/dc8683/picx-images-hosting/raw/master/rocket/Avatar-Image.pfiiawar3.webp'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const { user, subscribe, refresh, patchUser } = useAuth()
  const userQuery = useQuery({ queryKey: ['settings-user'], queryFn: getUserInfo })
  const currentUser = userQuery.data ?? user
  const subscribeUrl = subscribe?.subscribe_url ?? ''
  const totalTraffic = subscribe?.transfer_enable ?? currentUser?.transfer_enable ?? 0
  const usedTraffic = subscribe?.d ?? currentUser?.d ?? 0
  const remainingTraffic = Math.max(totalTraffic - usedTraffic, 0)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [depositOpen, setDepositOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [depositAmount, setDepositAmount] = useState(30)
  const [transferAmount, setTransferAmount] = useState('')
  const [withdrawChannel, setWithdrawChannel] = useState<WithdrawalChannel>('alipay')
  const [withdrawAccount, setWithdrawAccount] = useState('')
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({ old_password: '', new_password: '', new_password_2: '' })
  const [reminderDraft, setReminderDraft] = useState<{ remindExpire: boolean; remindTraffic: boolean } | null>(null)
  const { t } = useTranslation()

  const serverRemindExpire = currentUser ? isReminderEnabled(currentUser.remind_expire) : true
  const serverRemindTraffic = currentUser ? isReminderEnabled(currentUser.remind_traffic) : true
  const remindExpire = reminderDraft?.remindExpire ?? serverRemindExpire
  const remindTraffic = reminderDraft?.remindTraffic ?? serverRemindTraffic

  useEffect(() => {
    if (!subscribeUrl) return
    let mounted = true
    QRCode.toDataURL(subscribeUrl, { margin: 1, width: 240, color: { dark: '#0a0c0b', light: '#ffffff' } })
      .then((url) => mounted && setQrDataUrl(url))
      .catch(() => mounted && setQrDataUrl(''))
    return () => {
      mounted = false
    }
  }, [subscribeUrl])

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success(t('toast.passwordChanged'))
      setPasswordForm({ old_password: '', new_password: '', new_password_2: '' })
    },
    onError: () => toast.error(t('toast.passwordFailed')),
  })

  const reminderMutation = useMutation({
    mutationFn: updateReminderSettings,
    onSuccess: (_data, variables) => {
      setReminderDraft({ remindExpire: isReminderEnabled(variables.remind_expire), remindTraffic: isReminderEnabled(variables.remind_traffic) })
      patchUser({ remind_expire: variables.remind_expire, remind_traffic: variables.remind_traffic })
      queryClient.setQueryData<UserInfo | undefined>(['settings-user'], (current) => current ? { ...current, ...variables } : current)
      toast.success(t('toast.reminderSaved'))
    },
    onError: () => {
      setReminderDraft(null)
      toast.error(t('toast.reminderFailed'))
    },
  })

  const resetSubscribeMutation = useMutation({
    mutationFn: resetSubscribeSecurity,
    onSuccess: async () => {
      toast.success(t('toast.subscriptionReset'))
      setResetDialogOpen(false)
      await refresh()
    },
    onError: () => toast.error(t('toast.subscriptionResetFailed')),
  })

  const transferMutation = useMutation({
    mutationFn: transferCommissionToBalance,
    onSuccess: (_data, amount) => {
      const nextCommissionBalance = Math.max(0, (currentUser?.commission_balance ?? 0) - (amount ?? 0))
      const nextBalance = (currentUser?.balance ?? 0) + (amount ?? 0)
      patchUser({ commission_balance: nextCommissionBalance, balance: nextBalance })
      queryClient.setQueryData<UserInfo | undefined>(['settings-user'], (current) => current ? { ...current, commission_balance: nextCommissionBalance, balance: nextBalance } : current)
      setTransferOpen(false)
      setTransferAmount('')
      toast.success('佣金已划转到账户余额')
    },
    onError: () => toast.error('佣金划转失败'),
  })

  const withdrawMutation = useMutation({
    mutationFn: withdrawCommission,
    onSuccess: () => {
      patchUser({ commission_balance: 0 })
      queryClient.setQueryData<UserInfo | undefined>(['settings-user'], (current) => current ? { ...current, commission_balance: 0 } : current)
      setWithdrawOpen(false)
      setWithdrawAccount('')
      toast.success('提现申请已提交')
    },
    onError: () => toast.error('提现申请提交失败'),
  })

  async function copySubscribe() {
    if (!subscribeUrl) return toast.error(t('dashboard.urlUnavailable'))
    try {
      await copyText(subscribeUrl)
      toast.success(t('dashboard.urlCopied'))
    } catch {
      toast.error(t('dashboard.copyFailed'))
    }
  }

  function handleQuickImport(client: (typeof quickImportClients)[number]) {
    if (!subscribeUrl) {
      toast.error(t('dashboard.urlUnavailable'))
      return
    }
    openClientImport(subscribeUrl, client)
    toast.success(t('dashboard.importLaunched', { name: client.name }))
  }

  function submitPassword() {
    if (passwordForm.old_password.length < 8 || passwordForm.new_password.length < 8) return toast.error(t('toast.passwordShort'))
    if (passwordForm.new_password !== passwordForm.new_password_2) return toast.error(t('toast.passwordMismatch'))
    passwordMutation.mutate(passwordForm)
  }

  function handleDeposit() {
    const amount = Math.round(depositAmount * 100)
    const nextBalance = (currentUser?.balance ?? 0) + amount
    patchUser({ balance: nextBalance })
    queryClient.setQueryData<UserInfo | undefined>(['settings-user'], (current) => current ? { ...current, balance: nextBalance } : current)
    setDepositOpen(false)
    toast.success('充值已提交')
  }

  function handleTransfer() {
    const amount = Math.round(Number(transferAmount) * 100)
    if (!amount || amount <= 0) return toast.error('请输入正确的划转金额')
    if (amount > (currentUser?.commission_balance ?? 0)) return toast.error('划转金额不能超过佣金余额')
    transferMutation.mutate(amount)
  }

  function handleWithdraw() {
    if (!withdrawAccount.trim()) return toast.error('请输入提现账号')
    if ((currentUser?.commission_balance ?? 0) <= 0) return toast.error('当前没有可提现佣金')
    withdrawMutation.mutate({ withdraw_method: withdrawChannel, withdraw_account: withdrawAccount.trim() })
  }

  function updateReminder(type: 'expire' | 'traffic') {
    const nextRemindExpire = type === 'expire' ? !remindExpire : remindExpire
    const nextRemindTraffic = type === 'traffic' ? !remindTraffic : remindTraffic
    setReminderDraft({ remindExpire: nextRemindExpire, remindTraffic: nextRemindTraffic })
    reminderMutation.mutate({
      remind_expire: toReminderFlag(nextRemindExpire),
      remind_traffic: toReminderFlag(nextRemindTraffic),
    })
  }

  return (
    <>
      <div className='grid gap-5 px-0 pb-4 pt-0 lg:px-6 xl:grid-cols-[430px_minmax(0,1fr)]'>
        <div className='space-y-5'>
          <section className='rocket-dark-surface flex h-[210px] flex-col rounded-2xl border border-primary/25 bg-[linear-gradient(135deg,#e0eeea_0%,#eef4f2_62%,#f8faf9_100%)] p-5 dark:bg-[linear-gradient(135deg,#3d403e_0%,#313332_62%,#282a29_100%)]'>
            <div className='flex items-start justify-between gap-4'>
              <div>
                <h1 className='text-xl font-semibold'>{t('settings.wallet')}</h1>
                <div className='mt-3 font-display text-4xl font-semibold'>{formatCurrency(currentUser?.balance ?? 0)}</div>
                <div className='mt-1 text-xs text-muted-foreground'>{t('settings.walletDesc')}</div>
              </div>
              <div className='grid grid-cols-2 gap-2 text-center text-xs'>
                <div><div>{t('settings.balance')}</div><strong className='mt-1.5 block text-lg'>{formatCurrency(currentUser?.balance ?? 0)}</strong></div>
                <div><div>{t('settings.commission')}</div><strong className='mt-1.5 block text-lg'>{formatCurrency(currentUser?.commission_balance ?? 0)}</strong></div>
              </div>
            </div>
            <div className='mt-auto flex flex-wrap gap-2'>
              <Button onClick={() => setDepositOpen(true)}>{t('settings.deposit')}</Button>
              <Button variant='outline' onClick={() => setTransferOpen(true)}>{t('settings.transfer')}</Button>
              <Button variant='outline' onClick={() => setWithdrawOpen(true)}>{t('settings.withdraw')}</Button>
            </div>
          </section>

          <section className='rounded-2xl border border-border/60 bg-card p-5'>
            <h2 className='text-xl font-semibold'>{t('settings.resetPassword')}</h2>
            <div className='mt-4 flex flex-col items-center'>
              <img src={currentUser?.avatar_url ?? defaultAvatar} alt='' className='size-20 rounded-full object-cover' />
              <div className='mt-2 text-lg font-semibold'>{currentUser?.email?.split('@')[0] ?? t('common.user')}</div>
              <div className='text-xs text-muted-foreground'>{currentUser?.email}</div>
            </div>
            <div className='mt-6 space-y-4'>
              <Input type='password' value={passwordForm.old_password} onChange={(event) => setPasswordForm((current) => ({ ...current, old_password: event.target.value }))} placeholder={t('settings.oldPassword')} />
              <Input type='password' value={passwordForm.new_password} onChange={(event) => setPasswordForm((current) => ({ ...current, new_password: event.target.value }))} placeholder={t('settings.newPassword')} />
              <Input type='password' value={passwordForm.new_password_2} onChange={(event) => setPasswordForm((current) => ({ ...current, new_password_2: event.target.value }))} placeholder={t('settings.confirmPassword')} />
              <Button className='h-10 w-full' onClick={submitPassword} disabled={passwordMutation.isPending}>{passwordMutation.isPending ? t('settings.resetting') : t('settings.resetPassword')}</Button>
            </div>
          </section>
        </div>

        <div className='space-y-5'>
          <section className='rounded-2xl border border-border/70 bg-[linear-gradient(135deg,#e0eeea_0%,#eef4f2_52%,#f8faf9_100%)] p-5 dark:bg-[linear-gradient(135deg,#30423f_0%,#303232_52%,#292a2a_100%)]'>
            <div className='grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center'>
              <div>
                <h2 className='text-xl font-semibold'>{t('settings.mySubscription')}</h2>
                <div className='mt-3 font-display text-3xl font-semibold'>{subscribe?.plan ?? currentUser?.plan ?? t('dashboard.noSubscription')}</div>
                <div className='mt-5 space-y-1.5 text-sm text-muted-foreground'>
                  <div>{t('settings.trafficBalance')}{formatBytes(remainingTraffic)}</div>
                  <div>{t('dashboard.trafficReset')}{subscribe?.plan ? t('dashboard.resetByPlan') : t('dashboard.noReset')}</div>
                  <div>{t('dashboard.expires')}{subscribe?.expired_at ? formatDateTime(subscribe.expired_at) : t('dashboard.permanent')}</div>
                </div>
              </div>
              {totalTraffic > 0 ? (
                <TrafficUsageChart total={totalTraffic} used={usedTraffic} tone='light' />
              ) : null}
            </div>
          </section>

          <section className='rounded-2xl border border-border/60 bg-card p-5 md:p-6'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <h2 className='text-xl font-semibold'>{t('settings.subscriptionCenter')}</h2>
              <Button variant='destructive' className='rounded-full' onClick={() => setResetDialogOpen(true)}>{t('settings.resetSubscription')}</Button>
            </div>
            <div className='mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_190px]'>
              <div className='min-w-0'>
                <div className='text-sm text-muted-foreground'>{t('dashboard.subscriptionUrl')}</div>
                <button
                  type='button'
                  onClick={copySubscribe}
                  disabled={!subscribeUrl}
                  className='mt-3 flex w-full items-center gap-3 rounded-lg border border-border bg-muted/15 px-3 py-3 text-left text-sm transition-all duration-200 ease-out enabled:hover:border-primary/45 enabled:hover:bg-primary/5 disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground'
                >
                  <code className='min-w-0 flex-1 truncate'>{subscribeUrl || t('dashboard.urlUnavailable')}</code>
                  {subscribeUrl ? <IconCopy className='size-4 shrink-0 text-primary' /> : <IconLinkOff className='size-4 shrink-0' />}
                </button>
                <div className='mt-7 text-sm text-muted-foreground'>{t('dashboard.quickImport')}</div>
                {subscribeUrl ? (
                  <div className='mt-3 flex flex-wrap gap-0'>
                    {quickImportClients.map((client) => (
                      <QuickImportButton
                        key={client.name}
                        client={client}
                        title={t('dashboard.importTo', { name: client.name })}
                        onClick={() => handleQuickImport(client)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className='mt-3 rounded-lg border border-dashed border-border bg-muted/15 px-3 py-3 text-sm text-muted-foreground'>
                    {t('dashboard.importUnavailable')}
                  </div>
                )}
              </div>
              <div className='flex flex-col items-center justify-center text-center'>
                {subscribeUrl && qrDataUrl ? (
                  <img src={qrDataUrl} alt={t('dashboard.qrAlt')} className='size-36 rounded-lg bg-white p-2' />
                ) : (
                  <div className='flex size-36 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20'>
                    <IconQrcodeOff className='size-10 text-muted-foreground' />
                  </div>
                )}
                <div className='mt-3 text-xs leading-5 text-muted-foreground'>
                  {subscribeUrl && qrDataUrl ? <>{t('dashboard.qrHelp')}<br />Shadowrocket / Clash</> : t('dashboard.qrUnavailable')}
                </div>
              </div>
            </div>
          </section>

          <section className='rounded-2xl border border-border/60 bg-card p-5'>
            <div className='flex items-center gap-2'><IconUserCircle className='size-4 text-primary' /><h2 className='text-lg font-semibold'>{t('settings.emailReminder')}</h2></div>
            <div className='mt-4 grid gap-3 sm:grid-cols-2'>
              <button
                type='button'
                onClick={() => updateReminder('expire')}
                disabled={reminderMutation.isPending}
                className='flex items-center justify-between gap-4 rounded-xl border border-border bg-transparent p-3 text-left transition-all duration-200 ease-out hover:border-primary/45 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-black/15'
              >
                <div>
                  <div className='text-sm font-semibold'>{t('settings.expireReminder')}</div>
                  <div className='mt-0.5 text-xs text-muted-foreground'>{remindExpire ? t('settings.enabled') : t('settings.disabled')}</div>
                </div>
                <span className={remindExpire ? 'rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground' : 'rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground'}>
                  {remindExpire ? t('settings.disable') : t('settings.enable')}
                </span>
              </button>
              <button
                type='button'
                onClick={() => updateReminder('traffic')}
                disabled={reminderMutation.isPending}
                className='flex items-center justify-between gap-4 rounded-xl border border-border bg-transparent p-3 text-left transition-all duration-200 ease-out hover:border-primary/45 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-black/15'
              >
                <div>
                  <div className='text-sm font-semibold'>{t('settings.trafficReminder')}</div>
                  <div className='mt-0.5 text-xs text-muted-foreground'>{remindTraffic ? t('settings.enabled') : t('settings.disabled')}</div>
                </div>
                <span className={remindTraffic ? 'rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground' : 'rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground'}>
                  {remindTraffic ? t('settings.disable') : t('settings.enable')}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>余额充值</DialogTitle>
            <DialogDescription>选择充值金额，提交后余额会更新显示。</DialogDescription>
          </DialogHeader>
          <div className='space-y-5'>
            <div className='grid rounded-2xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4'>
              <div>
                <div className='font-display text-3xl font-semibold'>{formatCurrency(currentUser?.balance ?? 0)}</div>
                <div className='mt-1 text-sm text-muted-foreground'>当前余额</div>
              </div>
              <div className='my-4 h-px bg-border sm:my-0 sm:h-12 sm:w-px' />
              <div className='sm:text-right'>
                <div className='font-display text-3xl font-semibold'>{formatCurrency((currentUser?.balance ?? 0) + Math.round(depositAmount * 100))}</div>
                <div className='mt-1 text-sm text-muted-foreground'>充值后余额</div>
              </div>
            </div>
            <Input
              type='number'
              min='1'
              value={depositAmount}
              onChange={(event) => setDepositAmount(Number(event.target.value) || 0)}
              placeholder='充值金额'
            />
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
              {depositAmounts.map((amount) => (
                <button
                  key={amount}
                  type='button'
                  onClick={() => setDepositAmount(amount)}
                  className={depositAmount === amount
                    ? 'rounded-xl bg-primary px-4 py-4 font-display text-2xl font-semibold text-primary-foreground'
                    : 'rounded-xl border border-border bg-muted/20 px-4 py-4 font-display text-2xl font-semibold transition hover:border-primary/40 hover:bg-primary/5'}
                >
                  ¥{amount.toFixed(2)}
                </button>
              ))}
            </div>
            <Button className='h-12 w-full text-base' onClick={handleDeposit} disabled={depositAmount <= 0}>立即充值</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>佣金划转</DialogTitle>
            <DialogDescription>将佣金余额划转到账户余额。</DialogDescription>
          </DialogHeader>
          <div className='space-y-5'>
            <div className='grid rounded-2xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4'>
              <div>
                <div className='font-display text-3xl font-semibold'>{formatCurrency(currentUser?.commission_balance ?? 0)}</div>
                <div className='mt-1 text-sm text-muted-foreground'>佣金余额</div>
              </div>
              <div className='my-4 h-px bg-border sm:my-0 sm:h-12 sm:w-px' />
              <div className='sm:text-right'>
                <div className='font-display text-3xl font-semibold'>{formatCurrency(currentUser?.balance ?? 0)}</div>
                <div className='mt-1 text-sm text-muted-foreground'>账户余额</div>
              </div>
            </div>
            <Input
              type='number'
              min='0'
              value={transferAmount}
              onChange={(event) => setTransferAmount(event.target.value)}
              placeholder='划转金额'
            />
            <Button className='h-12 w-full text-base' onClick={handleTransfer} disabled={transferMutation.isPending}>
              {transferMutation.isPending ? '划转中...' : '立即划转'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>佣金提现</DialogTitle>
            <DialogDescription>提现会清空当前可提现佣金，通常 1-3 个工作日到账。</DialogDescription>
          </DialogHeader>
          <div className='space-y-5'>
            <div className='rounded-2xl border border-border/70 bg-muted/20 p-5 text-center'>
              <div className='font-display text-4xl font-semibold'>{formatCurrency(currentUser?.commission_balance ?? 0)}</div>
              <div className='mt-2 text-sm text-muted-foreground'>当前可提现佣金</div>
            </div>
            <div className='space-y-2'>
              <div className='text-sm font-medium'>提现方式</div>
              <Select value={withdrawChannel} onValueChange={(value) => setWithdrawChannel(value as WithdrawalChannel)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{withdrawalChannels.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <div className='text-sm font-medium'>提现账号</div>
              <Input value={withdrawAccount} onChange={(event) => setWithdrawAccount(event.target.value)} placeholder='请输入提现账号' />
            </div>
            <Button className='h-12 w-full text-base' onClick={handleWithdraw} disabled={withdrawMutation.isPending}>
              {withdrawMutation.isPending ? '提交中...' : '立即提现'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('settings.resetTitle')}</DialogTitle><DialogDescription>{t('settings.resetDesc')}</DialogDescription></DialogHeader>
          <div className='flex gap-3'>
            <Button variant='destructive' onClick={() => resetSubscribeMutation.mutate()} disabled={resetSubscribeMutation.isPending}><IconRefresh className='size-4' />{t('settings.confirmReset')}</Button>
            <Button variant='outline' onClick={() => setResetDialogOpen(false)}>{t('tickets.cancel')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
