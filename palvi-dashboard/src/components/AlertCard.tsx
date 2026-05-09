import type { Alert } from '../types'

const config = {
  critical: {
    icon: '⚠',
    color: 'var(--red)',
    bg: 'var(--red-light)',
    border: 'var(--red-border)',
    label: 'Urgente'
  },
  warning: {
    icon: '○',
    color: 'var(--yellow)',
    bg: 'var(--yellow-light)',
    border: 'var(--yellow-border)',
    label: 'Atención'
  },
  good: {
    icon: '✓',
    color: 'var(--green)',
    bg: 'var(--green-light)',
    border: 'var(--green-border)',
    label: 'Positivo'
  },
}

interface Props { alert: Alert; index: number }

export function AlertCard({ alert, index }: Props) {
  const c = config[alert.level]
  return (
    <div
      className={`fade-up fade-up-${index + 1}`}
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 12,
        padding: '14px 18px',
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
      }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: 'var(--surface)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 15, color: c.color, flexShrink: 0,
        boxShadow: 'var(--shadow-sm)'
      }}>
        {c.icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{
            fontSize: 11, fontWeight: 800, color: c.color,
            textTransform: 'uppercase', letterSpacing: '0.08em'
          }}>
            {c.label}
          </span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)', marginBottom: 3 }}>
          {alert.title}
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.55 }}>
          {alert.detail}
        </div>
      </div>
    </div>
  )
}
