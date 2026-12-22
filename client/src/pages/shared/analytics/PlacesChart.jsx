import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const ROW_HEIGHT = 36

/** Reports per place: one hue, each bar labelled with its number (P4-03). */
export default function PlacesChart({ rows, label }) {
  if (rows.length === 0) return <p className="text-ink-2">No reports in this period.</p>
  const height = rows.length * ROW_HEIGHT
  return (
    <>
      <div style={{ height }} aria-hidden="true">
        <ResponsiveContainer initialDimension={{ width: 480, height }}>
          <BarChart
            layout="vertical"
            data={rows}
            margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={150}
              interval={0}
              tick={{ fill: 'var(--color-ink)', fontSize: 13 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--color-rule-strong)' }}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-surface-2)' }}
              formatter={(value) => [value, 'Reported']}
              separator=": "
              itemStyle={{ color: 'var(--color-ink-2)' }}
              contentStyle={{ borderColor: 'var(--color-rule)', borderRadius: 11, fontSize: 14 }}
            />
            <Bar
              dataKey="count"
              fill="var(--color-status-verified)"
              barSize={12}
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="count"
                position="right"
                fill="var(--color-ink)"
                fontSize={13}
                fontFamily="var(--font-mono)"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* The same numbers for screen readers. */}
      <ul className="sr-only" aria-label={label}>
        {rows.map((row) => (
          <li key={row.name}>
            {row.name}: {row.count}
          </li>
        ))}
      </ul>
    </>
  )
}
