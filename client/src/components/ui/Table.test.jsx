import { render, screen, within } from '@testing-library/react'
import Table from '@/components/ui/Table.jsx'

const COLUMNS = [
  { key: 'code', header: 'Code' },
  { key: 'title', header: 'Title' },
  { key: 'count', header: 'Me too', align: 'right', render: (row) => `${row.count} students` },
]
const ROWS = [
  { code: 'CF-2026-0118', title: 'Ceiling fan grinding', count: 4 },
  { code: 'CF-2026-0121', title: 'Tap leaking in H1-2-WR', count: 1 },
]

describe('Table (README §13.1, §14.8)', () => {
  it('is a real, captioned table with column headers and row headers', () => {
    render(<Table caption="Open complaints" columns={COLUMNS} rows={ROWS} rowKey={(r) => r.code} />)
    const table = screen.getByRole('table', { name: 'Open complaints' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Code', 'Title', 'Me too'])
    expect(within(table).getByRole('rowheader', { name: 'CF-2026-0121' })).toBeTruthy()
    expect(within(table).getByText('4 students')).toBeTruthy()
  })

  it('wraps the table in a focusable, labelled scroll region', () => {
    render(<Table caption="Open complaints" columns={COLUMNS} rows={ROWS} rowKey={(r) => r.code} />)
    const region = screen.getByRole('region', { name: 'Open complaints' })
    expect(region.tabIndex).toBe(0)
  })
})
