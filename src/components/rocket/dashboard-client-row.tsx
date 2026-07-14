import { useState } from 'react'
import {
  IconArrowUpRight,
  IconBrandAndroid,
  IconBrandApple,
  IconBrandWindows,
  IconChevronDown,
  IconChevronUp,
  IconDeviceLaptop,
  IconDeviceMobile,
  IconDownload,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/locale'
import { appConfig } from '@/lib/config'

const clients = [
  {
    key: 'android',
    title: 'Android',
    subtitle: '.apk',
    descKey: 'client.android',
    bg: 'bg-[linear-gradient(145deg,#e7f8ed_0%,#bce8ce_100%)]',
    bar: 'bg-[#303632] text-[#42a773]',
    icon: IconBrandAndroid,
    iconClass: 'text-[#67b88c]',
    href: appConfig.downloads.app.android,
  },
  {
    key: 'harmony',
    title: 'HarmonyOS',
    subtitle: '.hap',
    descKey: 'client.harmony',
    bg: 'bg-[linear-gradient(145deg,#fff2d2_0%,#f2d48a_100%)]',
    bar: 'bg-[#403a2d] text-[#d5a735]',
    icon: IconDeviceMobile,
    iconClass: 'text-[#b8891f]',
    href: appConfig.downloads.app.harmony,
  },
  {
    key: 'windows',
    title: 'Windows',
    subtitle: '.exe',
    descKey: 'client.desktop',
    bg: 'bg-[linear-gradient(145deg,#d9ebff_0%,#aecff2_100%)]',
    bar: 'bg-[#30353a] text-[#348ee9]',
    icon: IconBrandWindows,
    iconClass: 'text-[#0078d4]',
    href: appConfig.downloads.app.windows,
  },
  {
    key: 'ios',
    title: 'iOS',
    subtitle: 'App Store',
    descKey: 'client.appStore',
    bg: 'bg-[linear-gradient(145deg,#dddfff_0%,#b8b5ff_100%)]',
    bar: 'bg-[#31323e] text-[#7775ed]',
    icon: IconBrandApple,
    iconClass: 'text-[#6b69d8]',
    href: appConfig.downloads.app.ios,
  },
  {
    key: 'mac-arm',
    title: 'MacOS(M)',
    subtitle: '.dmg',
    descKey: 'client.appleSilicon',
    bg: 'bg-[linear-gradient(145deg,#f0e8ff_0%,#d7c0ff_100%)]',
    bar: 'bg-[#35303d] text-[#b28aff]',
    icon: IconDeviceLaptop,
    iconClass: 'text-[#9467db]',
    href: appConfig.downloads.app.macAppleSilicon,
  },
  {
    key: 'mac-intel',
    title: 'MacOS(Intel)',
    subtitle: '.dmg',
    descKey: 'client.intel',
    bg: 'bg-[linear-gradient(145deg,#e5ebf4_0%,#bcc8db_100%)]',
    bar: 'bg-[#30353d] text-[#91a5c6]',
    icon: IconDeviceLaptop,
    iconClass: 'text-[#7184a4]',
    href: appConfig.downloads.app.macIntel,
  },
] as const

export function DashboardClientRow() {
  const [showMore, setShowMore] = useState(false)
  const { t } = useTranslation()
  const visibleClients = showMore ? clients : clients.slice(0, 3)

  return (
    <div>
      <div className='grid gap-3 sm:grid-cols-3'>
      {visibleClients.map((client) => (
        <a
          key={client.key}
          href={client.href}
          target='_blank'
          rel='noreferrer'
          aria-disabled={client.href === '#'}
          onClick={(event) => {
            if (client.href === '#') event.preventDefault()
          }}
          className={cn(
            'group relative flex flex-col overflow-hidden rounded-xl border border-white/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(15,23,42,0.22)]',
            client.href === '#' && 'cursor-not-allowed',
            client.bg,
          )}
        >
          <span className='pointer-events-none absolute inset-0 z-[1] bg-black/0 transition-colors duration-300 group-hover:bg-black/35' />
          <div className='relative flex flex-1 flex-col items-center px-4 pb-0 pt-5 text-center'>
            <client.icon className={cn('size-12', client.iconClass)} stroke={1.25} />
            <p className={cn('mt-3 text-base font-semibold', client.iconClass)}>
              {client.title} <span className='font-normal'>| {client.subtitle}</span>
            </p>
            <p className={cn('mt-1 text-xs opacity-80', client.iconClass)}>{t(client.descKey)}</p>
            <IconDownload
              className={cn(
                'pointer-events-none absolute left-1/2 top-1/2 z-[2] size-8 -translate-x-1/2 translate-y-2 text-white opacity-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] transition-all duration-300 group-hover:-translate-y-1/2 group-hover:opacity-100',
              )}
              stroke={2}
            />
          </div>

          <div className={cn('mt-4 flex items-center justify-between px-4 py-2.5 text-xs font-medium', client.bar)}>
            <span>{t('dashboard.downloadApp')}</span>
            <IconArrowUpRight className='size-4 rounded-full' />
          </div>
        </a>
      ))}
      </div>
      <button
        type='button'
        onClick={() => setShowMore((current) => !current)}
        className='mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-border/60 bg-card/70 py-3 text-sm font-medium text-muted-foreground hover:border-primary/40 hover:text-primary'
      >
        {showMore ? <IconChevronUp className='size-4' /> : <IconChevronDown className='size-4' />}
        {showMore ? t('dashboard.lessDevices') : t('dashboard.moreDevices')}
      </button>
    </div>
  )
}
