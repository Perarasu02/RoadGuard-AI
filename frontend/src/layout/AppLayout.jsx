import { useState } from 'react'
import { Menu, Search } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import BackendStatus from '../components/BackendStatus.jsx'
import Sidebar from './Sidebar.jsx'

const titles = {
  '/dashboard': 'Operations overview',
  '/upload': 'New video analysis',
  '/risks': 'Risk monitoring',
  '/hazards': 'Road hazard monitoring',
  '/analytics': 'Analytics & history',
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const title =
    location.pathname.startsWith('/results/')
      ? 'Analysis results'
      : titles[location.pathname] || 'RoadGuard AI'

  return (
    <div className="min-h-screen bg-ink text-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[0.06] bg-[#081321]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-white/[0.08] p-2 text-slate-300 hover:bg-white/5 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{title}</p>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Road safety intelligence workspace
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/analytics" className="hidden items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs text-slate-500 transition hover:border-white/15 hover:text-slate-300 md:flex">
              <Search size={14} />
              <span>Search analysis history</span>
              <kbd className="ml-5 rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-600">
                ↵
              </kbd>
            </Link>
            <BackendStatus />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
