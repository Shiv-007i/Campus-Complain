import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import EscalationPanel from '@/components/issue/EscalationPanel.jsx'
import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'
import { DAY_MS, HOUR_MS, ISSUE_STATUS as S, PRIORITY as P, ROLE } from '@/domain/constants.js'

const NOW = new Date('2026-12-21T12:00:00.000Z')
const ago = (ms) => new Date(NOW.getTime() - ms).toISOString()

const OVERDUE_ISSUE = {
  id: 'iss_1',
  code: 'CF-2026-0118',
  title: 'Ceiling fan wobbling in C-204',
  categoryId: 'ELEC',
  location: { label: 'C-204 · Data Science Lab' },
  status: S.IN_PROGRESS,
  priority: P.MEDIUM,
  reporterId: 'stu_001',
  affectedCount: 4,
  reportedAt: ago(5 * DAY_MS),
  verifiedAt: ago(4 * DAY_MS + 4 * HOUR_MS),
  escalationLevel: 1,
  lastEscalatedAt: ago(18 * HOUR_MS),
  updatedAt: ago(18 * HOUR_MS),
}

describe('Issue display components', () => {
  it('renders IssueRow with code, status, priority, SLA label and escalation mark', () => {
    render(
      <MemoryRouter>
        <table>
          <tbody>
            <IssueRow issue={OVERDUE_ISSUE} to="/student/complaints/CF-2026-0118" now={NOW} />
          </tbody>
        </table>
      </MemoryRouter>,
    )
    expect(screen.getByRole('rowheader', { name: 'CF-2026-0118' })).toBeTruthy()
    expect(screen.getByText('In progress')).toBeTruthy()
    expect(screen.getByText('Medium')).toBeTruthy()
    expect(screen.getByText(/Overdue by 1 d 4 h/)).toBeTruthy()
    expect(screen.getByText('Escalated L1')).toBeTruthy()
  })

  it('renders IssueCard with "Priority not set" when priority is null', () => {
    const unreported = { ...OVERDUE_ISSUE, status: S.REPORTED, priority: null, escalationLevel: 0 }
    render(
      <MemoryRouter>
        <IssueCard issue={unreported} to="/student/complaints/CF-2026-0118" now={NOW} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Priority not set')).toBeTruthy()
    expect(screen.getByText('4 affected')).toBeTruthy()
  })

  it('EscalationPanel shows cooldown message when escalated within 24 h', () => {
    render(
      <EscalationPanel
        issue={OVERDUE_ISSUE}
        viewer={{ id: 'stu_001', role: ROLE.STUDENT }}
        now={NOW}
      />,
    )
    expect(screen.queryByRole('button', { name: /Escalate/i })).toBeNull()
    expect(screen.getByText(/Escalation becomes available on/i)).toBeTruthy()
  })
})
