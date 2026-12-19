import React from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, Shield, TrafficCone } from 'lucide-react'
import { EmptyState, RiskBadge } from './Ui.jsx'
import { formatFrame } from '../utils/analytics.js'

function Confidence({ value }) {
  const percentage = Math.round(Number(value || 0) * 100)
  return (
    <div className="flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07]">
        <span className="block h-full rounded-full bg-cyan" style={{ width: `${Math.min(percentage, 100)}%` }} />
      </span>
      <span className="font-mono text-xs tabular-nums text-slate-400">{percentage}%</span>
    </div>
  )
}

export default function EventTable({
  events,
  mode,
  pageSize = 8,
  emptyTitle,
  emptyDescription,
  videoNames = {},
}) {
  const [page, setPage] = React.useState(0)
  React.useEffect(() => setPage(0), [events, mode])
  const total = events.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const visible = events.slice(page * pageSize, (page + 1) * pageSize)

  if (!total) {
    const Icon = mode === 'risks' ? Shield : mode === 'hazards' ? TrafficCone : AlertTriangle
    return (
      <EmptyState
        title={emptyTitle || 'No saved events'}
        description={emptyDescription || 'The backend has not recorded events of this type for this video.'}
        action={<Icon size={15} className="text-slate-600" />}
      />
    )
  }

  const columns =
    mode === 'risks'
      ? ['Risk', 'Interaction', 'Distance', 'Frame', ...(Object.keys(videoNames).length ? ['Video'] : [])]
      : mode === 'hazards'
        ? ['Road-damage class', 'Confidence', 'Frame', ...(Object.keys(videoNames).length ? ['Video'] : [])]
        : ['Road-user class', 'Tracking ID', 'Confidence', 'Frame', ...(Object.keys(videoNames).length ? ['Video'] : [])]

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px]">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {columns.map((column) => <th className="table-head" key={column}>{column}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.045]">
            {visible.map((event) => (
              <tr key={event.id} className="transition hover:bg-white/[0.025]">
                {mode === 'risks' ? (
                  <>
                    <td className="table-cell"><RiskBadge level={event.risk_level} /></td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300">{event.class_a} <span className="text-slate-500">#{event.track_id_a}</span></span>
                        <span className="text-slate-600">↔</span>
                        <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300">{event.class_b} <span className="text-slate-500">#{event.track_id_b}</span></span>
                      </div>
                    </td>
                    <td className="table-cell font-mono text-xs">{Number(event.distance_px).toFixed(1)} px</td>
                    <td className="table-cell whitespace-nowrap font-mono text-xs text-slate-400">{formatFrame(event.frame_number)}</td>
                    {Object.keys(videoNames).length > 0 && <td className="table-cell max-w-[160px] truncate text-xs text-slate-500">{videoNames[event.video_id] || event.video_id}</td>}
                  </>
                ) : mode === 'hazards' ? (
                  <>
                    <td className="table-cell">
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        <TrafficCone size={15} className="text-amber-300" />
                        {event.class_name || `Class ${event.class_id}`}
                      </span>
                    </td>
                    <td className="table-cell"><Confidence value={event.confidence} /></td>
                    <td className="table-cell whitespace-nowrap font-mono text-xs text-slate-400">{formatFrame(event.frame_number)}</td>
                    {Object.keys(videoNames).length > 0 && <td className="table-cell max-w-[160px] truncate text-xs text-slate-500">{videoNames[event.video_id] || event.video_id}</td>}
                  </>
                ) : (
                  <>
                    <td className="table-cell">
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
                        {event.class_name || `Class ${event.class_id}`}
                      </span>
                    </td>
                    <td className="table-cell font-mono text-xs text-sky-300">{event.track_id == null ? '—' : `#${event.track_id}`}</td>
                    <td className="table-cell"><Confidence value={event.confidence} /></td>
                    <td className="table-cell whitespace-nowrap font-mono text-xs text-slate-400">{formatFrame(event.frame_number)}</td>
                    {Object.keys(videoNames).length > 0 && <td className="table-cell max-w-[160px] truncate text-xs text-slate-500">{videoNames[event.video_id] || event.video_id}</td>}
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-xs text-slate-500">
        <span>{total.toLocaleString()} saved events · showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, total)}</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="rounded-lg border border-white/[0.08] p-1.5 text-slate-400 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-30" aria-label="Previous events">
            <ArrowLeft size={14} />
          </button>
          <span className="min-w-12 text-center tabular-nums">{page + 1} / {pageCount}</span>
          <button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} className="rounded-lg border border-white/[0.08] p-1.5 text-slate-400 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-30" aria-label="Next events">
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
