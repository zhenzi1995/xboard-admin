import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { IconBell, IconBrandTelegram, IconChevronRight, IconMessageCircle } from '@tabler/icons-react'
import { getNotices } from '@/lib/api/services/knowledge'
import { appConfig } from '@/lib/config'
import { formatDateTime } from '@/lib/format'
import { useTranslation } from '@/lib/locale'

export function DashboardNoticePanel() {
  const noticesQuery = useQuery({ queryKey: ['dashboard-notices'], queryFn: getNotices })
  const latestNotices = useMemo(
    () => [...(noticesQuery.data ?? [])].sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0)).slice(0, 2),
    [noticesQuery.data],
  )
  const { t } = useTranslation()

  return (
    <div className='flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card dark:border-white/5 dark:bg-[#1d1d1d]'>
      <div className='flex items-center justify-between border-b border-border/50 px-4 py-4'>
        <span className='text-base font-semibold text-foreground dark:text-white/90'>{t('dashboard.latestNotice')}</span>
        <IconBell className='size-5 text-[#ffb84d]' />
      </div>

      <div className='flex flex-1 flex-col gap-3 p-4'>
        {latestNotices.length ? latestNotices.map((notice) => (
          <div
            key={notice.id}
            className='rounded-xl border border-[#ffb84d]/20 bg-[linear-gradient(135deg,rgba(255,184,77,0.12),rgba(255,122,26,0.04))] p-4'
          >
            <div className='flex items-center justify-between gap-3'>
              <span className='rounded-full bg-[#ff8a1f]/15 px-2 py-1 text-[10px] font-bold tracking-wider text-[#e97911] dark:text-[#ffc166]'>
                OFFICIAL
              </span>
              <span className='text-xs text-muted-foreground'>
                {notice.created_at ? formatDateTime(notice.created_at) : t('dashboard.waitingUpdate')}
              </span>
            </div>
            <h3 className='mt-3 text-base font-semibold leading-6 text-foreground'>{notice.title}</h3>
            <p className='mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground'>{notice.content}</p>
          </div>
        )) : (
          <div className='rounded-xl border border-[#ffb84d]/20 bg-[linear-gradient(135deg,rgba(255,184,77,0.12),rgba(255,122,26,0.04))] p-4'>
            <h3 className='text-base font-semibold leading-6 text-foreground'>{t('dashboard.noNotice')}</h3>
            <p className='mt-2 text-sm leading-6 text-muted-foreground'>{t('dashboard.noNoticeDesc')}</p>
          </div>
        )}

        <div className='mt-5'>
          <div className='text-xs font-semibold tracking-[0.16em] text-muted-foreground'>COMMUNITY</div>
          <div className='mt-2 space-y-2'>
            <a href={appConfig.support.telegramGroupUrl} target='_blank' rel='noreferrer' className='flex items-center gap-3 rounded-xl border border-border/60 bg-muted/15 px-3 py-3 hover:border-primary/40 hover:bg-primary/5'>
              <IconBrandTelegram className='size-5 text-sky-500' />
              <div className='min-w-0 flex-1'>
                <div className='text-sm font-medium'>{t('dashboard.community')}</div>
                <div className='truncate text-xs text-muted-foreground'>{appConfig.support.telegramGroupLabel}</div>
              </div>
              <IconChevronRight className='size-4 text-muted-foreground' />
            </a>
            <a href={appConfig.support.telegramContactUrl} target='_blank' rel='noreferrer' className='flex items-center gap-3 rounded-xl border border-border/60 bg-muted/15 px-3 py-3 hover:border-primary/40 hover:bg-primary/5'>
              <IconMessageCircle className='size-5 text-primary' />
              <div className='min-w-0 flex-1'>
                <div className='text-sm font-medium'>{t('dashboard.support')}</div>
                <div className='truncate text-xs text-muted-foreground'>{appConfig.support.telegramContactLabel}</div>
              </div>
              <IconChevronRight className='size-4 text-muted-foreground' />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
