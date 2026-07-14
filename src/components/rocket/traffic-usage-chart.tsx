import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'

type TrafficUsageChartProps = {
  total: number
  used: number
  className?: string
  tone?: 'dark' | 'light'
}

export function TrafficUsageChart({ total, used, className, tone = 'light' }: TrafficUsageChartProps) {
  const remaining = Math.max(total - used, 0)
  const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
  const activePercent = total > 0 ? Math.max(percent, 2) : 0
  const dark = tone === 'dark'

  return (
    <div className={cn(
      'relative overflow-hidden rounded-[1.6rem] p-5',
      dark
        ? 'bg-[linear-gradient(135deg,rgba(206,236,229,0.14),rgba(118,151,143,0.10)_50%,rgba(31,48,44,0.08))] text-white shadow-[0_18px_42px_rgba(0,0,0,0.08)]'
        : 'bg-[linear-gradient(135deg,rgba(241,250,248,0.96),rgba(255,255,255,0.96)_52%,rgba(230,242,239,0.88))] text-slate-950 shadow-sm shadow-emerald-950/5 dark:bg-[linear-gradient(135deg,rgba(206,236,229,0.14),rgba(118,151,143,0.10)_50%,rgba(31,48,44,0.08))] dark:text-white dark:shadow-none',
      className,
    )}>
      <div className='pointer-events-none absolute -right-16 -top-20 size-44 rounded-full bg-primary/10 blur-3xl' />
      <div className='pointer-events-none absolute -bottom-20 left-10 size-40 rounded-full bg-white/20 blur-3xl' />

      <div className='relative'>
        <div className='flex items-center justify-between gap-4'>
          <div className={cn('inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold', dark ? 'bg-white/8 text-white/70' : 'bg-primary/10 text-primary dark:bg-white/8 dark:text-white/70')}>
            <span className={cn('size-1.5 rounded-full', dark ? 'bg-[#9ee5d4]' : 'bg-primary dark:bg-[#9ee5d4]')} />
            流量使用
          </div>
          <div className={cn('text-xs font-medium', dark ? 'text-white/52' : 'text-slate-500 dark:text-white/52')}>
            总量 {formatBytes(total)}
          </div>
        </div>

        <div className='mt-4 flex items-end justify-between gap-4'>
          <div>
            <div className='font-display text-4xl font-semibold leading-none'>{percent}%</div>
            <div className={cn('mt-1 text-xs', dark ? 'text-white/45' : 'text-slate-500 dark:text-white/45')}>当前已用比例</div>
          </div>
          <div className='text-right'>
            <div className={cn('text-xs', dark ? 'text-white/45' : 'text-slate-500 dark:text-white/45')}>剩余可用</div>
            <div className={cn('mt-1 text-lg font-semibold', dark ? 'text-[#c8f4e9]' : 'text-primary dark:text-[#c8f4e9]')}>{formatBytes(remaining)}</div>
          </div>
        </div>

        <div className={cn('mt-5 h-2.5 overflow-hidden rounded-full', dark ? 'bg-white/12' : 'bg-emerald-950/10 dark:bg-white/12')}>
          <div
            className='h-full rounded-full bg-[linear-gradient(90deg,#97e6d4,#55bea8)] shadow-[0_0_18px_rgba(85,190,168,0.42)] transition-all duration-500'
            style={{ width: `${activePercent}%` }}
          />
        </div>

        <div className={cn('mt-4 grid grid-cols-3 overflow-hidden rounded-2xl text-center', dark ? 'bg-white/[0.065]' : 'bg-white/55 shadow-sm shadow-emerald-950/5 dark:bg-white/[0.065] dark:shadow-none')}>
          {[
            ['已用流量', formatBytes(used)],
            ['可用流量', formatBytes(remaining)],
            ['总流量', formatBytes(total)],
          ].map(([label, value]) => (
            <div key={label} className='px-2 py-2.5'>
              <div className={cn('text-[11px]', dark ? 'text-white/45' : 'text-slate-500 dark:text-white/45')}>{label}</div>
              <div className='mt-1 truncate text-sm font-semibold'>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
