import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const VARIANTS = [
  { variant: 'primary', label: 'Report an issue' },
  { variant: 'secondary', label: 'Cancel' },
  { variant: 'ghost', label: 'View timeline' },
  { variant: 'danger', label: 'Withdraw report' },
]
const DEMO_LOADING_MS = 1600

export default function ButtonSheet() {
  const [submitting, setSubmitting] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const trySubmit = () => {
    setSubmitting(true)
    timer.current = setTimeout(() => setSubmitting(false), DEMO_LOADING_MS)
  }

  return (
    <DesignSection
      id="buttons"
      title="Buttons"
      intro="Press and hold any button to see the pressed state. Press Tab to see the focus ring. Medium buttons are 44 px tall for touch."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse">
          <thead>
            <tr className="text-left text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]">
              <th scope="col" className="py-2 pr-4">
                Variant
              </th>
              <th scope="col" className="py-2 pr-4">
                Medium
              </th>
              <th scope="col" className="py-2 pr-4">
                Small
              </th>
              <th scope="col" className="py-2 pr-4">
                Disabled
              </th>
              <th scope="col" className="py-2">
                Loading
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule border-t border-rule">
            {VARIANTS.map(({ variant, label }) => (
              <tr key={variant}>
                <th
                  scope="row"
                  className="py-3 pr-4 text-left font-mono text-xs font-normal text-ink-2"
                >
                  {variant}
                </th>
                <td className="py-3 pr-4">
                  <Button variant={variant}>{label}</Button>
                </td>
                <td className="py-3 pr-4">
                  <Button variant={variant} size="sm">
                    {label}
                  </Button>
                </td>
                <td className="py-3 pr-4">
                  <Button variant={variant} disabled>
                    {label}
                  </Button>
                </td>
                <td className="py-3">
                  <Button variant={variant} loading>
                    Saving
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={trySubmit} loading={submitting}>
          {submitting ? 'Submitting report' : 'Try the loading state'}
        </Button>
        <p className="text-sm text-ink-2" aria-live="polite">
          {submitting ? 'Submitting… the button is disabled until it finishes.' : ''}
        </p>
      </div>
    </DesignSection>
  )
}
