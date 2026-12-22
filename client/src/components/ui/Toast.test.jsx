import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useToast } from '@/components/ui/toastContext.js'
import ToastProvider from '@/components/ui/ToastProvider.jsx'

function Trigger({ message, tone }) {
  const showToast = useToast()
  return (
    <button type="button" onClick={() => showToast(message, { tone })}>
      Show
    </button>
  )
}

const renderWith = (props) =>
  render(
    <ToastProvider>
      <Trigger {...props} />
    </ToastProvider>,
  )

describe('Toast (README §14.6, §14.8)', () => {
  afterEach(() => vi.useRealTimers())

  it('announces the message in a status region and can be dismissed', async () => {
    renderWith({ message: 'Comment posted.' })
    fireEvent.click(screen.getByRole('button', { name: 'Show' }))
    expect(screen.getByRole('status').textContent).toContain('Comment posted.')

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    await waitFor(() => expect(screen.queryByText('Comment posted.')).toBeNull())
  })

  it('closes itself after 5 seconds', () => {
    vi.useFakeTimers()
    renderWith({ message: 'Saved.' })
    fireEvent.click(screen.getByRole('button', { name: 'Show' }))
    act(() => vi.advanceTimersByTime(4999))
    expect(screen.queryByText('Saved.')).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    act(() => vi.advanceTimersByTime(200)) // it slides out first
    expect(screen.queryByText('Saved.')).toBeNull()
  })

  it('keeps an error until the reader dismisses it', () => {
    vi.useFakeTimers()
    renderWith({ message: 'Could not save. Try again.', tone: 'error' })
    fireEvent.click(screen.getByRole('button', { name: 'Show' }))
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.queryByText('Could not save. Try again.')).not.toBeNull()
  })

  it('refuses to work outside the provider', () => {
    // React logs the thrown render error; silence it for this one test.
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Trigger message="x" />)).toThrow('inside ToastProvider')
    errorLog.mockRestore()
  })
})
