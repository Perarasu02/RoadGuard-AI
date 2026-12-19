const VEHICLE_CLASSES = new Set([
  'bicycle',
  'car',
  'motorcycle',
  'bus',
  'truck',
])

export function summarizeDetections(detections) {
  return detections.reduce(
    (totals, event) => {
      const className = String(event.class_name || '').toLowerCase()
      if (className === 'person' || className === 'pedestrian') {
        totals.pedestrians += 1
      } else if (VEHICLE_CLASSES.has(className)) {
        totals.vehicles += 1
      }
      return totals
    },
    { vehicles: 0, pedestrians: 0 },
  )
}

export function buildDailySeries(history) {
  const days = new Map()
  for (const video of history) {
    const date = video.created_at?.slice(0, 10)
    if (!date) continue
    const row = days.get(date) || {
      date,
      label: new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      detections: 0,
      risks: 0,
      hazards: 0,
      analyses: 0,
    }
    row.detections += Number(video.detection_count || 0)
    row.risks += Number(video.risk_count || 0)
    row.hazards += Number(video.hazard_count || 0)
    row.analyses += 1
    days.set(date, row)
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export function formatFrame(frameNumber) {
  return `Frame ${String(frameNumber ?? 0).padStart(6, '0')}`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value.replace(' ', 'T') + (value.endsWith('Z') ? '' : 'Z'))
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
