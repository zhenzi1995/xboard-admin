import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ConciseNavbar } from '@/components/concise-navbar'
import { RocketHeader } from '@/components/rocket/rocket-header'
import { AppSidebar } from '@/components/app-sidebar'
import { RouteChunkErrorBoundary } from '@/components/route-chunk-error-boundary'
import { SiteHeader } from '@/components/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { appConfig } from '@/lib/config'

function AppShellOutletFallback() {
  return <div className='flex min-h-[320px] items-center justify-center px-4 text-sm text-muted-foreground'>页面加载中…</div>
}

function ConciseShell() {
  const location = useLocation()
  const resetKey = `${location.pathname}${location.search}`

  return (
    <div className='flex min-h-screen flex-col bg-background'>
      <RocketHeader />
      <main className='mx-auto w-full max-w-[1400px] flex-1 px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8'>
        <RouteChunkErrorBoundary resetKey={resetKey}>
          <Suspense fallback={<AppShellOutletFallback />}>
            <div className='page-transition'>
              <Outlet />
            </div>
          </Suspense>
        </RouteChunkErrorBoundary>
      </main>
      <footer className='mx-auto w-full max-w-[1400px] px-4 pb-24 text-center text-xs text-muted-foreground md:px-6 md:pb-6'>
        ©2021-2026 灵猫加速器 版权所有
      </footer>
      <ConciseNavbar />
    </div>
  )
}

function CommonShell() {
  const location = useLocation()
  const resetKey = `${location.pathname}${location.search}`

  return (
    <SidebarProvider
      className='bg-background'
      style={{
        ['--header-height' as string]: 'calc(var(--spacing) * 12)',
      }}
    >
      <AppSidebar variant='inset' />
      <SidebarInset>
        <SiteHeader />
        <div className='flex flex-1 flex-col'>
          <div className='@container/main page-transition flex flex-1 flex-col gap-6 py-6'>
            <RouteChunkErrorBoundary resetKey={resetKey}>
              <Suspense fallback={<AppShellOutletFallback />}>
                <Outlet />
              </Suspense>
            </RouteChunkErrorBoundary>
          </div>
          <footer className='px-4 pb-6 text-center text-xs text-muted-foreground'>
            ©2021-2026 灵猫加速器 版权所有
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export function AppShell() {
  if (appConfig.layout === 'concise') {
    return <ConciseShell />
  }
  return <CommonShell />
}
