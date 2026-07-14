import { Link, useLocation } from 'react-router-dom'
import { rocketAllNav } from '@/components/rocket/rocket-nav'
import { cn } from '@/lib/utils'
import { startNavigationProgress } from '@/lib/navigation-progress'
import { useTranslation } from '@/lib/locale'

export function ConciseNavbar() {
  const location = useLocation()
  const { t } = useTranslation()

  const isActive = (url: string) =>
    location.pathname === url || (url === '/settings' && location.pathname.startsWith('/settings'))

  return (
    <nav className='fixed inset-x-0 bottom-0 z-50 border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden'>
      <div className='mx-auto grid max-w-lg grid-cols-6'>
        {rocketAllNav.map((item) => {
          const active = isActive(item.url)
          return (
            <Link
              key={item.url}
              to={item.url}
              onClick={() => startNavigationProgress()}
              className={cn(
                'flex flex-col items-center gap-1 px-0.5 py-2.5 text-[10px] font-medium transition-all duration-200 ease-out active:scale-[0.95]',
                active ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <item.icon className={cn('size-5', active && 'stroke-[2.5]')} stroke={1.75} />
              <span className='max-w-full truncate'>{t(item.titleKey)}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
