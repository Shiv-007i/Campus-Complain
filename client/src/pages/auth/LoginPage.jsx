import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { LOGIN_PATH, ROUTES, homePathForRole } from '@/app/routes.js'
import Reveal from '@/components/motion/Reveal.jsx'
import Button from '@/components/ui/Button.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useRoleTheme } from '@/hooks/useRoleTheme.js'
import DemoAccounts from '@/pages/auth/DemoAccounts.jsx'
import LoginMasthead from '@/pages/auth/LoginMasthead.jsx'
import PasswordInput from '@/pages/auth/PasswordInput.jsx'
import { LOGIN_ROLES, loginSchemaFor, roleOfIdentifier } from '@/pages/auth/loginRoles.js'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

const DEMO_MODE = String(import.meta.env.VITE_DEMO_MODE ?? 'true') === 'true'

/**
 * One role's own login page (README §8.1, §13.1). The four pages share this layout;
 * loginRoles.js holds what differs. Left: masthead. Right: sign-in form.
 */
export default function LoginPage({ role }) {
  const page = LOGIN_ROLES[role]
  const { user, login, logout, isLoggingIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState(null)
  useRoleTheme(role)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchemaFor(role)),
    defaultValues: { identifier: '', password: '' },
  })
  const typedRole = roleOfIdentifier(useWatch({ control, name: 'identifier' }))

  // "Sign out" leads here (ConnectedAppShell).
  const signingOut = Boolean(user && location.state?.signOut)
  useEffect(() => {
    if (!signingOut) return
    logout()
      .then(() => navigate(LOGIN_PATH[role], { replace: true }))
      .catch(() => navigate(homePathForRole(user.role), { replace: true }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per sign out
  }, [signingOut])

  if (signingOut) return <RouteLoading />
  if (user) {
    // Back to the page they asked for, if this person may open it. A successful sign-in
    // lands here too: the user appears before onSubmit continues, so only this redirects.
    const from = location.state?.from
    const home = homePathForRole(user.role)
    const target = from?.pathname.startsWith(home) ? from.pathname + from.search : home
    return <Navigate to={target} replace />
  }

  const onSubmit = async (values) => {
    setFormError(null)
    try {
      await login(values)
    } catch (err) {
      setFormError(err?.message ?? 'ID or password is incorrect.')
    }
  }

  const fillDemoAccount = (identifier) => {
    setValue('identifier', identifier, { shouldValidate: true })
    setValue('password', page.password, { shouldValidate: true })
    setFormError(null)
  }

  const idError = errors.identifier && (
    <>
      {errors.identifier.message}
      {typedRole && typedRole !== role && (
        <>
          {' '}
          <Link to={LOGIN_PATH[typedRole]} state={location.state} className="underline">
            Go to the {LOGIN_ROLES[typedRole].heading.toLowerCase()}
          </Link>
        </>
      )}
    </>
  )

  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-12">
      <LoginMasthead points={page.points} />

      <main className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Reveal>
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-accent text-accent-ink">
              <page.Icon aria-hidden="true" className="size-5" />
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-ink">{page.heading}</h1>
            <p className="mt-2 text-ink-2">{page.summary}</p>
          </Reveal>

          <form
            onSubmit={handleSubmit(onSubmit, () => setFormError(null))}
            noValidate
            className="mt-8 flex flex-col gap-5"
          >
            {formError && (
              <div
                role="alert"
                className="rounded-md border border-danger bg-surface px-4 py-3 text-sm font-medium text-danger"
              >
                {formError}
              </div>
            )}

            <FormField label={page.idLabel} error={idError}>
              {(field) => (
                <Input
                  {...field}
                  {...register('identifier')}
                  autoComplete="username"
                  placeholder={`e.g. ${page.example}`}
                  className="font-mono"
                />
              )}
            </FormField>

            <FormField label="Password" error={errors.password?.message}>
              {(field) => <PasswordInput {...field} {...register('password')} />}
            </FormField>

            <Button type="submit" loading={isLoggingIn} className="mt-1 w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-4 text-sm text-ink-2">
            {page.notYou}{' '}
            <Link
              to={ROUTES.LOGIN}
              state={location.state}
              className="inline-flex min-h-11 items-center font-medium text-accent underline"
            >
              Choose another login
            </Link>
          </p>

          {DEMO_MODE && <DemoAccounts accounts={page.demo} onFill={fillDemoAccount} />}
        </div>
      </main>
    </div>
  )
}
