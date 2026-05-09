export interface MetricMeta {
  key: string
  label: string
  unit: string
  direction: 'higher_is_better' | 'lower_is_better'
  description: string
}

export interface DayData {
  date: string
  metrics: Record<string, number | null>
}

export interface DatasetData {
  metadata: {
    start_date: string
    end_date: string
    days: number
    metrics: MetricMeta[]
  }
  days: DayData[]
}

export type DatasetKey = 'A' | 'B' | 'C' | 'D'
export type MetricsData = Record<DatasetKey, DatasetData>

export interface Alert {
  level: 'critical' | 'warning' | 'good'
  title: string
  detail: string
  metric: string
}

export interface FunnelStep {
  label: string
  value: number
  prevValue: number
  conversionFrom?: number
  prevConversionFrom?: number
}
