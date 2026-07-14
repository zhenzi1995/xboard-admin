import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconLogout } from '@tabler/icons-react'
import { BrandLogo } from '@/components/brand-logo'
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
import { startNavigationProgress } from '@/lib/navigation-progress'

export function ConciseHeader() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const initial = (user?.email?.[0] ?? 'U').toUpperCase()

  return (
    <header className='sticky top-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-xl'>
      <div className='flex h-14 items-center gap-3 px-4 md:h-16 md:px-6'>
        <Link to='/dashboard' onClick={() => startNavigationProgress()} className='shrink-0'>
          <BrandLogo compact />
        </Link>

        <div className='hidden min-w-0 flex-1 md:block'>
          <p className='font-display text-lg font-semibold tracking-tight'>{appConfig.appName}</p>
        </div>

        <div className='ml-auto flex items-center gap-1'>
          <ThemeToggle />

          <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='size-9 rounded-full'>
                <span className='flex size-8 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary'>
                  {initial}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='min-w-52'>
              <DropdownMenuLabel className='font-normal'>
                <div className='text-sm font-medium'>{appConfig.appName}</div>
                <div className='truncate text-xs text-muted-foreground'>{user?.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to='/settings' onClick={() => startNavigationProgress()}>
                  账号设置
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  setOpen(false)
                  logout()
                }}
              >
                <IconLogout className='size-4' />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
