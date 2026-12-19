import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CarFront,
  CircleAlert,
  Footprints,
  Shield,
  TrafficCone,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActivityChart, EventBreakdownChart, VideoVolumeChart } from '../components/Charts.jsx'
import HistoryTable from '../components/HistoryTable.jsx'
import { ErrorNotice, LoadingState, MetricCard, PageHeader, Panel } from '../components/Ui.jsx'
import { buildDailySeries, summarizeDetections } from '../utils/analytics.js'
import { getAllHistory, getEventsForHistory } from '../utils/backendData.js'

async function loadDashboard() {
  const history = await getAllHistory()
  const detections = await getEventsForHistory(
    history.filter((video) => video.status === 'completed'),
    'detections',
  )
  const { vehicles, pedestrians } = summarizeDetections(detections)
  return {
    history,
    vehicles,
    pedestrians,
    risks: history.reduce((sum, video) => sum + Number(video.risk_count || 0), 0),
    hazards: history.reduce((sum, video) => sum + Number(video.hazard_count || 0), 0),
  }
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await loadDashboard())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const dailySeries = useMemo(() => buildDailySeries(data?.history || []), [data])
  const breakdown = useMemo(
    () => [
      { name: 'Road users', value: (data?.history || []).reduce((sum, video) => sum + Number(video.detection_count || 0), 0) },
      { name: 'Risk alerts', value: data?.risks || 0 },
      { name: 'Road hazards', value: data?.hazards || 0 },
      { name: 'Analyses', value: data?.history?.length || 0 },
    ],
    [data],
  )
  const volume = useMemo(
    () =>
      (data?.history || [])
        .filter((video) => video.status === 'completed')
        .slice(0, 7)
        .reverse()
        .map((video, index) => ({
          name: video.original_filename.length > 12 ? `${video.original_filename.slice(0, 11)}…` : video.original_filename || `Video ${index + 1}`,
          detections: Number(video.detection_count || 0),
          risks: Number(video.risk_count || 0),
          hazards: Number(video.hazard_count || 0),
        })),
    [data],
  )

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Live intelligence" title="Operations overview" description="Loading recorded video analyses and model events." />
        <LoadingState label="Reading saved video events…" />
      </div>
    )
  }
  if (error && !data) {
    return (
      <div>
        <PageHeader eyebrow="Live intelligence" title="Operations overview" description="Connect to the Flask API to view actual road-safety results." />
        <ErrorNotice message={error} onRetry={load} />
      </div>
    )
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Live intelligence"
        title="Operations overview"
        description="A clear view of road-user activity, risk alerts and detected road damage across your video analyses."
        actions={
          <Link to="/upload" className="inline-flex items-center gap-2 rounded-xl bg-cyan px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">
            <Activity size={16} /> Analyze video
          </Link>
        }
      />

      {error && <div className="mb-6"><ErrorNotice message={error} onRetry={load} /></div>}
      <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Vehicle detections" value={data?.vehicles.toLocaleString() ?? '—'} note="Per-frame detections across completed videos" icon={CarFront} tone="cyan" />
            <MetricCard label="Pedestrian detections" value={data?.pedestrians.toLocaleString() ?? '—'} note="Per-frame detections across completed videos" icon={Footprints} tone="blue" />
            <MetricCard label="Risk alerts" value={data?.risks.toLocaleString() ?? '—'} note="Saved non-low risk events" icon={Shield} tone="rose" />
            <MetricCard label="Road hazards" value={data?.hazards.toLocaleString() ?? '—'} note="Model detections saved to SQLite" icon={TrafficCone} tone="amber" />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
            <ActivityChart data={dailySeries} />
            <EventBreakdownChart data={breakdown} />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
            <Panel
              title="Recent video analyses"
              description="Live job status and event totals from the Flask history API"
              action={<Link to="/analytics" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan hover:text-cyan-200">View history <ArrowRight size={13} /></Link>}
            >
              <HistoryTable
                items={(data?.history || []).slice(0, 5)}
                emptyTitle="Your workspace is ready"
                emptyDescription="No video analyses are recorded yet. Upload footage to populate the dashboard with actual model results."
              />
            </Panel>
            <VideoVolumeChart data={volume} />
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-sky-300/10 bg-sky-300/[0.035] p-4 text-xs leading-5 text-slate-500">
            <CircleAlert className="mt-0.5 shrink-0 text-sky-300" size={15} />
            <p>
              Detection totals count saved per-frame events, not unique road users. Risk alerts use the backend’s pixel-distance and relative-motion heuristic.
            </p>
            <AlertTriangle className="ml-auto hidden shrink-0 text-slate-700 sm:block" size={15} />
          </div>
      </>
    </div>
  )
}
