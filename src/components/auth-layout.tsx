import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BrandLogo } from '@/components/brand-logo'
import { RouteChunkErrorBoundary } from '@/components/route-chunk-error-boundary'
import { ThemeToggle } from '@/components/theme-toggle'

function AuthLayoutOutletFallback() {
  return <div className='flex min-h-[320px] items-center justify-center text-sm text-muted-foreground'>页面加载中…</div>
}

export function AuthLayout() {
  const location = useLocation()
  const resetKey = `${location.pathname}${location.search}`

  return (
    <div className='relative flex min-h-screen flex-col'>
      <div
        className='pointer-events-none absolute inset-0 opacity-40 dark:opacity-60'
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 40% at 80% 0%, color-mix(in srgb, var(--primary) 25%, transparent), transparent), radial-gradient(ellipse 50% 30% at 0% 100%, color-mix(in srgb, var(--primary) 15%, transparent), transparent)',
        }}
      />

      <header className='relative flex items-center justify-between px-5 py-5 md:px-10'>
        <BrandLogo />
        <ThemeToggle />
      </header>

      <main className='relative flex flex-1 items-center justify-center px-5 pb-10 md:px-10'>
        <div className='w-full max-w-md rounded-3xl border border-border/60 bg-card/80 p-6 shadow-xl backdrop-blur-sm md:p-8'>
          <RouteChunkErrorBoundary resetKey={resetKey}>
            <Suspense fallback={<AuthLayoutOutletFallback />}>
              <Outlet />
            </Suspense>
          </RouteChunkErrorBoundary>
        </div>
      </main>
    </div>
  )
}
