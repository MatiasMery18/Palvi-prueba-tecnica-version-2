import { LineChart, Line, ResponsiveContainer, Tooltip, ReferenceLine, YAxis } from 'recharts'

interface Props {
  data: { date: string; value: number | null }[]
  color?: string
  label: string
  unit: string
  direction: 'higher_is_better' | 'lower_is_better'
}

function CustomTooltip({ active, payload, label, unit }: any) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '8px 12px', fontSize: 13,
      boxShadow: 'var(--shadow-md)'
    }}>
      <div style={{ color: 'var(--muted)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontWeight: 700, color: 'var(--text)' }}>
        {payload[0].value != null ? `${Number(payload[0].value).toFixed(1)} ${unit}` : 'sin datos'}
      </div>
    </div>
  )
}

export function TrendChart({ data, color, label, unit, direction }: Props) {
  const vals = data.map(d => d.value).filter((v): v is number => v != null)
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
  const last = vals[vals.length - 1]
  const trending = last != null && avg != null ? last > avg : null
  const trendGood = direction === 'higher_is_better' ? trending : trending === null ? null : !trending

  const lineColor = color ?? (trendGood == null ? 'var(--accent)' : trendGood ? 'var(--green)' : 'var(--red)')

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '18px 20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600, marginBottom: 6 }}>
            {label}
          </div>
          {last != null && (
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)' }}>
              {last % 1 === 0 ? last.toFixed(0) : last.toFixed(1)}
              <span style={{ fontSize: 14, color: 'var(--muted)', marginLeft: 6 }}>{unit}</span>
            </div>
          )}
        </div>
        {trendGood != null && (
          <span style={{
            fontSize: 12, padding: '3px 9px', borderRadius: 20, fontWeight: 600,
            background: trendGood ? 'var(--green-light)' : 'var(--red-light)',
            color: trendGood ? 'var(--green)' : 'var(--red)',
            border: `1px solid ${trendGood ? 'var(--green-border)' : 'var(--red-border)'}`
          }}>
            {trendGood ? '↗ subiendo' : '↘ bajando'}
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={72}>
        <LineChart data={data} margin={{ top: 2, right: 2, left: 0, bottom: 0 }}>
          <YAxis domain={['auto', 'auto']} hide />
          {avg != null && <ReferenceLine y={avg} stroke="var(--border)" strokeDasharray="4 3" />}
          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Line type="monotone" dataKey="value" stroke={lineColor} strokeWidth={2.5}
            dot={false} connectNulls={false} activeDot={{ r: 4, fill: lineColor, stroke: 'var(--surface)', strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
        Últimos 30 días — línea punteada = promedio
      </div>
    </div>
  )
}
