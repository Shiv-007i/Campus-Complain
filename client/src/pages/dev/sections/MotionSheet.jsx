import { useState } from 'react'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { buildDemoIssue } from '@/pages/dev/demoIssue.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

export default function MotionSheet() {
  const [now] = useState(() => new Date())
  const [demo] = useState(() => buildDemoIssue(now))
  const [replay, setReplay] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const showToast = useToast()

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
        <Button variant="secondary" onClick={() => showToast('Comment posted.')}>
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

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Remind the coordinator?"
      >
        <p className="text-ink-2">
          The Electrical coordinator will be notified. The coordinator then has 48 hours to solve
          it.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setDialogOpen(false)}>Send</Button>
        </div>
      </Dialog>
    </DesignSection>
  )
}
