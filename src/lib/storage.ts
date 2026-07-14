const TOKEN_KEY = 'site-auth-token'
const REMEMBER_EMAIL_KEY = 'site-remember-email'
const REMEMBER_PASSWORD_KEY = 'site-remember-password'

export const tokenStorage = {
  get() {
    return localStorage.getItem(TOKEN_KEY)
  },
  set(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
  },
}

export const rememberStorage = {
  get() {
    const email = localStorage.getItem(REMEMBER_EMAIL_KEY)
    const password = localStorage.getItem(REMEMBER_PASSWORD_KEY)
    if (!email) return null
    return { email, password: password ?? '' }
  },
  set(email: string, password: string) {
    localStorage.setItem(REMEMBER_EMAIL_KEY, email)
    localStorage.setItem(REMEMBER_PASSWORD_KEY, password)
  },
  clear() {
    localStorage.removeItem(REMEMBER_EMAIL_KEY)
    localStorage.removeItem(REMEMBER_PASSWORD_KEY)
  },
}
