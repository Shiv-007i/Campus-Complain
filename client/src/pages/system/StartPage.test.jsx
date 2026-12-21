import { render, screen } from '@testing-library/react'
import StartPage from '@/pages/system/StartPage.jsx'

// Scaffold check: proves the `@/` alias, jsdom and Testing Library work together.
describe('StartPage', () => {
  it('shows the CampusFix wordmark as the page heading', () => {
    render(<StartPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'CampusFix' })).toBeTruthy()
  })
})
