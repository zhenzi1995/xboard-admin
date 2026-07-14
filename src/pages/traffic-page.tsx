import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  IconChartBar,
  IconChevronDown,
  IconChevronUp,
  IconRefresh,
  IconShoppingCart,
} from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { useAuth } from '@/features/auth/auth-store'
import { getTrafficLogs } from '@/lib/api/services/traffic'
import type { TrafficLog } from '@/lib/api/types'
import { formatBytes, formatDateTime } from '@/lib/format'
import { useTranslation } from '@/lib/locale'

type TrafficDay = {
  key: string
  timestamp: number
  upload: number
  download: number
  total: number
  rateLogs: Array<{
    rate: number
    upload: number
    download: number
    total: number
  }>
}

const trafficRecordsPerPage = 8

function getDayKey(timestamp: number) {
  return new Date(timestamp * 1000).toISOString().slice(0, 10)
}

function groupTrafficLogs(logs: TrafficLog[]) {
  const days = new Map<string, TrafficDay>()

  logs.forEach((log) => {
    const key = getDayKey(log.record_at)
    const current = days.get(key) ?? {
      key,
      timestamp: log.record_at,
      upload: 0,
      download: 0,
      total: 0,
      rateLogs: [],
    }
    current.upload += log.upload
    current.download += log.download
    current.total += log.total
    current.rateLogs.push({
      rate: log.server_rate,
      upload: log.upload,
      download: log.download,
      total: log.total,
    })
    days.set(key, current)
  })

  return [...days.values()].sort((a, b) => b.timestamp - a.timestamp)
}

export function TrafficPage() {
  const { user, subscribe } = useAuth()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const trafficQuery = useQuery({ queryKey: ['traffic-logs'], queryFn: getTrafficLogs })
  const trafficDays = useMemo(() => groupTrafficLogs(trafficQuery.data ?? []), [trafficQuery.data])
  const totalPages = Math.max(1, Math.ceil(trafficDays.length / trafficRecordsPerPage))
  const currentTrafficPage = Math.min(currentPage, totalPages)
  const paginatedTrafficDays = trafficDays.slice((currentTrafficPage - 1) * trafficRecordsPerPage, currentTrafficPage * trafficRecordsPerPage)
  const { t } = useTranslation()

  const total = subscribe?.transfer_enable ?? user?.transfer_enable ?? 0
  const used = subscribe?.d ?? user?.d ?? 0
  const remaining = Math.max(total - used, 0)
  const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0

  return (
    <div className='flex flex-col gap-6 pb-6'>
      <section className='relative min-h-[160px] overflow-hidden rounded-xl border border-primary/15 bg-card'>
        <div className='absolute -left-20 -top-20 size-64 rounded-full bg-primary/35 blur-3xl' />
        <div className='absolute right-12 top-3 size-36 rounded-full bg-sky-400/20 blur-3xl' />
        <div className='relative grid min-h-[160px] gap-4 border border-white/40 bg-white/45 p-[19px] backdrop-blur-3xl dark:border-white/5 dark:bg-black/20 lg:grid-cols-[minmax(0,1fr)_120px] lg:items-start'>
          <div className='max-w-5xl'>
            <h1 className='text-xl font-semibold'>{t('traffic.title')}</h1>
            <div className='mt-2.5'>
              <div className='flex items-center justify-between gap-3 text-sm'>
              <span className='text-muted-foreground'>{t('traffic.used')}</span>
              <span className='font-semibold'>{percent}%</span>
              </div>
              <div className='mt-2 h-2.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10'>
                <div className='h-full rounded-full bg-[linear-gradient(90deg,#23b79c,#55aa9a)] transition-all' style={{ width: `${percent}%` }} />
              </div>
              <div className='mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm'>
                <span className='text-muted-foreground'>{t('traffic.total')}</span><strong>{formatBytes(total)}</strong>
                <span className='text-muted-foreground'>/</span>
                <span className='text-muted-foreground'>{t('traffic.remaining')}</span><strong>{formatBytes(remaining)}</strong>
              </div>
            </div>
          </div>
          <div className='hidden justify-self-end self-center lg:block'>
            <IconChartBar className='size-24 text-primary/80' stroke={1.15} />
          </div>
        </div>
      </section>

      <section className='overflow-hidden rounded-xl border border-border/70 bg-card'>
        <div className='flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4'>
          <div>
            <h2 className='font-semibold'>{t('traffic.records')}</h2>
            <p className='mt-1 text-xs text-muted-foreground'>{t('traffic.recordsDesc')}</p>
          </div>
          <Button variant='outline' size='sm' className='rounded-full' onClick={() => trafficQuery.refetch()} disabled={trafficQuery.isFetching}>
            <IconRefresh className={trafficQuery.isFetching ? 'size-4 animate-spin' : 'size-4'} />
            {t('traffic.refresh')}
          </Button>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full min-w-[680px] text-left text-sm'>
            <thead className='border-b border-border/60 bg-muted/25 text-xs text-muted-foreground'>
              <tr>
                <th className='w-[190px] px-5 py-4 font-medium'>{t('traffic.date')}</th>
                <th className='w-[160px] px-4 py-4 font-medium'>{t('traffic.upload')}</th>
                <th className='w-[160px] px-4 py-4 font-medium'>{t('traffic.download')}</th>
                <th className='w-[160px] px-4 py-4 font-medium'>{t('traffic.sum')}</th>
                <th className='w-[70px] px-4 py-4 font-medium' />
              </tr>
            </thead>
            <tbody>
              {trafficQuery.isLoading ? (
                <tr><td colSpan={5} className='px-5 py-16 text-center text-muted-foreground'>{t('traffic.loading')}</td></tr>
              ) : trafficDays.length ? paginatedTrafficDays.map((day) => {
                const open = expanded === day.key
                return (
                  <FragmentRow key={day.key}>
                    <tr className='border-b border-border/45 transition-colors hover:bg-muted/20'>
                      <td className='px-5 py-4 font-medium'>{formatDateTime(day.timestamp).slice(0, 10)}</td>
                      <td className='px-4 py-4 text-muted-foreground'>{formatBytes(day.upload)}</td>
                      <td className='px-4 py-4 text-muted-foreground'>{formatBytes(day.download)}</td>
                      <td className='px-4 py-4 font-medium'>{formatBytes(day.total)}</td>
                      <td className='px-4 py-4'>
                        <button type='button' className='flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary' onClick={() => setExpanded(open ? null : day.key)} aria-label={open ? t('traffic.collapse') : t('traffic.expand')}>
                          {open ? <IconChevronUp className='size-4' /> : <IconChevronDown className='size-4' />}
                        </button>
                      </td>
                    </tr>
                    {open ? (
                      <tr className='border-b border-border/45 bg-muted/15'>
                        <td colSpan={5} className='px-5 py-4'>
                          <div className='overflow-hidden rounded-lg border border-border/60 bg-card'>
                            <table className='w-full min-w-[580px] text-xs'>
                              <thead className='bg-muted/20 text-muted-foreground'>
                                <tr>
                                  <th className='px-4 py-3 text-left font-medium'>{t('traffic.rate')}</th>
                                  <th className='px-4 py-3 text-left font-medium'>{t('traffic.upload')}</th>
                                  <th className='px-4 py-3 text-left font-medium'>{t('traffic.download')}</th>
                                  <th className='px-4 py-3 text-left font-medium'>{t('traffic.sum')}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {day.rateLogs.map((log, index) => (
                                  <tr key={`${day.key}-${index}`} className='border-t border-border/45'>
                                    <td className='px-4 py-3'>{log.rate} X</td>
                                    <td className='px-4 py-3 text-muted-foreground'>{formatBytes(log.upload)}</td>
                                    <td className='px-4 py-3 text-muted-foreground'>{formatBytes(log.download)}</td>
                                    <td className='px-4 py-3 font-medium'>{formatBytes(log.total)}</td>
                                  </tr>
                                ))}
                                <tr className='border-t border-border/60 bg-muted/15 font-medium'>
                                  <td className='px-4 py-3'>{t('traffic.sum')}</td>
                                  <td className='px-4 py-3'>{formatBytes(day.upload)}</td>
                                  <td className='px-4 py-3'>{formatBytes(day.download)}</td>
                                  <td className='px-4 py-3'>{formatBytes(day.total)}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </FragmentRow>
                )
              }) : (
                <tr>
                  <td colSpan={5} className='px-5 py-20 text-center'>
                    <IconChartBar className='mx-auto size-10 text-muted-foreground/45' />
                    <div className='mt-3 text-sm text-muted-foreground'>{t('traffic.noRecords')}</div>
                    <Button asChild size='sm' className='mt-4 rounded-full'>
                      <Link to='/plans'><IconShoppingCart className='size-4' />{t('nav.plans')}</Link>
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {!trafficQuery.isLoading ? (
          <PaginationControls
            page={currentTrafficPage}
            totalPages={totalPages}
            totalItems={trafficDays.length}
            pageSize={trafficRecordsPerPage}
            itemLabel='条记录'
            className='m-4'
            onPageChange={(page) => {
              setExpanded(null)
              setCurrentPage(page)
            }}
          />
        ) : null}
      </section>
    </div>
  )
}

function FragmentRow({ children }: { children: ReactNode }) {
  return <>{children}</>
}
