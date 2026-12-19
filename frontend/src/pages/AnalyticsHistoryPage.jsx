import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, AlertTriangle, Search, ShieldAlert, TrafficCone } from 'lucide-react'
import EventTable from '../components/EventTable.jsx'
import HistoryTable from '../components/HistoryTable.jsx'
import { ActivityChart, VideoVolumeChart } from '../components/Charts.jsx'
import { ErrorNotice, LoadingState, MetricCard, PageHeader, Panel } from '../components/Ui.jsx'
import { getAllHistory, getEventsForHistory } from '../utils/backendData.js'
import { buildDailySeries } from '../utils/analytics.js'

export default function AnalyticsHistoryPage() {
  const [history, setHistory] = useState([])
  const [riskEvents, setRiskEvents] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const allHistory = await getAllHistory()
      setHistory(allHistory)
      setRiskEvents(await getEventsForHistory(allHistory, 'risks'))
      setHasLoaded(true)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase()
    return history.filter((video) => {
      const matchesQuery =
        !query ||
        String(video.original_filename || '').toLowerCase().includes(query) ||
        String(video.id || '').toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'all' || video.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [history, search, statusFilter])
  const dailySeries = useMemo(() => buildDailySeries(history), [history])
  const totalDetections = history.reduce((sum, video) => sum + Number(video.detection_count || 0), 0)
  const totalHazards = history.reduce((sum, video) => sum + Number(video.hazard_count || 0), 0)
  const totalRisks = history.reduce((sum, video) => sum + Number(video.risk_count || 0), 0)
  const videoNames = useMemo(
    () => Object.fromEntries(history.map((video) => [video.id, video.original_filename])),
    [history],
  )
  const volume = useMemo(
    () =>
      filteredHistory
        .filter((video) => video.status === 'completed')
        .slice(0, 10)
        .reverse()
        .map((video) => ({
          name: video.original_filename.length > 12 ? `${video.original_filename.slice(0, 11)}…` : video.original_filename,
          detections: Number(video.detection_count || 0),
          risks: Number(video.risk_count || 0),
          hazards: Number(video.hazard_count || 0),
        })),
    [filteredHistory],
  )

  if (loading && !hasLoaded) {
    return (
      <div>
        <PageHeader eyebrow="Evidence and trends" title="Analytics & history" description="Loading saved backend history and events." />
        <LoadingState label="Aggregating recorded analyses…" />
      </div>
    )
  }
  if (error && !hasLoaded) {
    return (
      <div>
        <PageHeader eyebrow="Evidence and trends" title="Analytics & history" description="Analytics are calculated from the Flask history and results APIs." />
        <ErrorNotice message={error} onRetry={load} />
      </div>
    )
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Evidence and trends"
        title="Analytics & history"
        description="Search prior analyses and explore statistics calculated from saved SQLite events—no estimated or sample data."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]">
            <Activity size={15} /> Refresh data
          </button>
        }
      />
      {error && <div className="mb-5"><ErrorNotice message={error} onRetry={load} /></div>}
      <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Video analyses" value={history.length.toLocaleString()} note="All jobs recorded in backend history" icon={Activity} tone="cyan" />
            <MetricCard label="Road-user events" value={totalDetections.toLocaleString()} note="Saved model detections across frames" icon={Activity} tone="blue" />
            <MetricCard label="Risk alerts" value={totalRisks.toLocaleString()} note="Saved non-low risk interactions" icon={ShieldAlert} tone="rose" />
            <MetricCard label="Road hazards" value={totalHazards.toLocaleString()} note="Saved road-damage detections" icon={TrafficCone} tone="amber" />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
            <ActivityChart data={dailySeries} title="Event statistics" description="Daily totals from saved history records" />
            <VideoVolumeChart data={volume} />
          </div>

          <Panel
            className="mt-5"
            title="Previously processed videos"
            description={`${filteredHistory.length.toLocaleString()} of ${history.length.toLocaleString()} history records`}
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} className="input-control !w-full !py-2 !pl-9 text-xs sm:!w-52" placeholder="Search videos or ID…" />
                </label>
                <select aria-label="Filter by processing status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input-control !w-auto !py-2 text-xs">
                  <option value="all">All statuses</option>
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                  <option value="queued">Queued</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            }
          >
            {loading ? <LoadingState label="Refreshing history…" /> : (
              <HistoryTable
                items={filteredHistory}
                emptyTitle={history.length ? 'No history matches these filters' : 'No video history yet'}
                emptyDescription={history.length ? 'Try another search or status filter.' : 'The history table will be populated from actual backend jobs.'}
              />
            )}
          </Panel>

          <Panel className="mt-5" title="Risk alert history" description={`${riskEvents.length.toLocaleString()} actual risk alerts · frame number is the available time reference`}>
            {loading ? <LoadingState label="Loading saved risk alerts…" /> : (
              <EventTable
                events={riskEvents}
                mode="risks"
                videoNames={videoNames}
                emptyTitle="No risk alerts in history"
                emptyDescription="No saved pedestrian–vehicle risk pairs are available in the backend history."
              />
            )}
          </Panel>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300/10 bg-amber-300/[0.03] p-4 text-xs leading-5 text-slate-500">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-300" />
            <p>
              The current API exposes creation time for videos and frame numbers for events, but not per-event timestamps or filtering by date. This page searches loaded history client-side and labels event timing by frame.
            </p>
          </div>
      </>
    </div>
  )
}
