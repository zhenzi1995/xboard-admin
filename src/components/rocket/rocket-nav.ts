import {
  IconBolt,
  IconCreditCard,
  IconDashboard,
  IconPercentage,
  IconReceipt,
  IconChartBar,
  IconServer,
} from '@tabler/icons-react'

export const rocketAllNav = [
  { titleKey: 'nav.dashboard', url: '/dashboard', icon: IconDashboard },
  { titleKey: 'nav.plans', url: '/plans', icon: IconCreditCard },
  { titleKey: 'nav.tickets', url: '/tickets', icon: IconBolt },
  { titleKey: 'nav.traffic', url: '/traffic', icon: IconChartBar },
  { titleKey: 'nav.nodes', url: '/node-status', icon: IconServer },
  { titleKey: 'nav.orders', url: '/orders', icon: IconReceipt },
  { titleKey: 'nav.invite', url: '/invite', icon: IconPercentage },
] as const
