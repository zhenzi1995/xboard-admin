import { IconMoonStars, IconSunHigh } from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/lib/locale'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme !== 'light'
  const { t } = useTranslation()

  return (
    <Button
      variant='outline'
      size='icon'
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className='size-9 rounded-full border-transparent bg-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground'
    >
      {isDark ? <IconSunHigh className='size-4' /> : <IconMoonStars className='size-4' />}
      <span className='sr-only'>{isDark ? t('theme.light') : t('theme.dark')}</span>
    </Button>
  )
}
