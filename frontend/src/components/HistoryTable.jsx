import { ArrowUpRight, FileVideo2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, StatusBadge } from './Ui.jsx'
import { formatDate } from '../utils/analytics.js'

export default function HistoryTable({ items, emptyTitle = 'No analyses yet', emptyDescription }) {
  if (!items.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription || 'Upload a road video to create your first analysis.'}
        action={
          <Link to="/upload" className="text-sm font-semibold text-cyan hover:text-cyan-200">
            Start an analysis <span aria-hidden="true">→</span>
          </Link>
        }
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px]">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th className="table-head">Video</th>
            <th className="table-head">Status</th>
            <th className="table-head">Road-user events</th>
            <th className="table-head">Risk alerts</th>
            <th className="table-head">Hazards</th>
            <th className="table-head">Created</th>
            <th className="table-head"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.045]">
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-white/[0.025]">
              <td className="table-cell max-w-[230px]">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-cyan">
                    <FileVideo2 size={16} />
                  </span>
                  <span className="truncate font-medium text-slate-200" title={item.original_filename}>
                    {item.original_filename}
                  </span>
                </div>
              </td>
              <td className="table-cell"><StatusBadge status={item.status} /></td>
              <td className="table-cell tabular-nums">{Number(item.detection_count || 0).toLocaleString()}</td>
              <td className="table-cell tabular-nums">{Number(item.risk_count || 0).toLocaleString()}</td>
              <td className="table-cell tabular-nums">{Number(item.hazard_count || 0).toLocaleString()}</td>
              <td className="table-cell whitespace-nowrap text-xs text-slate-500">{formatDate(item.created_at)}</td>
              <td className="table-cell text-right">
                <Link
                  to={`/results/${item.id}`}
                  aria-label={`Open ${item.original_filename}`}
                  className="inline-flex rounded-lg p-2 text-slate-500 transition hover:bg-cyan/10 hover:text-cyan"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
