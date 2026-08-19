import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { authApi } from '@/api'
import { useAuthStore } from '@/stores/auth-store'

const LOGO_URL = '/logo.png'

type AuthMode = 'login' | 'register'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setError('')
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    const normalizedUsername = username.trim()
    if (!normalizedUsername || !password) {
      setError('请填写用户名和密码')
      return
    }
    if (mode === 'register' && normalizedUsername.length < 3) {
      setError('用户名至少需要 3 个字符')
      return
    }
    if (mode === 'register' && password.length < 6) {
      setError('密码至少需要 6 个字符')
      return
    }
    if (!agreed) {
      setError('请先阅读并同意用户协议')
      return
    }

    setLoading(true)
    try {
      const response = mode === 'login'
        ? await authApi.login(normalizedUsername, password)
        : await authApi.register(normalizedUsername, email.trim(), password)

      login(response.data.access_token, response.data.user)
      navigate('/')
    } catch (err: any) {
      setError(
        err.response?.data?.detail
          || (mode === 'login' ? '登录失败，请检查用户名和密码' : '注册失败，请稍后重试'),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#eef2ff_0,_#f8fafc_42%,_#ffffff_100%)] px-4 py-8 text-surface-900">
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col items-center justify-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/[0.06]">
          <img src={LOGO_URL} alt="WaLiOffice logo" className="h-full w-full object-cover" />
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-surface-900">WaLiOffice</h1>
          <p className="mt-3 text-base font-semibold text-surface-600">学习 AI 办公，开启你的智能工作空间</p>
        </div>

        <section className="mt-8 w-full rounded-3xl bg-white p-7 shadow-[0_24px_80px_rgba(15,23,42,0.10)] ring-1 ring-black/[0.04] sm:p-8">
          <div className="grid grid-cols-2 rounded-xl bg-surface-100 p-1" aria-label="登录方式">
            {(['login', 'register'] as AuthMode[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => switchMode(item)}
                className={`h-10 rounded-lg text-sm font-semibold transition ${
                  mode === item
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-surface-500 hover:text-surface-700'
                }`}
              >
                {item === 'login' ? '账号登录' : '注册账号'}
              </button>
            ))}
          </div>

          <div className="mt-6 text-center">
            <h2 className="text-xl font-bold text-surface-900">
              {mode === 'login' ? '欢迎回来' : '创建你的账号'}
            </h2>
            <p className="mt-1.5 text-sm text-surface-500">
              {mode === 'login' ? '使用用户名和密码进入工作台' : '注册后即可开始使用 WaLiOffice'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-surface-700">用户名</span>
              <span className="relative block">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                <input
                  className="h-12 w-full rounded-xl border border-surface-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-surface-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                  placeholder={mode === 'login' ? '请输入用户名' : '至少 3 个字符'}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  autoFocus
                />
              </span>
            </label>

            {mode === 'register' && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-surface-700">
                  邮箱 <span className="font-normal text-surface-400">（选填）</span>
                </span>
                <span className="relative block">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                  <input
                    type="email"
                    className="h-12 w-full rounded-xl border border-surface-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-surface-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    placeholder="用于接收账号相关通知"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-surface-700">密码</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="h-12 w-full rounded-xl border border-surface-200 bg-white pl-11 pr-11 text-sm outline-none transition placeholder:text-surface-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                  placeholder={mode === 'login' ? '请输入密码' : '至少 6 个字符'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-surface-400 transition hover:bg-surface-100 hover:text-surface-600"
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </span>
            </label>

            {error && (
              <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
                {error}
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-surface-600">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
              />
              <span>
                我已阅读并同意
                <a
                  href="https://bugstack.cn/"
                  target="_blank"
                  rel="noreferrer"
                  className="ml-1 font-medium text-primary-600 hover:text-primary-700"
                >
                  用户协议
                </a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-primary-600 px-6 text-base font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {loading ? (mode === 'login' ? '登录中...' : '注册中...') : (mode === 'login' ? '登录' : '注册并登录')}
            </button>
          </form>
        </section>

        <p className="mt-6 text-center text-xs leading-5 text-surface-500">
          请合理、合法、合规地使用 AI 能力及相关资料
        </p>
      </main>
    </div>
  )
}
