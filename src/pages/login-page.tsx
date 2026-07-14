import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthEmailInput } from '@/components/auth-email-input'
import { AuthPasswordInput } from '@/components/auth-password-input'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { useAuth } from '@/features/auth/auth-store'
import { loginSchema, type LoginInput } from '@/lib/api/services/auth'
import { rememberStorage } from '@/lib/storage'

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = 'response' in error
      ? (error as { response?: { data?: { message?: unknown } } }).response
      : undefined
    const responseMessage = maybeResponse?.data?.message
    if (typeof responseMessage === 'string' && responseMessage.trim()) return responseMessage

    const directMessage = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (typeof directMessage === 'string' && directMessage.trim()) return directMessage
  }

  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login, token } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [remember, setRemember] = useState(false)

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  useEffect(() => {
    const saved = rememberStorage.get()
    if (saved) {
      form.setValue('email', saved.email)
      form.setValue('password', saved.password)
      setRemember(true)
    }
  }, [form])

  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true })
  }, [navigate, token])

  const onSubmit = form.handleSubmit(async (values) => {
    setPending(true)
    setError(null)
    try {
      await login(values)
      if (remember) {
        rememberStorage.set(values.email, values.password)
      } else {
        rememberStorage.clear()
      }
    } catch (err) {
      setError(getErrorMessage(err, '登录失败，请检查接口配置'))
    } finally {
      setPending(false)
    }
  })

  return (
    <form className='flex flex-col gap-6' onSubmit={onSubmit}>灵猫加速器
      <FieldGroup className='gap-5'>
        <div className='space-y-2 text-center md:text-left'>
          <h1 className='font-display text-3xl font-semibold tracking-tight'>登录 灵猫加速器</h1>
          <p className='text-sm text-muted-foreground'>覆盖全球的高速网络</p>
        </div>

        <Field>
          <FieldLabel htmlFor='email' className='sr-only'>邮箱</FieldLabel>
          <AuthEmailInput id='email' placeholder='请输入邮箱' autoComplete='email' {...form.register('email')} />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Field>
          <FieldLabel htmlFor='password' className='sr-only'>密码</FieldLabel>
          <AuthPasswordInput id='password' placeholder='请输入密码' autoComplete='current-password' {...form.register('password')} />
          <FieldError errors={[form.formState.errors.password]} />
        </Field>

        <div className='flex items-center justify-between text-sm'>
          <label className='flex cursor-pointer items-center gap-2 text-muted-foreground'>
            <input
              type='checkbox'
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className='size-4 rounded border-border accent-primary'
            />
            记住密码
          </label>
          <Link to='/forgot-password' className='text-muted-foreground underline-offset-4 hover:text-primary hover:underline'>
            忘记密码？
          </Link>
        </div>

        {error ? (
          <FieldError className='rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive'>
            {error}
          </FieldError>
        ) : null}

        <Field>
          <Button
            type='submit'
            className='h-12 w-full rounded-xl bg-primary text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90'
            disabled={pending}
          >
            {pending ? <LoaderCircle className='size-5 animate-spin' /> : null}
            {pending ? '登录中…' : '登 录'}
          </Button>
        </Field>

        <p className='text-center text-sm text-muted-foreground'>
          还没账号？<Link to='/register' className='text-primary underline-offset-4 hover:underline'>点击注册</Link>
        </p>
      </FieldGroup>
    </form>
  )
}
