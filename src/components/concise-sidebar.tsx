import { Link, useLocation } from 'react-router-dom'
import {
  IconCreditCard,
  IconDashboard,
  IconPercentage,
  IconReceipt,
  IconRoute,
  IconSettings,
  IconTicket,
} from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { startNavigationProgress } from '@/lib/navigation-progress'

const navItems = [
  { title: '我的面板', url: '/dashboard', icon: IconDashboard },
  { title: '购买套餐', url: '/plans', icon: IconCreditCard },
  { title: '我的邀请', url: '/invite', icon: IconPercentage },
  { title: '账号设置', url: '/settings', icon: IconSettings },
  { title: '节点状态', url: '/node-status', icon: IconRoute },
  { title: '我的订单', url: '/orders', icon: IconReceipt },
  { title: '服务工单', url: '/tickets', icon: IconTicket },
] as const

export function ConciseSidebar() {
  const location = useLocation()

  return (
    <aside className='hidden w-56 shrink-0 border-r border-border/50 bg-card/30 md:block'>
      <nav className='flex flex-col gap-1 p-4'>
        {navItems.map((item) => {
          const active = location.pathname === item.url
          return (
            <Link
              key={item.url}
              to={item.url}
              onClick={() => startNavigationProgress()}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.98]',
                active
                  ? 'bg-primary/12 text-primary'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
              )}
            >
              <item.icon className='size-5' stroke={1.75} />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
