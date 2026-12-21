import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import Tabs from '@/components/ui/Tabs.jsx'

const TABS = [
  { value: 'open', label: 'Open', count: 3 },
  { value: 'action', label: 'Needs action' },
  { value: 'closed', label: 'Closed' },
]

function Harness() {
  const [tab, setTab] = useState('open')
  return (
    <Tabs label="Complaints" tabs={TABS} value={tab} onChange={setTab}>
      Showing {tab}
    </Tabs>
  )
}

const tab = (name) => screen.getByRole('tab', { name: new RegExp(`^${name}`) })

describe('Tabs (WAI-ARIA tabs pattern)', () => {
  it('puts only the selected tab in the Tab order and labels the panel by it', () => {
    render(<Harness />)
    expect(tab('Open').getAttribute('aria-selected')).toBe('true')
    expect(tab('Open').tabIndex).toBe(0)
    expect(tab('Closed').tabIndex).toBe(-1)
    expect(screen.getByRole('tabpanel', { name: /^Open/ }).textContent).toBe('Showing open')
  })

  it('moves focus and selection with the arrow keys, wrapping at the ends', () => {
    render(<Harness />)
    fireEvent.keyDown(tab('Open'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tab('Needs action'))
    expect(tab('Needs action').getAttribute('aria-selected')).toBe('true')

    fireEvent.keyDown(tab('Needs action'), { key: 'ArrowLeft' })
    fireEvent.keyDown(tab('Open'), { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(tab('Closed'))
  })

  it('jumps to the first and last tab with Home and End', () => {
    render(<Harness />)
    fireEvent.keyDown(tab('Open'), { key: 'End' })
    expect(tab('Closed').getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(tab('Closed'), { key: 'Home' })
    expect(tab('Open').getAttribute('aria-selected')).toBe('true')
  })

  it('selects a tab on click and shows its count', () => {
    render(<Harness />)
    fireEvent.click(tab('Closed'))
    expect(screen.getByRole('tabpanel').textContent).toBe('Showing closed')
    expect(tab('Open').textContent).toContain('3')
  })
})
