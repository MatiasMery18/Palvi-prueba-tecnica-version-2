import type { FunnelStep } from '../types'

interface Props { steps: FunnelStep[] }

export function FunnelViz({ steps }: Props) {
  const maxVal = steps[0]?.value || 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {steps.map((step, i) => {
        const width = Math.max(8, (step.value / maxVal) * 100)
        const prevWidth = Math.max(8, (step.prevValue / maxVal) * 100)
        const convDiff = step.conversionFrom != null && step.prevConversionFrom != null
          ? step.conversionFrom - step.prevConversionFrom : null
        const convGood = convDiff != null ? convDiff >= 0 : null

        return (
          <div key={step.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{
                  width: 22, height: 22, borderRadius: 6,
                  background: 'var(--accent-light)', color: 'var(--accent)',
                  fontSize: 11, fontWeight: 700, fontFamily: 'var(--mono)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--text)' }}>{step.label}</span>
                {step.conversionFrom != null && (
                  <span style={{
                    fontSize: 12, fontFamily: 'var(--mono)', fontWeight: 600,
                    color: convGood ? 'var(--green)' : 'var(--red)',
                    background: convGood ? 'var(--green-light)' : 'var(--red-light)',
                    padding: '2px 7px', borderRadius: 5
                  }}>
                    {(step.conversionFrom * 100).toFixed(1)}% conv {convDiff != null && convDiff !== 0 ? (convDiff > 0 ? '↑' : '↓') : ''}
                  </span>
                )}
              </div>
              <span style={{ fontSize: 16, fontWeight: 800, fontFamily: 'var(--mono)', color: 'var(--text)' }}>
                {step.value.toLocaleString()}
              </span>
            </div>

            <div style={{ position: 'relative', height: 10, background: 'var(--surface2)', borderRadius: 6, overflow: 'hidden' }}>
              {/* prev week */}
              <div style={{
                position: 'absolute', height: '100%', width: `${prevWidth}%`,
                background: 'var(--border)', borderRadius: 6, transition: 'width 0.5s ease'
              }} />
              {/* current */}
              <div style={{
                position: 'absolute', height: '100%', width: `${width}%`,
                background: 'var(--accent)', borderRadius: 6, transition: 'width 0.5s ease',
                opacity: 0.85
              }} />
            </div>
          </div>
        )
      })}

      <div style={{ display: 'flex', gap: 18, marginTop: 4 }}>
        {[['var(--accent)', 'Esta semana'], ['var(--border)', 'Semana anterior']].map(([color, label]) => (
          <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 4, background: color as string, borderRadius: 2 }} />
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
