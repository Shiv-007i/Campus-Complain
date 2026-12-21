// Newsreader is loaded only here, as the alternative heading face for decision D-008.
import '@fontsource-variable/newsreader'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const SMALL_CAPS =
  'text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]'

// README §14.3 scale in rem. Large steps use the display face, small steps the UI face.
const DISPLAY_STEPS = [
  { rem: '3', className: 'text-[3rem]', sample: 'Report clearly.' },
  { rem: '2.25', className: 'text-[2.25rem]', sample: 'Ceiling fan in C-204 grinding' },
  { rem: '1.75', className: 'text-[1.75rem]', sample: 'Needs your attention' },
  { rem: '1.375', className: 'text-[1.375rem]', sample: 'Status timeline' },
]
const TEXT_STEPS = [
  {
    rem: '1.125',
    className: 'text-[1.125rem]',
    sample: 'A coordinator will verify this within 24 h.',
  },
  {
    rem: '1',
    className: 'text-base',
    sample: 'The third ceiling fan from the door makes a loud grinding noise and wobbles badly.',
  },
  { rem: '0.875', className: 'text-sm', sample: 'Assigned to Ravi Kumar (Electrician).' },
  { rem: '0.75', className: 'text-xs', sample: 'Photos: JPG, PNG or WebP, up to 5 MB each.' },
]

export default function TypeSpecimen() {
  return (
    <DesignSection
      id="type"
      title="Typography"
      intro="Fraunces (with its optical-size axis) for headings and counts, Public Sans for interface and body text, IBM Plex Mono for codes and times. All fonts are self-hosted."
    >
      <div className="flex flex-col divide-y divide-rule border-y border-rule">
        {DISPLAY_STEPS.map((step) => (
          <div
            key={step.rem}
            className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <span className="w-20 shrink-0 font-mono text-xs text-ink-2">{step.rem} rem</span>
            <span
              className={`font-display leading-[1.15] font-semibold tracking-[-0.01em] text-ink ${step.className}`}
            >
              {step.sample}
            </span>
          </div>
        ))}
        {TEXT_STEPS.map((step) => (
          <div
            key={step.rem}
            className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <span className="w-20 shrink-0 font-mono text-xs text-ink-2">{step.rem} rem</span>
            <span className={`text-ink ${step.className}`}>{step.sample}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div>
          <p className={SMALL_CAPS}>Heading face A · Fraunces (recommended)</p>
          <p className="mt-2 font-display text-[2.25rem] leading-[1.15] font-semibold tracking-[-0.01em] text-ink">
            Overdue by 2 d 4 h
          </p>
        </div>
        <div>
          <p className={SMALL_CAPS}>Heading face B · Newsreader</p>
          <p className="mt-2 font-['Newsreader_Variable'] text-[2.25rem] leading-[1.15] font-semibold tracking-[-0.01em] text-ink">
            Overdue by 2 d 4 h
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <p className={SMALL_CAPS}>Section label in small caps</p>
        <p className="font-mono text-sm text-ink">
          CF-2026-0118 · 2599900000001 · 21 Dec 2026, 9:40 pm
        </p>
      </div>
    </DesignSection>
  )
}
