import type { DatasetData, Alert, FunnelStep, MetricMeta } from './types'

export function getWindow(data: DatasetData, days: number) {
  const all = data.days
  const current = all.slice(-days)
  const previous = all.slice(-days * 2, -days)
  return { current, previous, all }
}

export function sumMetric(days: DatasetData['days'], key: string): number {
  return days.reduce((acc, d) => acc + (d.metrics[key] ?? 0), 0)
}

export function avgMetric(days: DatasetData['days'], key: string): number | null {
  const vals = days.map(d => d.metrics[key]).filter((v): v is number => v != null)
  if (!vals.length) return null
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

export function winRate(days: DatasetData['days']): number | null {
  const won = sumMetric(days, 'deals_won')
  const lost = sumMetric(days, 'deals_lost')
  if (won + lost === 0) return null
  return won / (won + lost)
}

export function pctChange(current: number | null, prev: number | null): number | null {
  if (current == null || prev == null || prev === 0) return null
  return (current - prev) / prev
}

export function computeAlerts(data: DatasetData, windowDays = 7): Alert[] {
  const { current, previous } = getWindow(data, windowDays)
  const alerts: Alert[] = []

  // Response time alert
  const rtCurrent = avgMetric(current, 'avg_response_time_min')
  const rtPrev = avgMetric(previous, 'avg_response_time_min')
  if (rtCurrent != null) {
    if (rtCurrent > 60) {
      alerts.push({
        level: 'critical',
        title: `Tiempo de respuesta crítico: ${rtCurrent.toFixed(0)} min`,
        detail: 'Supera 60 min. En B2B, cada hora sin respuesta reduce conversión hasta un 10×.',
        metric: 'avg_response_time_min'
      })
    } else if (rtPrev != null && rtCurrent > rtPrev * 1.2) {
      alerts.push({
        level: 'warning',
        title: `Tiempo de respuesta subió ${((rtCurrent/rtPrev - 1)*100).toFixed(0)}%`,
        detail: `De ${rtPrev.toFixed(0)} a ${rtCurrent.toFixed(0)} min esta semana.`,
        metric: 'avg_response_time_min'
      })
    }
  }

  // Win rate alert
  const wrCurrent = winRate(current)
  const wrPrev = winRate(previous)
  if (wrCurrent != null && wrPrev != null) {
    const diff = wrCurrent - wrPrev
    if (diff < -0.1) {
      alerts.push({
        level: 'critical',
        title: `Win rate cayó ${(Math.abs(diff) * 100).toFixed(0)} puntos`,
        detail: `De ${(wrPrev * 100).toFixed(0)}% a ${(wrCurrent * 100).toFixed(0)}% esta semana.`,
        metric: 'deals_won'
      })
    } else if (diff > 0.1) {
      alerts.push({
        level: 'good',
        title: `Win rate subió ${(diff * 100).toFixed(0)} puntos`,
        detail: `De ${(wrPrev * 100).toFixed(0)}% a ${(wrCurrent * 100).toFixed(0)}% esta semana. Buen momento para analizar qué está funcionando.`,
        metric: 'deals_won'
      })
    }
  }

  // Stale deals
  const lastDay = data.days[data.days.length - 1]
  const stale = lastDay.metrics['stale_deals'] ?? 0
  const staleValues = data.days.slice(-30).map(d => d.metrics['stale_deals'] ?? 0)
  const staleMax = Math.max(...staleValues)
  if (stale > 0 && stale === staleMax) {
    alerts.push({
      level: 'warning',
      title: `${stale} deals estancados — máximo del mes`,
      detail: 'Deals sin movimiento hace más de 60 días. Revisarlos puede liberar pipeline bloqueado.',
      metric: 'stale_deals'
    })
  } else if (stale > 100) {
    alerts.push({
      level: 'warning',
      title: `${stale} deals estancados`,
      detail: 'Deals sin movimiento hace más de 60 días. Requieren atención.',
      metric: 'stale_deals'
    })
  }

  // Lead to deal conversion
  const leads = sumMetric(current, 'leads_created')
  const deals = sumMetric(current, 'deals_created')
  const leadsPrev = sumMetric(previous, 'leads_created')
  const dealsPrev = sumMetric(previous, 'deals_created')
  const convNow = leads > 0 ? deals / leads : null
  const convPrev = leadsPrev > 0 ? dealsPrev / leadsPrev : null
  if (convNow != null && convPrev != null && convNow < convPrev * 0.8) {
    alerts.push({
      level: 'warning',
      title: 'Conversión lead → deal cayó',
      detail: `De ${(convPrev * 100).toFixed(1)}% a ${(convNow * 100).toFixed(1)}%. Los leads no están avanzando al pipeline.`,
      metric: 'leads_created'
    })
  }

  // Support resolution time
  const suppRes = avgMetric(current, 'support_avg_resolution_hours')
  const suppResPrev = avgMetric(previous, 'support_avg_resolution_hours')
  if (suppRes != null && suppResPrev != null && suppRes > suppResPrev * 1.3) {
    alerts.push({
      level: 'warning',
      title: `Soporte más lento: ${suppRes.toFixed(1)}h promedio`,
      detail: `Subió ${((suppRes/suppResPrev - 1)*100).toFixed(0)}% vs semana anterior. Puede impactar retención.`,
      metric: 'support_avg_resolution_hours'
    })
  }

  // Good: win rate is strong
  if (wrCurrent != null && wrCurrent > 0.5 && (alerts.length === 0 || !alerts.find(a => a.metric === 'deals_won'))) {
    alerts.push({
      level: 'good',
      title: `Win rate ${(wrCurrent * 100).toFixed(0)}% esta semana`,
      detail: 'Por encima del 50%. El equipo está cerrando bien.',
      metric: 'deals_won'
    })
  }

  // Sort: critical first, then warning, then good
  const order = { critical: 0, warning: 1, good: 2 }
  return alerts.sort((a, b) => order[a.level] - order[b.level]).slice(0, 4)
}

export function computeFunnel(data: DatasetData, windowDays = 7): FunnelStep[] {
  const { current, previous } = getWindow(data, windowDays)

  const traffic = sumMetric(current, 'traffic')
  const leads = sumMetric(current, 'leads_created')
  const qualified = sumMetric(current, 'leads_qualified')
  const deals = sumMetric(current, 'deals_created')
  const won = sumMetric(current, 'deals_won')

  const trafficP = sumMetric(previous, 'traffic')
  const leadsP = sumMetric(previous, 'leads_created')
  const qualifiedP = sumMetric(previous, 'leads_qualified')
  const dealsP = sumMetric(previous, 'deals_created')
  const wonP = sumMetric(previous, 'deals_won')

  return [
    { label: 'Tráfico', value: traffic, prevValue: trafficP },
    {
      label: 'Leads',
      value: leads,
      prevValue: leadsP,
      conversionFrom: traffic > 0 ? leads / traffic : 0,
      prevConversionFrom: trafficP > 0 ? leadsP / trafficP : 0
    },
    {
      label: 'Calificados',
      value: qualified,
      prevValue: qualifiedP,
      conversionFrom: leads > 0 ? qualified / leads : 0,
      prevConversionFrom: leadsP > 0 ? qualifiedP / leadsP : 0
    },
    {
      label: 'Deals',
      value: deals,
      prevValue: dealsP,
      conversionFrom: qualified > 0 ? deals / qualified : 0,
      prevConversionFrom: qualifiedP > 0 ? dealsP / qualifiedP : 0
    },
    {
      label: 'Ganados',
      value: won,
      prevValue: wonP,
      conversionFrom: deals > 0 ? won / deals : 0,
      prevConversionFrom: dealsP > 0 ? wonP / dealsP : 0
    }
  ]
}

export function getChartSeries(data: DatasetData, key: string, days = 30) {
  return data.days.slice(-days).map(d => ({
    date: d.date.slice(5), // MM-DD
    value: d.metrics[key] ?? null
  }))
}

export function getMetaMeta(data: DatasetData, key: string): MetricMeta | undefined {
  return data.metadata.metrics.find(m => m.key === key)
}
