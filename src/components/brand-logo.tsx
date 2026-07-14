import { appConfig } from '@/lib/config'

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className='flex min-w-0 items-center gap-2.5'>
      <img
        src={appConfig.logoUrl}
        alt={appConfig.appName}
        className={compact ? 'size-9 rounded-full object-cover ring-1 ring-border/50' : 'size-11 rounded-full object-cover ring-1 ring-border/50'}
      />
      {!compact ? (
        <div className='min-w-0'>
          <div className='font-display text-lg font-semibold tracking-tight'>{appConfig.appName}</div>
        </div>
      ) : null}
    </div>
  )
}
