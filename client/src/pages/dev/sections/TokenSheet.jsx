import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { AA, contrastRatio } from '@/pages/dev/contrast.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const COLOR_TOKENS = [
  'paper',
  'surface',
  'surface-2',
  'rule',
  'rule-strong',
  'ink',
  'ink-2',
  'ink-3',
  'accent',
  'accent-ink',
  'danger',
  'warning',
  'status-reported',
  'status-verified',
  'status-assigned',
  'status-in-progress',
  'status-resolved',
  'status-closed',
]
const TEXT_COLORS = ['ink', 'ink-2', 'ink-3', 'accent', 'danger', 'warning']
const BACKGROUNDS = ['paper', 'surface', 'surface-2']
// [foreground, background, minimum, where it is used]
const OTHER_PAIRS = [
  ['accent-ink', 'accent', AA.TEXT, 'Primary button text'],
  ['accent-ink', 'danger', AA.TEXT, 'Danger button text'],
  ['rule-strong', 'surface', AA.UI, 'Form control border'],
  ['rule-strong', 'surface-2', AA.UI, 'Form control border on panels'],
  ['status-reported', 'surface', AA.UI, 'Status marker'],
  ['status-in-progress', 'surface', AA.UI, 'Status marker'],
  ['status-resolved', 'surface', AA.UI, 'Status marker'],
  ['status-closed', 'surface', AA.UI, 'Status marker'],
]

const tokenVar = (name) => `var(--color-${name})`

/** Reads the live token values from theme.css, so the ratios are measured, not copied. */
function readTokens() {
  const styles = getComputedStyle(document.documentElement)
  return Object.fromEntries(
    COLOR_TOKENS.map((name) => [name, styles.getPropertyValue(`--color-${name}`).trim()]),
  )
}

function Verdict({ ratio, minimum }) {
  const pass = ratio >= minimum
  const Icon = pass ? Check : X
  return (
    <span className={pass ? 'text-ink' : 'font-semibold text-danger'}>
      <Icon aria-hidden="true" className="mr-1 inline size-3.5" />
      {ratio.toFixed(2)}:1 {pass ? 'Pass' : 'Fail'}
    </span>
  )
}

export default function TokenSheet() {
  const [tokens] = useState(readTokens)
  const cellClass = 'border border-rule px-3 py-2 text-left font-mono text-xs'

  return (
    <DesignSection
      id="tokens"
      title="Colour tokens"
      intro="Every value below is read from theme.css at runtime and measured against WCAG AA: 4.5:1 for text, 3:1 for UI marks and borders. ink-3 was darkened from #7a766d, which failed on paper."
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {COLOR_TOKENS.map((name) => (
          <li key={name} className="border border-rule bg-surface">
            <div
              className="h-14 border-b border-rule"
              style={{ backgroundColor: tokenVar(name) }}
            />
            <p className="px-2 pt-1.5 text-sm font-medium text-ink">{name}</p>
            <p className="px-2 pb-2 font-mono text-xs text-ink-2">{tokens[name]}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 mb-3 text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]">
        Text on backgrounds (needs 4.5:1)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse bg-surface">
          <thead>
            <tr>
              <th scope="col" className={cellClass}>
                Text
              </th>
              {BACKGROUNDS.map((bg) => (
                <th key={bg} scope="col" className={cellClass}>
                  on {bg}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TEXT_COLORS.map((fg) => (
              <tr key={fg}>
                <th scope="row" className={cellClass}>
                  {fg}
                </th>
                {BACKGROUNDS.map((bg) => (
                  <td
                    key={bg}
                    className={cellClass}
                    style={{ backgroundColor: tokenVar(bg), color: tokenVar(fg) }}
                  >
                    <span className="mr-2 font-sans text-base">Aa</span>
                    <Verdict ratio={contrastRatio(tokens[fg], tokens[bg])} minimum={AA.TEXT} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-8 mb-3 text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]">
        Buttons, borders and markers
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {OTHER_PAIRS.map(([fg, bg, minimum, use]) => (
          <li
            key={`${fg}-${bg}`}
            className="flex items-center gap-3 border border-rule bg-surface p-2 text-sm"
          >
            <span
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm border-2 font-semibold"
              style={{
                backgroundColor: tokenVar(bg),
                color: tokenVar(fg),
                borderColor: tokenVar(fg),
              }}
              aria-hidden="true"
            >
              Aa
            </span>
            <span className="flex-1 text-ink-2">
              <span className="font-mono text-xs text-ink">
                {fg} / {bg}
              </span>
              <br />
              {use}
            </span>
            <span className="font-mono text-xs">
              <Verdict ratio={contrastRatio(tokens[fg], tokens[bg])} minimum={minimum} />
            </span>
          </li>
        ))}
      </ul>
    </DesignSection>
  )
}
