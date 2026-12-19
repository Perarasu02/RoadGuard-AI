import { NavLink } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  FileVideo2,
  LayoutDashboard,
  ShieldAlert,
  TrafficCone,
  Upload,
  X,
} from 'lucide-react'
import LogoMark from '../components/LogoMark.jsx'

const navigation = [
  {
    label: 'WORKSPACE',
    links: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/upload', label: 'New analysis', icon: Upload },
    ],
  },
  {
    label: 'MONITORING',
    links: [
      { to: '/risks', label: 'Risk monitoring', icon: ShieldAlert },
      { to: '/hazards', label: 'Road hazards', icon: TrafficCone },
    ],
  },
  {
    label: 'INSIGHTS',
    links: [{ to: '/analytics', label: 'Analytics & history', icon: BarChart3 }],
  },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.06] bg-[#091525] transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/[0.06] px-5">
          <LogoMark />
          <button
            type="button"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          {navigation.map((group) => (
            <div className="mb-7" key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-600">
                {group.label}
              </p>
              <nav className="space-y-1">
                {group.links.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                        isActive
                          ? 'bg-cyan/[0.09] text-cyan shadow-[inset_2px_0_0_#56e0e8]'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                      }`
                    }
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{label}</span>
                    {label === 'New analysis' && (
                      <span className="ml-auto rounded-md bg-cyan/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan">
                        New
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="mx-3 mb-4 rounded-2xl border border-cyan/10 bg-gradient-to-br from-cyan/[0.08] to-blue-400/[0.03] p-4">
          <div className="flex items-center gap-2 text-cyan">
            <Activity size={15} />
            <span className="text-xs font-semibold">Safety intelligence</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Turn road footage into clear, actionable insights.
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-4 text-[10px] text-slate-600">
          <span>ROADGUARD AI</span>
          <span className="flex items-center gap-1.5">
            <FileVideo2 size={12} /> Video intelligence
          </span>
        </div>
      </aside>
    </>
  )
}
