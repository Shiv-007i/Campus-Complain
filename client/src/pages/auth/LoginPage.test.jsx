import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import RequireRole from '@/app/RequireRole.jsx'
import { LOGIN_PATH, ROUTES, homePathForRole } from '@/app/routes.js'
import { ROLE } from '@/domain/constants.js'
import ChooseLoginPage from '@/pages/auth/ChooseLoginPage.jsx'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import { LOGIN_ROLES } from '@/pages/auth/loginRoles.js'
import { resetDemoDb } from '@/mocks/db.js'
import { clearToken, getToken } from '@/services/http.js'

const ROLES = Object.values(ROLE)

/** Stands in for a role's pages: shows the address reached. */
function Area() {
  const { pathname, search } = useLocation()
  return <div>Inside {pathname + search}</div>
}

function renderAt(entry) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path={ROUTES.LOGIN} element={<ChooseLoginPage />} />
          {ROLES.map((role) => (
            <Route
              key={role}
              path={LOGIN_PATH[role]}
              element={<LoginPage key={role} role={role} />}
            />
          ))}
          {ROLES.map((role) => (
            <Route
              key={role}
              path={`${homePathForRole(role)}/*`}
              element={
                <RequireRole allowedRoles={[role]}>
                  <Area />
                </RequireRole>
              }
            />
          ))}
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const click = (role, name) => fireEvent.click(screen.getByRole(role, { name }))
const heading = (name) => screen.findByRole('heading', { level: 1, name })
const signInWithDemoAccount = () => {
  click('button', 'Demo accounts')
  fireEvent.click(screen.getAllByRole('button', { name: /^Fill/ })[0])
  click('button', 'Sign in')
}

describe('login pages (§13.1)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearToken()
    resetDemoDb()
  })

  it('lets people choose who they are', async () => {
    renderAt(ROUTES.LOGIN)
    // `hidden`: the cards fade in one after another.
    const links = screen.getAllByRole('link', { hidden: true })
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      ROLES.map((role) => LOGIN_PATH[role]),
    )
    fireEvent.click(await screen.findByRole('link', { name: /Maintenance staff/ }))
    expect(await heading('Staff login')).toBeTruthy()
    expect(document.documentElement.dataset.role).toBe(ROLE.STAFF)
  })

  it('refuses the ID of another role and links to the right page', async () => {
    renderAt(ROUTES.LOGIN_STAFF)
    fireEvent.change(screen.getByLabelText('Staff ID'), { target: { value: 'CRD-001' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Coord@123' } })
    click('button', 'Sign in')
    expect((await screen.findByRole('alert')).textContent).toMatch(
      /^This page is for staff\. A staff ID looks like STF-001\./,
    )
    expect(getToken()).toBeFalsy()

    click('link', 'Go to the coordinator login')
    expect(await heading('Coordinator login')).toBeTruthy()
    expect(screen.getByLabelText('Coordinator ID').value).toBe('')
  })

  it('explains the format when the ID belongs to nobody', async () => {
    renderAt(ROUTES.LOGIN_STUDENT)
    fireEvent.change(screen.getByLabelText('Roll number'), { target: { value: 'abc' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } })
    click('button', 'Sign in')
    expect((await screen.findByRole('alert')).textContent).toMatch(/13 digits/)
    expect(screen.queryByRole('link', { name: /^Go to/ })).toBeNull()
  })

  it('toggles password visibility', () => {
    renderAt(ROUTES.LOGIN_STUDENT)
    const input = screen.getByLabelText('Password')
    expect(input.type).toBe('password')
    click('button', 'Show password')
    expect(input.type).toBe('text')
    click('button', 'Hide password')
    expect(input.type).toBe('password')
  })

  it.each(ROLES)('%s: own login page, back to the page asked for, then sign out', async (role) => {
    const asked = `${homePathForRole(role)}/notifications?page=2`
    const { unmount } = renderAt(asked)
    expect(await heading(LOGIN_ROLES[role].heading)).toBeTruthy()
    signInWithDemoAccount()
    expect(await screen.findByText(`Inside ${asked}`, {}, { timeout: 3000 })).toBeTruthy()
    unmount()

    // Any login page sends a signed-in person home.
    const other = renderAt(ROUTES.LOGIN_ADMIN)
    expect(
      await screen.findByText(`Inside ${homePathForRole(role)}`, {}, { timeout: 3000 }),
    ).toBeTruthy()
    other.unmount()

    renderAt({ pathname: LOGIN_PATH[role], state: { signOut: true } })
    // The session is checked first, so wait for it to end, not only for the heading.
    await expect.poll(getToken, { timeout: 3000 }).toBeFalsy()
    expect(await heading(LOGIN_ROLES[role].heading)).toBeTruthy()
  })
})
