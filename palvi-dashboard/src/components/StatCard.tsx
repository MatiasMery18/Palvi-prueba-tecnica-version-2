interface Props {
  label: string
  value: string
  unit?: string
  delta?: number | null
  direction?: 'higher_is_better' | 'lower_is_better'
}

export function StatCard({ label, value, unit, delta, direction }: Props) {
  let deltaColor = 'var(--muted)'
  let deltaBg = 'var(--surface2)'
  let deltaSymbol = ''

  if (delta != null && delta !== 0) {
    const positive = delta > 0
    const good = direction === 'higher_is_better' ? positive : !positive
    deltaColor = good ? 'var(--green)' : 'var(--red)'
    deltaBg = good ? 'var(--green-light)' : 'var(--red-light)'
    deltaSymbol = positive ? '↑' : '↓'
  }

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      <div style={{
        fontSize: 12,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        fontWeight: 600,
      }}>
        {label}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
        <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1, color: 'var(--text)' }}>
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: 14, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
            {unit}
          </span>
        )}
      </div>

      {delta != null && (
        <div style={{
          display: 'inline-flex',
          alignSelf: 'flex-start',
          alignItems: 'center',
          gap: 4,
          background: deltaBg,
          color: deltaColor,
          borderRadius: 6,
          padding: '3px 8px',
          fontSize: 13,
          fontWeight: 600,
          fontFamily: 'var(--mono)',
        }}>
          {deltaSymbol}{Math.abs(delta * 100).toFixed(1)}% vs sem. ant.
        </div>
      )}
    </div>
  )
}
