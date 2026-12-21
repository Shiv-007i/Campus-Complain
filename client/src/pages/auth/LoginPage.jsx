import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { homePathForRole } from '@/app/routes.js'
import Button from '@/components/ui/Button.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { loginSchema } from '@/domain/schemas.js'
import { useAuth } from '@/hooks/useAuth.js'

const INSTITUTION = import.meta.env.VITE_INSTITUTION_NAME ?? 'Demo Institute of Technology'
const DEMO_MODE = String(import.meta.env.VITE_DEMO_MODE ?? 'true') === 'true'

const DEMO_ACCOUNTS = [
  { role: 'Student (primary demo)', identifier: '2599900000001', password: 'Student@123' },
  { role: 'Coordinator (Electrical)', identifier: 'CRD-001', password: 'Coord@123' },
  { role: 'Coordinator (Plumbing)', identifier: 'CRD-002', password: 'Coord@123' },
  { role: 'Staff (Electrician)', identifier: 'STF-001', password: 'Staff@123' },
  { role: 'Admin', identifier: 'ADM-001', password: 'Admin@123' },
]

/**
 * Split editorial Login page (README §8.1, §13.1).
 * Left column: CampusFix masthead & institution line. Right column: sign-in form.
 */
export default function LoginPage() {
  const { user, login, isLoggingIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState(null)
  const [demoOpen, setDemoOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  })

  if (user) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }

  const onSubmit = async (values) => {
    setFormError(null)
    try {
      const result = await login(values)
      const from = location.state?.from?.pathname
      const target = from && from !== '/login' ? from : homePathForRole(result.user.role)
      navigate(target, { replace: true })
    } catch (err) {
      setFormError(err?.message ?? 'Roll number or password is incorrect.')
    }
  }

  const fillDemoAccount = (account) => {
    setValue('identifier', account.identifier, { shouldValidate: true })
    setValue('password', account.password, { shouldValidate: true })
    setFormError(null)
  }

  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-12">
      <section className="flex flex-col justify-between border-b border-rule bg-surface-2 px-6 py-10 sm:px-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-12 lg:py-16">
        <div>
          <p className="label-caps">{INSTITUTION}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            CampusFix
          </h1>
          <p className="mt-4 max-w-sm text-lg text-ink-2">
            Report clearly. Resolve quickly.
          </p>
        </div>
        <p className="mt-10 hidden border-t border-rule pt-4 text-sm text-ink-2 lg:block">
          Every report has a status timeline, a named coordinator and a clear deadline.
        </p>
      </section>

      <main className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <h2 className="font-display text-2xl font-semibold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-ink-2">
            Use your 13-digit roll number or staff ID.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-5">
            {formError && (
              <div
                role="alert"
                className="rounded-md border border-danger bg-surface px-4 py-3 text-sm font-medium text-danger"
              >
                {formError}
              </div>
            )}

            <FormField label="Roll number or staff ID" error={errors.identifier?.message}>
              {(field) => (
                <Input
                  {...field}
                  {...register('identifier')}
                  autoComplete="username"
                  placeholder="e.g. 2599900000001 or CRD-001"
                  className="font-mono"
                />
              )}
            </FormField>

            <FormField label="Password" error={errors.password?.message}>
              {(field) => (
                <div className="relative">
                  <Input
                    {...field}
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((open) => !open)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-sm text-ink-2 hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
              )}
            </FormField>

            <Button type="submit" loading={isLoggingIn} className="mt-1 w-full">
              Sign in
            </Button>
          </form>

          {DEMO_MODE && (
            <section className="mt-8 border-t border-rule pt-5">
              <button
                type="button"
                onClick={() => setDemoOpen((open) => !open)}
                aria-expanded={demoOpen}
                className="flex min-h-11 w-full items-center justify-between text-left text-sm font-medium text-ink-2 hover:text-ink"
              >
                <span>Demo accounts</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 transition-transform duration-150 ${demoOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {demoOpen && (
                <ul className="mt-2 divide-y divide-rule rounded-md border border-rule bg-surface">
                  {DEMO_ACCOUNTS.map((account) => (
                    <li
                      key={account.identifier}
                      className="flex items-center justify-between gap-3 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{account.role}</p>
                        <p className="font-mono text-xs text-ink-2">{account.identifier}</p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fillDemoAccount(account)}
                      >
                        Fill
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
