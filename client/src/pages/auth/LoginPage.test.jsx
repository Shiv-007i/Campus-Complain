import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import { resetDemoDb } from '@/mocks/db.js'
import { clearToken } from '@/services/http.js'

function renderLogin() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/student" element={<div>Student Home</div>} />
          <Route path="/coordinator" element={<div>Coordinator Home</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LoginPage (§13.1)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearToken()
    resetDemoDb()
  })

  it('validates identifier format before submitting', async () => {
    renderLogin()
    fireEvent.change(screen.getByLabelText('Roll number or staff ID'), {
      target: { value: 'abc' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/13-digit roll number/i)
    })
  })

  it('toggles password visibility', () => {
    renderLogin()
    const input = screen.getByLabelText('Password')
    expect(input.type).toBe('password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input.type).toBe('text')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(input.type).toBe('password')
  })

  it('fills demo account and redirects student to /student', async () => {
    renderLogin()
    fireEvent.click(screen.getByRole('button', { name: /Demo accounts/i }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Fill' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(
      () => {
        expect(screen.getByText('Student Home')).toBeTruthy()
      },
      { timeout: 3000 },
    )
  })
})
