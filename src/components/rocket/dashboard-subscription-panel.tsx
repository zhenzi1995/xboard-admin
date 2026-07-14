import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { IconCopy, IconLinkOff, IconQrcodeOff } from '@tabler/icons-react'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/auth-store'
import { QuickImportButton } from '@/components/rocket/quick-import-button'
import { openClientImport, quickImportClients } from '@/lib/client-import'
import { copyText } from '@/lib/clipboard'
import { useTranslation } from '@/lib/locale'

export function DashboardSubscriptionPanel() {
  const { subscribe } = useAuth()
  const subscribeUrl = subscribe?.subscribe_url ?? ''
  const hasSubscribeUrl = Boolean(subscribeUrl)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const { t } = useTranslation()

  useEffect(() => {
    if (!subscribeUrl) return

    let mounted = true
    QRCode.toDataURL(subscribeUrl, {
      margin: 1,
      width: 240,
      color: { dark: '#0a0c0b', light: '#ffffff' },
    })
      .then((url) => mounted && setQrDataUrl(url))
      .catch(() => mounted && setQrDataUrl(''))

    return () => {
      mounted = false
    }
  }, [subscribeUrl])

  async function copySubscribeUrl() {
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

  return (
    <div className='grid gap-5 rounded-2xl border border-border/50 bg-card p-5 md:grid-cols-[minmax(0,1fr)_190px] md:p-6'>
      <div className='min-w-0'>
        <div className='text-sm text-muted-foreground'>{t('dashboard.subscriptionUrl')}</div>
        <button
          type='button'
          onClick={copySubscribeUrl}
          disabled={!hasSubscribeUrl}
          className='mt-3 flex w-full items-center gap-3 rounded-lg border border-border bg-muted/15 px-3 py-3 text-left text-sm transition-all duration-200 ease-out enabled:hover:border-primary/45 enabled:hover:bg-primary/5 disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground'
        >
          <code className='min-w-0 flex-1 truncate'>{subscribeUrl || t('dashboard.urlUnavailable')}</code>
          {hasSubscribeUrl ? <IconCopy className='size-4 shrink-0 text-primary' /> : <IconLinkOff className='size-4 shrink-0' />}
        </button>

        <div className='mt-7 text-sm text-muted-foreground'>{t('dashboard.quickImport')}</div>
        {hasSubscribeUrl ? (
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
        {hasSubscribeUrl && qrDataUrl ? (
          <img src={qrDataUrl} alt={t('dashboard.qrAlt')} className='size-36 rounded-lg bg-white p-2' />
        ) : (
          <div className='flex size-36 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20'>
            <IconQrcodeOff className='size-10 text-muted-foreground' />
          </div>
        )}
        <div className='mt-3 text-xs leading-5 text-muted-foreground'>
          {hasSubscribeUrl && qrDataUrl ? <>{t('dashboard.qrHelp')}<br />Shadowrocket / Clash</> : t('dashboard.qrUnavailable')}
        </div>
      </div>
    </div>
  )
}
