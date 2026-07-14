import { useState } from 'react'
import type { QuickImportClient } from '@/lib/client-import'
import { cn } from '@/lib/utils'

type QuickImportButtonProps = {
  client: QuickImportClient
  title: string
  onClick: () => void
}

function getFallbackLabel(name: string) {
  if (name === 'Quantumult X') return 'QX'
  return name.slice(0, 1)
}

export function QuickImportButton({ client, title, onClick }: QuickImportButtonProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const showFallback = failed || !loaded

  return (
    <button
      type='button'
      title={title}
      onClick={onClick}
      className={cn(
        'flex w-[76px] flex-col items-center gap-1.5 rounded-xl bg-transparent p-0 transition-all',
        'hover:bg-primary/5 active:scale-[0.97]',
      )}
    >
      <span className='relative flex size-11 items-center justify-center overflow-hidden rounded-lg bg-background shadow-sm'>
        {showFallback ? (
          <span className='flex size-full items-center justify-center bg-[linear-gradient(145deg,#effaf7,#e8f1ff)] text-sm font-semibold text-primary dark:bg-[linear-gradient(145deg,#16332c,#192638)]'>
            {getFallbackLabel(client.name)}
          </span>
        ) : null}
        {!failed ? (
          <img
            src={client.image}
            alt=''
            className={cn('absolute inset-0 size-full object-cover transition-opacity', loaded ? 'opacity-100' : 'opacity-0')}
            loading='lazy'
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        ) : null}
      </span>
      <span className='w-full whitespace-nowrap text-center text-[11px] font-medium leading-tight text-foreground'>
        {client.name}
      </span>
    </button>
  )
}
