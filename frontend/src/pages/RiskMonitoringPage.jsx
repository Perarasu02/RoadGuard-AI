import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, AlertTriangle, Shield, ShieldAlert } from 'lucide-react'
import EventTable from '../components/EventTable.jsx'
import { ErrorNotice, LoadingState, MetricCard, PageHeader, Panel } from '../components/Ui.jsx'
import { loadHistoryAndEvents } from '../utils/backendData.js'

export default function RiskMonitoringPage() {
  const [data, setData] = useState(null)
  const [filter, setFilter] = useState('ALL')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await loadHistoryAndEvents('risks'))
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const events = data?.events || []
  const high = events.filter((event) => event.risk_level === 'HIGH').length
  const medium = events.filter((event) => event.risk_level === 'MEDIUM').length
  const filteredEvents = useMemo(
    () => filter === 'ALL' ? events : events.filter((event) => event.risk_level === filter),
    [events, filter],
  )
  const videoNames = useMemo(
    () => Object.fromEntries((data?.history || []).map((video) => [video.id, video.original_filename])),
    [data],
  )

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Road-user interactions" title="Risk monitoring" description="Loading saved backend alerts." />
        <LoadingState label="Loading saved risk alerts…" />
      </div>
    )
  }
  if (error && !data) {
    return (
      <div>
        <PageHeader eyebrow="Road-user interactions" title="Risk monitoring" description="Risk events are read directly from the Flask results API." />
        <ErrorNotice message={error} onRetry={load} />
      </div>
    )
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Road-user interactions"
        title="Risk monitoring"
        description="Review actual non-low alerts recorded by the backend’s pedestrian–vehicle relative-motion heuristic."
      />
      {error && <div className="mb-5"><ErrorNotice message={error} onRetry={load} /></div>}
      <>
          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard label="Total risk alerts" value={events.length.toLocaleString()} note="Saved once per tracked pair" icon={ShieldAlert} tone="rose" />
            <MetricCard label="High risk" value={high.toLocaleString()} note="Pair distance below 55 px while approaching" icon={AlertTriangle} tone="rose" />
            <MetricCard label="Medium risk" value={medium.toLocaleString()} note="Pair distance below 100 px while approaching" icon={Activity} tone="amber" />
          </div>

          <Panel
            className="mt-5"
            title="Risk event history"
            description="Each row is an alert from the SQLite-backed results API. Frame number is the available time reference."
            action={
              <select aria-label="Filter risk category" className="input-control !w-auto !py-2 text-xs" value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="ALL">All categories</option>
                <option value="HIGH">High risk</option>
                <option value="MEDIUM">Medium risk</option>
              </select>
            }
          >
            {loading ? <LoadingState label="Fetching risk history…" /> : (
              <EventTable
                events={filteredEvents}
                mode="risks"
                videoNames={videoNames}
                emptyTitle={filter === 'ALL' ? 'No risk alerts recorded' : `No ${filter.toLowerCase()} risk alerts`}
                emptyDescription="The backend only saves alerts when a tracked pedestrian–vehicle pair meets its distance and approach criteria. No synthetic events are displayed."
              />
            )}
          </Panel>

          <div className="mt-5 rounded-2xl border border-amber-300/10 bg-amber-300/[0.035] p-5">
            <div className="flex items-start gap-3">
              <Shield size={17} className="mt-0.5 shrink-0 text-amber-300" />
              <div>
                <h2 className="text-sm font-semibold text-slate-200">Interpretation</h2>
                <p className="mt-1.5 max-w-4xl text-xs leading-6 text-slate-500">
                  Risk level is derived from centroid distance in pixels and relative motion over recent tracked frames. It is a basic warning heuristic—not a calibrated collision prediction, physical distance, or time-to-impact estimate.
                </p>
              </div>
            </div>
          </div>
      </>
    </div>
  )
}
