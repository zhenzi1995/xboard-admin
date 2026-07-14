import type { ReactNode } from 'react'

export function PageHeader({
  title,
  description,
  actions,
}: {
  badge?: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4 px-4 lg:px-6'>
      <div>
        <h1 className='text-2xl font-semibold tracking-tight text-slate-900 dark:text-foreground'>{title}</h1>
        {description ? <p className='mt-1.5 max-w-2xl text-sm leading-5 text-slate-500 dark:text-muted-foreground'>{description}</p> : null}
      </div>
      {actions ? <div className='flex flex-wrap items-center gap-3 [&>*]:rounded-full'>{actions}</div> : null}
    </div>
  )
}
