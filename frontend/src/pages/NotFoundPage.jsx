import { ArrowLeft, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import LogoMark from '../components/LogoMark.jsx'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="text-center">
        <Link to="/" className="inline-flex"><LogoMark /></Link>
        <div className="mx-auto mt-14 grid h-16 w-16 place-items-center rounded-2xl border border-cyan/15 bg-cyan/[0.07] text-cyan">
          <Shield size={29} />
        </div>
        <p className="mt-7 font-mono text-xs tracking-[0.2em] text-cyan">404 · ROUTE NOT FOUND</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">This road ends here.</h1>
        <p className="mt-3 text-sm text-slate-500">The page may have moved or the address may be incorrect.</p>
        <Link to="/dashboard" className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.06]">
          <ArrowLeft size={15} /> Return to dashboard
        </Link>
      </div>
    </main>
  )
}
