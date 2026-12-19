import { AlertCircle, ArrowRight, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan">
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[30px]">
          {title}
        </h1>
        {description && <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}

export function MetricCard({ label, value, note, icon: Icon, tone = 'cyan' }) {
  const tones = {
    cyan: 'bg-cyan/10 text-cyan ring-cyan/10',
    blue: 'bg-blue-400/10 text-blue-300 ring-blue-400/10',
    amber: 'bg-amber-400/10 text-amber-300 ring-amber-400/10',
    rose: 'bg-rose-400/10 text-rose-300 ring-rose-400/10',
    violet: 'bg-violet-400/10 text-violet-300 ring-violet-400/10',
  }
  return (
    <article className="panel-card group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-0.5 hover:border-cyan/20">
      <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-cyan/[0.035] blur-2xl transition group-hover:bg-cyan/[0.08]" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
            {value ?? '—'}
          </p>
          {note && <p className="mt-2 text-xs text-slate-500">{note}</p>}
        </div>
        <div className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ${tones[tone]}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>
    </article>
  )
}

export function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={`panel-card min-w-0 ${className}`}>
      {(title || description || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="text-sm font-semibold text-slate-100">{title}</h2>}
            {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function LoadingState({ label = 'Loading live data…' }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.015] text-sm text-slate-400">
      <LoaderCircle className="animate-spin text-cyan" size={22} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200">
      <AlertCircle className="mt-0.5 shrink-0 text-rose-300" size={17} />
      <div className="flex-1">
        <p className="font-medium">We couldn’t load this data</p>
        <p className="mt-1 leading-5 text-rose-100/70">{message}</p>
      </div>
      {onRetry && (
        <button className="text-xs font-semibold text-rose-200 hover:text-white" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-slate-400">
        <ArrowRight size={20} />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-200">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function StatusBadge({ status }) {
  const styles = {
    completed: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
    processing: 'border-cyan/20 bg-cyan/10 text-cyan',
    queued: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
    failed: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${styles[status] || 'border-slate-700 bg-slate-800 text-slate-400'}`}>
      {status === 'processing' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {status || 'unknown'}
    </span>
  )
}

export function RiskBadge({ level }) {
  const style =
    level === 'HIGH'
      ? 'border-rose-400/20 bg-rose-400/10 text-rose-300'
      : 'border-amber-400/20 bg-amber-400/10 text-amber-300'
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide ${style}`}>
      {level || 'UNKNOWN'}
    </span>
  )
}

export function ButtonLink({ to, children, icon: Icon, variant = 'primary', className = '' }) {
  const styles =
    variant === 'primary'
      ? 'border-cyan/30 bg-cyan text-slate-950 shadow-[0_6px_24px_rgba(86,224,232,0.12)] hover:bg-cyan-200'
      : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/20 hover:bg-white/[0.06]'
  return (
    <Link to={to} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${styles} ${className}`}>
      {Icon && <Icon size={16} />}
      {children}
    </Link>
  )
}
