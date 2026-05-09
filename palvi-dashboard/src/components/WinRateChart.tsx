import { AreaChart, Area, ResponsiveContainer, Tooltip, ReferenceLine, YAxis, XAxis } from 'recharts'
import type { DatasetData } from '../types'
import { winRate } from '../analytics'

interface Props { data: DatasetData; days?: number }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length || payload[0].value == null) return null
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '8px 12px', fontSize: 13,
      boxShadow: 'var(--shadow-md)'
    }}>
      <div style={{ color: 'var(--muted)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontWeight: 700, color: 'var(--text)' }}>{(payload[0].value * 100).toFixed(1)}% win rate</div>
    </div>
  )
}

export function WinRateChart({ data, days = 60 }: Props) {
  const rolling = data.days.slice(-days).map((d, i) => {
    const start = Math.max(0, i - 6)
    const slice = data.days.slice(data.days.length - days + start, data.days.length - days + i + 1)
    return { date: d.date.slice(5), value: winRate(slice) }
  })

  const lastWr = rolling[rolling.length - 1]?.value
  const avgWr = rolling.map(r => r.value).filter((v): v is number => v != null)
    .reduce((a, b, _i, ar) => a + b / ar.length, 0)
  const isGood = lastWr != null && lastWr > 0.4

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '18px 20px', gridColumn: 'span 2'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600, marginBottom: 6 }}>
            Win Rate — rolling 7 días
          </div>
          {lastWr != null && (
            <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--text)' }}>
              {(lastWr * 100).toFixed(1)}%
              <span style={{ fontSize: 14, color: 'var(--muted)', marginLeft: 10, fontWeight: 500 }}>
                promedio del período: {(avgWr * 100).toFixed(1)}%
              </span>
            </div>
          )}
        </div>
        {lastWr != null && (
          <span style={{
            fontSize: 12, padding: '4px 11px', borderRadius: 20, fontWeight: 600,
            background: isGood ? 'var(--green-light)' : 'var(--red-light)',
            color: isGood ? 'var(--green)' : 'var(--red)',
            border: `1px solid ${isGood ? 'var(--green-border)' : 'var(--red-border)'}`
          }}>
            {isGood ? '✓ por encima del 40%' : '⚠ bajo el 40%'}
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={90}>
        <AreaChart data={rolling} margin={{ top: 4, right: 2, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="wrGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={isGood ? 'var(--green)' : 'var(--red)'} stopOpacity={0.14} />
              <stop offset="95%" stopColor={isGood ? 'var(--green)' : 'var(--red)'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis domain={[0, 1]} hide />
          <XAxis dataKey="date" hide />
          <ReferenceLine y={0.5} stroke="var(--border)" strokeDasharray="4 4" />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="value"
            stroke={isGood ? 'var(--green)' : 'var(--red)'} strokeWidth={2.5}
            fill="url(#wrGrad)" dot={false} connectNulls={false}
            activeDot={{ r: 4, fill: isGood ? 'var(--green)' : 'var(--red)', stroke: 'var(--surface)', strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
        Últimos 60 días — línea punteada = 50%
      </div>
    </div>
  )
}
