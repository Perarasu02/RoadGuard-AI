import { useCallback, useEffect, useMemo, useState } from 'react'
import { CircleAlert, Construction, Search, TrafficCone } from 'lucide-react'
import EventTable from '../components/EventTable.jsx'
import { ErrorNotice, LoadingState, MetricCard, PageHeader, Panel } from '../components/Ui.jsx'
import { loadHistoryAndEvents } from '../utils/backendData.js'

export default function HazardMonitoringPage() {
  const [data, setData] = useState(null)
  const [search, setSearch] = useState('')
  const [confidence, setConfidence] = useState('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await loadHistoryAndEvents('hazards'))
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
  const categories = useMemo(
    () => [...new Set(events.map((event) => event.class_name).filter(Boolean))].sort(),
    [events],
  )
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return events.filter((event) => {
      const matchesSearch =
        !query ||
        String(event.class_name || '').toLowerCase().includes(query) ||
        String(event.video_id || '').toLowerCase().includes(query)
      const matchesConfidence =
        confidence === 'all' || Number(event.confidence || 0) >= Number(confidence)
      return matchesSearch && matchesConfidence
    })
  }, [events, search, confidence])
  const videoNames = useMemo(
    () => Object.fromEntries((data?.history || []).map((video) => [video.id, video.original_filename])),
    [data],
  )
  const storedCount = (data?.history || []).reduce((sum, video) => sum + Number(video.hazard_count || 0), 0)
  const topCategories = categories
    .map((name) => ({ name, count: events.filter((event) => event.class_name === name).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Road surface intelligence" title="Road hazard monitoring" description="Loading saved road-damage events." />
        <LoadingState label="Loading saved road-hazard events…" />
      </div>
    )
  }
  if (error && !data) {
    return (
      <div>
        <PageHeader eyebrow="Road surface intelligence" title="Road hazard monitoring" description="Hazard classes and confidence values come from the backend model output." />
        <ErrorNotice message={error} onRetry={load} />
      </div>
    )
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Road surface intelligence"
        title="Road hazard monitoring"
        description="Explore the road-damage classes and confidence scores returned by the existing hazard model."
      />
      {error && <div className="mb-5"><ErrorNotice message={error} onRetry={load} /></div>}
      <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Hazard detections" value={storedCount.toLocaleString()} note="Events saved across video history" icon={TrafficCone} tone="amber" />
            {topCategories.length ? topCategories.slice(0, 3).map((category, index) => (
              <MetricCard key={category.name} label={category.name} value={category.count.toLocaleString()} note="Model class returned by inference" icon={Construction} tone={['rose', 'blue', 'violet'][index]} />
            )) : (
              <div className="panel-card flex min-h-[140px] items-center gap-3 p-5 sm:col-span-1">
                <CircleAlert size={18} className="text-slate-500" />
                <p className="text-xs leading-5 text-slate-500">Model categories will appear here after hazard detections are saved.</p>
              </div>
            )}
          </div>

          <Panel
            className="mt-5"
            title="Road-damage detection history"
            description={`${events.length.toLocaleString()} hazard events returned by the model · categories are shown exactly as stored`}
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} className="input-control !w-full !py-2 !pl-9 text-xs sm:!w-48" placeholder="Search category…" />
                </label>
                <select aria-label="Minimum confidence" value={confidence} onChange={(event) => setConfidence(event.target.value)} className="input-control !w-auto !py-2 text-xs">
                  <option value="all">Any confidence</option>
                  <option value="0.5">50% and above</option>
                  <option value="0.75">75% and above</option>
                  <option value="0.9">90% and above</option>
                </select>
              </div>
            }
          >
            {loading ? <LoadingState label="Fetching road-hazard events…" /> : (
              <EventTable
                events={filteredEvents}
                mode="hazards"
                videoNames={videoNames}
                emptyTitle={events.length ? 'No hazards match these filters' : 'No road hazards recorded'}
                emptyDescription={events.length ? 'Adjust the search or confidence filter to see more saved model results.' : 'The backend has no saved hazard results yet. This page does not substitute sample categories or scores.'}
              />
            )}
          </Panel>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-600">
            <CircleAlert size={14} className="mt-0.5 shrink-0 text-slate-500" />
            Pothole, crack and other labels are only shown if they are returned as classes by the configured road-damage model.
          </p>
      </>
    </div>
  )
}
