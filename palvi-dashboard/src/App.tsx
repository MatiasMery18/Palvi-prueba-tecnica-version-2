import { useState, useEffect, useCallback } from 'react'
import type { MetricsData, DatasetKey } from './types'
import {
  computeAlerts, computeFunnel, getChartSeries, getMetaMeta,
  getWindow, sumMetric, avgMetric, winRate, pctChange
} from './analytics'
import { AlertCard } from './components/AlertCard'
import { FunnelViz } from './components/FunnelViz'
import { StatCard } from './components/StatCard'
import { TrendChart } from './components/TrendChart'
import { WinRateChart } from './components/WinRateChart'

const DATASETS: DatasetKey[] = ['A', 'B', 'C', 'D']
type Theme = 'light' | 'dark'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <span style={{
        fontSize: 12, fontWeight: 700, color: 'var(--muted)',
        textTransform: 'uppercase', letterSpacing: '0.09em', whiteSpace: 'nowrap'
      }}>
        {children}
      </span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

export default function App() {
  const [data, setData] = useState<MetricsData | null>(null)
  const [activeDs, setActiveDs] = useState<DatasetKey>('A')
  const [loading, setLoading] = useState(true)
  const [animKey, setAnimKey] = useState(0)
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem('palvi-theme')
      if (stored === 'light' || stored === 'dark') return stored
      return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    fetch('/metrics.json').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('palvi-theme', theme)
    } catch { }
  }, [theme])

  const switchDataset = useCallback((ds: DatasetKey) => {
    setActiveDs(ds)
    setAnimKey(k => k + 1)
  }, [])

  if (loading || !data) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', color: 'var(--muted)', fontSize: 14, gap: 10
      }}>
        <div style={{
          width: 18, height: 18, border: '2px solid var(--border)',
          borderTopColor: 'var(--accent)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        Cargando métricas...
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  const ds = data[activeDs]
  const alerts = computeAlerts(ds)
  const funnel = computeFunnel(ds)
  const { current: c7, previous: p7 } = getWindow(ds, 7)

  const rtNow = avgMetric(c7, 'avg_response_time_min')
  const rtPrev = avgMetric(p7, 'avg_response_time_min')
  const dcNow = avgMetric(c7, 'avg_deal_cycle_days')
  const dcPrev = avgMetric(p7, 'avg_deal_cycle_days')
  const wrNow = winRate(c7)
  const wrPrev = winRate(p7)
  const staleNow = ds.days[ds.days.length - 1].metrics['stale_deals'] ?? 0
  const stalePrev = ds.days[ds.days.length - 8]?.metrics['stale_deals'] ?? 0

  const today = ds.days[ds.days.length - 1]
  const todayDate = new Date(today.date).toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long'
  })
  const todayDateCap = todayDate.charAt(0).toUpperCase() + todayDate.slice(1)

  const rtMeta = getMetaMeta(ds, 'avg_response_time_min')!
  const dcMeta = getMetaMeta(ds, 'avg_deal_cycle_days')!

  const criticalCount = alerts.filter(a => a.level === 'critical').length
  const warningCount = alerts.filter(a => a.level === 'warning').length

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 60 }}>

      {/* Header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
        boxShadow: 'var(--shadow-sm)'
      }}>
        {/* Left: logo + date */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--accent)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <span style={{ color: 'white', fontSize: 15, fontWeight: 800 }}>P</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--text)', letterSpacing: '-0.01em' }}>
              Palvi
            </span>
          </div>

          <div style={{ width: 1, height: 24, background: 'var(--border)' }} />

          <div style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 500 }}>
            {todayDateCap}
          </div>

          {/* Alert summary badge */}
          {(criticalCount > 0 || warningCount > 0) && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: criticalCount > 0 ? 'var(--red-light)' : 'var(--yellow-light)',
              border: `1px solid ${criticalCount > 0 ? 'var(--red-border)' : 'var(--yellow-border)'}`,
              borderRadius: 20, padding: '3px 10px',
              fontSize: 13, fontWeight: 650,
              color: criticalCount > 0 ? 'var(--red)' : 'var(--yellow)'
            }}>
              {criticalCount > 0 ? `⚠ ${criticalCount} urgente${criticalCount > 1 ? 's' : ''}` : `○ ${warningCount} aviso${warningCount > 1 ? 's' : ''}`}
            </div>
          )}
        </div>

        {/* Right: dataset selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '7px 10px',
              fontSize: 13,
              fontWeight: 700,
              color: 'var(--text)',
              cursor: 'pointer',
              boxShadow: 'none'
            }}
          >
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>
              {theme === 'dark' ? '☾' : '☀'}
            </span>
            {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          </button>

          <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 500 }}>Dataset</span>
          <div style={{
            display: 'flex', gap: 4,
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: 10, padding: 4
          }}>
            {DATASETS.map(d => (
              <button key={d} onClick={() => switchDataset(d)} style={{
                background: activeDs === d ? 'var(--surface)' : 'transparent',
                color: activeDs === d ? 'var(--accent)' : 'var(--muted)',
                border: activeDs === d ? '1px solid var(--border)' : '1px solid transparent',
                borderRadius: 7, padding: '5px 14px',
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: activeDs === d ? 'var(--shadow-sm)' : 'none'
              }}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <main key={animKey} style={{ maxWidth: 1120, margin: '0 auto', padding: '32px 32px 0' }}>

        {/* Foco */}
        <section style={{ marginBottom: 36 }}>
          <SectionTitle>Foco de hoy</SectionTitle>
          {alerts.length === 0 ? (
            <div style={{
              background: 'var(--green-light)', border: '1px solid var(--green-border)',
              borderRadius: 12, padding: '14px 18px',
              fontSize: 13, color: 'var(--green)', fontWeight: 600
            }}>
              ✓ Sin alertas — todos los indicadores dentro de rango normal.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {alerts.map((a, i) => <AlertCard key={i} alert={a} index={i} />)}
            </div>
          )}
        </section>

        {/* KPIs */}
        <section style={{ marginBottom: 36 }}>
          <SectionTitle>KPIs — últimos 7 días</SectionTitle>
          <div className="fade-up fade-up-2" style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12
          }}>
            <StatCard label="Win Rate" value={wrNow != null ? `${(wrNow * 100).toFixed(1)}%` : '—'} delta={pctChange(wrNow, wrPrev)} direction="higher_is_better" />
            <StatCard label="Tiempo de respuesta" value={rtNow != null ? rtNow.toFixed(0) : '—'} unit="min" delta={pctChange(rtNow, rtPrev)} direction="lower_is_better" />
            <StatCard label="Ciclo de deal" value={dcNow != null ? dcNow.toFixed(0) : '—'} unit="días" delta={pctChange(dcNow, dcPrev)} direction="lower_is_better" />
            <StatCard label="Deals estancados" value={String(staleNow)} delta={pctChange(staleNow, stalePrev)} direction="lower_is_better" />
            <StatCard label="Deals ganados" value={String(sumMetric(c7, 'deals_won'))} delta={pctChange(sumMetric(c7, 'deals_won'), sumMetric(p7, 'deals_won'))} direction="higher_is_better" />
            <StatCard label="Leads creados" value={String(sumMetric(c7, 'leads_created'))} delta={pctChange(sumMetric(c7, 'leads_created'), sumMetric(p7, 'leads_created'))} direction="higher_is_better" />
          </div>
        </section>

        {/* Funnel */}
        <section style={{ marginBottom: 36 }}>
          <SectionTitle>Embudo de ventas — últimos 7 días</SectionTitle>
          <div className="fade-up fade-up-3" style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 12, padding: '22px 26px'
          }}>
            <FunnelViz steps={funnel} />
          </div>
        </section>

        {/* Tendencias */}
        <section style={{ marginBottom: 36 }}>
          <SectionTitle>Tendencias — últimos 30 días</SectionTitle>
          <div className="fade-up fade-up-4" style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12
          }}>
            <WinRateChart data={ds} />
            <TrendChart data={getChartSeries(ds, 'avg_response_time_min', 30)} label={rtMeta.label} unit={rtMeta.unit} direction={rtMeta.direction} />
            <TrendChart data={getChartSeries(ds, 'avg_deal_cycle_days', 30)} label={dcMeta.label} unit={dcMeta.unit} direction={dcMeta.direction} />
            <TrendChart data={getChartSeries(ds, 'stale_deals', 30)} label="Deals estancados" unit="deals" direction="lower_is_better" color="var(--yellow)" />
          </div>
        </section>

        {/* Soporte */}
        <section style={{ marginBottom: 36 }}>
          <SectionTitle>Soporte al cliente — últimos 30 días</SectionTitle>
          <div className="fade-up fade-up-5" style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12
          }}>
            <TrendChart data={getChartSeries(ds, 'support_tickets_opened', 30)} label="Tickets abiertos por día" unit="tickets" direction="lower_is_better" color="var(--yellow)" />
            <TrendChart data={getChartSeries(ds, 'support_avg_resolution_hours', 30)} label="Tiempo de resolución" unit="horas" direction="lower_is_better" color="var(--yellow)" />
          </div>
        </section>

      </main>
    </div>
  )
}
