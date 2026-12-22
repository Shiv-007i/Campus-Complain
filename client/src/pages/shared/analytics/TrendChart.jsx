import { format, parseISO } from 'date-fns'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const SERIES = [
  { key: 'reported', label: 'Reported', color: 'var(--color-status-verified)' },
  { key: 'resolved', label: 'Resolved', color: 'var(--color-status-resolved)' },
]
const HEIGHT = 256
const TICK = { fill: 'var(--color-ink-2)', fontSize: 12 }
const shortDay = (iso) => format(parseISO(iso), 'd MMM')
const periodLabel = (point) =>
  point.from === point.to ? shortDay(point.to) : `${shortDay(point.from)} to ${shortDay(point.to)}`

const Key = ({ color }) => (
  <span aria-hidden="true" className="h-0.5 w-4" style={{ background: color }} />
)

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-sm border border-rule bg-surface px-3 py-2 text-sm shadow-popover">
      <p className="font-medium text-ink">{periodLabel(point)}</p>
      {SERIES.map(({ key, label, color }) => (
        <p key={key} className="flex items-center gap-2 text-ink-2">
          <Key color={color} />
          {label} <span className="ml-auto pl-4 font-mono text-ink">{point[key]}</span>
        </p>
      ))}
    </div>
  )
}

/** Issues reported and resolved over time, with the same numbers as a table (P4-03). */
export default function TrendChart({ points }) {
  return (
    <div>
      <ul className="mb-3 flex gap-5 text-sm text-ink-2">
        {SERIES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2">
            <Key color={color} />
            {label}
          </li>
        ))}
      </ul>
      <div
        role="img"
        aria-label="Line chart of issues reported and resolved. The numbers are in the table below."
        style={{ height: HEIGHT }}
      >
        <ResponsiveContainer initialDimension={{ width: 600, height: HEIGHT }}>
          <LineChart
            data={points}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid vertical={false} stroke="var(--color-rule)" />
            <XAxis
              dataKey="to"
              tickFormatter={shortDay}
              tick={TICK}
              tickLine={false}
              axisLine={{ stroke: 'var(--color-rule-strong)' }}
              minTickGap={32}
            />
            <YAxis allowDecimals={false} width={28} tick={TICK} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--color-rule-strong)' }} />
            {SERIES.map(({ key, label, color }) => (
              <Line
                key={key}
                dataKey={key}
                name={label}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: 'var(--color-paper)', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 text-accent">Show the numbers</summary>
        <table className="w-full max-w-md border-t border-rule">
          <thead>
            <tr>
              <th className="label-caps py-2 text-left">Period</th>
              <th className="label-caps py-2 text-right">Reported</th>
              <th className="label-caps py-2 text-right">Resolved</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.to} className="border-t border-rule">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {periodLabel(point)}
                </th>
                <td className="py-1.5 text-right font-mono">{point.reported}</td>
                <td className="py-1.5 text-right font-mono">{point.resolved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
