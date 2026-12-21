import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import { buildDemoIssue } from '@/pages/dev/demoIssue.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const TOAST_MS = 4000

export default function MotionSheet() {
  const [now] = useState(() => new Date())
  const [demo] = useState(() => buildDemoIssue(now))
  const [replay, setReplay] = useState(0)
  const [toastOpen, setToastOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const showToast = () => {
    clearTimeout(timer.current)
    setToastOpen(true)
    timer.current = setTimeout(() => setToastOpen(false), TOAST_MS)
  }

  return (
    <DesignSection
      id="motion"
      title="Motion"
      intro="Short and purposeful: 120–200 ms, ease-out, opacity and movement only. Turned off when your system asks for reduced motion."
    >
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setReplay((count) => count + 1)}>
          Replay timeline reveal
        </Button>
        <Button variant="secondary" onClick={showToast}>
          Show a toast
        </Button>
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          Open a dialog
        </Button>
      </div>

      <div className="mt-6 max-w-md border border-rule bg-surface p-5">
        <IssueTimeline
          key={replay}
          events={demo.events.slice(0, 3)}
          status={demo.issue.status}
          now={now}
        />
      </div>

      <div role="status" className="fixed right-4 bottom-20 z-10 sm:bottom-6">
        {toastOpen && (
          <p className="flex animate-enter items-center gap-2 rounded-md border border-rule bg-surface px-4 py-3 text-sm text-ink shadow-popover">
            <CircleCheck aria-hidden="true" className="size-4 text-status-resolved" />
            Comment posted.
          </p>
        )}
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Escalate this issue?">
        <p className="text-ink-2">
          The Electrical coordinator will be notified. A student can escalate an issue at most
          twice.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setDialogOpen(false)}>Escalate</Button>
        </div>
      </Dialog>
    </DesignSection>
  )
}
