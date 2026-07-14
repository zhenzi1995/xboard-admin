import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  IconLogout,
  IconTicket,
  IconUserCircle,
} from '@tabler/icons-react'
import { BrandLogo } from '@/components/brand-logo'
import { CdkeyDialog } from '@/components/rocket/rocket-action-dialogs'
import { rocketAllNav } from '@/components/rocket/rocket-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/features/auth/auth-store'
import { appConfig } from '@/lib/config'
import { useTranslation } from '@/lib/locale'
import { cn } from '@/lib/utils'
import { startNavigationProgress } from '@/lib/navigation-progress'

const defaultAvatar =
  'https://github.com/dc8683/picx-images-hosting/raw/master/rocket/Avatar-Image.pfiiawar3.webp'

export function RocketHeader() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [cdkeyOpen, setCdkeyOpen] = useState(false)
  const [headerFloating, setHeaderFloating] = useState(() => typeof window !== 'undefined' && window.scrollY > 48)
  const [userOpen, setUserOpen] = useState(false)
  const { t } = useTranslation()
  const headerFloatingRef = useRef(headerFloating)
  const scrollFrame = useRef<number | null>(null)

  const isActive = (url: string) => location.pathname === url

  useEffect(() => () => {
    if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current)
  }, [])

  useEffect(() => {
    function handleScroll() {
      if (scrollFrame.current) return
      scrollFrame.current = requestAnimationFrame(() => {
        const nextFloating = window.scrollY > 48
        if (headerFloatingRef.current !== nextFloating) {
          headerFloatingRef.current = nextFloating
          setHeaderFloating(nextFloating)
        }
        scrollFrame.current = null
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <header
        className={cn(
          'rocket-dark-header sticky top-0 z-50 border-b border-border/40 bg-white/95 backdrop-blur-md transition-[top,width,border-radius,background-color,border-color,box-shadow] duration-200 ease-out dark:bg-[#0a0c0b]/95',
          headerFloating && 'lg:top-4 lg:mx-auto lg:w-[calc(100%-3rem)] lg:max-w-[1400px] lg:rounded-2xl lg:border lg:border-border/55 lg:bg-white/82 lg:shadow-[0_18px_48px_rgba(0,0,0,0.16)] dark:lg:border-white/10 dark:lg:bg-[#17201e]/88 dark:lg:shadow-[0_18px_48px_rgba(0,0,0,0.32)]',
        )}
      >
        <div className='mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 lg:h-[60px] lg:gap-4 lg:px-6'>
          <Link to='/dashboard' onClick={() => startNavigationProgress()} className='shrink-0'>
            <BrandLogo />
          </Link>

          <nav className='hidden flex-1 items-center justify-center gap-1 lg:flex'>
            {rocketAllNav.map((item) => {
              const active = isActive(item.url)
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  onClick={() => startNavigationProgress()}
                  className={cn(
                    'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.97]',
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                  )}
                >
                  <item.icon className='size-[18px]' stroke={1.75} />
                  {t(item.titleKey)}
                </Link>
              )
            })}
          </nav>

          <div className='ml-auto flex items-center gap-1.5 sm:gap-2'>
            <Button
              variant='ghost'
              size='icon'
              className='size-9 rounded-full border border-primary/25 bg-primary/10 text-primary hover:bg-primary/15 sm:hidden'
              onClick={() => setCdkeyOpen(true)}
              aria-label={t('header.cdkey')}
            >
              <IconTicket className='size-4' />
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='hidden h-9 gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 text-primary hover:bg-primary/15 sm:inline-flex'
              onClick={() => setCdkeyOpen(true)}
            >
              <IconTicket className='size-4' />
              <span className='text-xs font-medium'>{t('header.cdkey')}</span>
            </Button>

            <ThemeToggle />

            <DropdownMenu open={userOpen} onOpenChange={setUserOpen}>
              <DropdownMenuTrigger asChild>
                <button
                  type='button'
                  className='flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-border/60'
                >
                  <img
                    src={user?.avatar_url ?? defaultAvatar}
                    alt=''
                    className='size-full object-cover'
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='min-w-52 rounded-xl'>
                <DropdownMenuLabel className='font-normal'>
                  <div className='text-sm font-medium'>{appConfig.appName}</div>
                  <div className='truncate text-xs text-muted-foreground'>{user?.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to='/settings' onClick={() => startNavigationProgress()}>
                    <IconUserCircle className='size-4' />
                    {t('header.settings')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setUserOpen(false)
                    logout()
                  }}
                >
                  <IconLogout className='size-4' />
                  {t('header.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <CdkeyDialog open={cdkeyOpen} onOpenChange={setCdkeyOpen} />
    </>
  )
}
