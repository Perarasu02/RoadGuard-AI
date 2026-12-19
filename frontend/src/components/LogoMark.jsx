import { Activity, Shield } from 'lucide-react'

export default function LogoMark({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan shadow-glow">
        <Shield size={22} strokeWidth={1.8} />
        <Activity className="absolute" size={11} strokeWidth={2.5} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-semibold tracking-tight text-white">
            RoadGuard <span className="text-cyan">AI</span>
          </div>
          <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
            Road safety intelligence
          </div>
        </div>
      )}
    </div>
  )
}
