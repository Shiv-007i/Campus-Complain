import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

// README §14.3 scale, by token. Heading sizes use the display face, the rest the UI face.
const DISPLAY_STEPS = [
  { token: 'text-4xl', rem: '3', sample: 'Report clearly.' },
  { token: 'text-3xl', rem: '2.25', sample: 'Ceiling fan in C-204 grinding' },
  { token: 'text-2xl', rem: '1.75', sample: 'Needs your attention' },
  { token: 'text-xl', rem: '1.375', sample: 'Status timeline' },
]
const TEXT_STEPS = [
  { token: 'text-lg', rem: '1.125', sample: 'A coordinator will verify this within 24 h.' },
  {
    token: 'text-base',
    rem: '1',
    sample: 'The third ceiling fan from the door makes a loud grinding noise and wobbles badly.',
  },
  { token: 'text-sm', rem: '0.875', sample: 'Assigned to Ravi Kumar (Electrician).' },
  { token: 'text-xs', rem: '0.75', sample: 'Photos: JPG, PNG or WebP, up to 5 MB each.' },
]

function Step({ token, rem, children }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6">
      <span className="w-36 shrink-0 font-mono text-xs text-ink-2">
        {token} · {rem} rem
      </span>
      {children}
    </div>
  )
}

export default function TypeSpecimen() {
  return (
    <DesignSection
      id="type"
      title="Typography"
      intro="Fraunces (with its optical-size axis) for headings and counts, Public Sans for interface and body text, IBM Plex Mono for codes and times. All fonts are self-hosted. Heading sizes carry their own line height and tracking."
    >
      <div className="flex flex-col divide-y divide-rule border-y border-rule">
        {DISPLAY_STEPS.map((step) => (
          <Step key={step.token} {...step}>
            <span className={`font-display font-semibold text-ink ${step.token}`}>
              {step.sample}
            </span>
          </Step>
        ))}
        {TEXT_STEPS.map((step) => (
          <Step key={step.token} {...step}>
            <span className={`text-ink ${step.token}`}>{step.sample}</span>
          </Step>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <p className="label-caps">label-caps · section labels and table headers</p>
        <p className="font-mono text-sm text-ink">
          CF-2026-0118 · 2599900000001 · 21 Dec 2026, 9:40 pm
        </p>
      </div>
    </DesignSection>
  )
}
