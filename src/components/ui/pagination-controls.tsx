import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PaginationControlsProps = {
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  itemLabel: string
  className?: string
  onPageChange: (page: number) => void
}

export function PaginationControls({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel,
  className,
  onPageChange,
}: PaginationControlsProps) {
  if (totalItems <= pageSize || totalPages <= 1) return null

  const safePage = Math.min(Math.max(page, 1), totalPages)

  return (
    <div className={cn('flex flex-col gap-3 rounded-3xl border border-slate-200/80 bg-slate-50/70 p-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground', className)}>
      <div>
        第 {safePage} / {totalPages} 页，共 {totalItems} {itemLabel}
      </div>
      <div className='flex gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='bg-white/90 dark:bg-transparent'
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
        >
          上一页
        </Button>
        <Button
          variant='outline'
          size='sm'
          className='bg-white/90 dark:bg-transparent'
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages}
        >
          下一页
        </Button>
      </div>
    </div>
  )
}
