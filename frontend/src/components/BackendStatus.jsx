import { useEffect, useState } from 'react'
import { Check, CircleAlert, LoaderCircle } from 'lucide-react'
import { getApiHealth } from '../lib/api.js'

export default function BackendStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true
    const check = async () => {
      try {
        const health = await getApiHealth()
        if (active) setStatus(health.status === 'ok' ? 'connected' : 'offline')
      } catch {
        if (active) setStatus('offline')
      }
    }
    check()
    const timer = window.setInterval(check, 30000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const isConnected = status === 'connected'
  const Icon = status === 'checking' ? LoaderCircle : isConnected ? Check : CircleAlert

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
        isConnected
          ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
          : status === 'offline'
            ? 'border-rose-400/20 bg-rose-400/10 text-rose-300'
            : 'border-slate-700 bg-slate-800/70 text-slate-400'
      }`}
      title={
        isConnected
          ? 'Flask API is responding'
          : status === 'offline'
            ? 'Flask API is unavailable'
            : 'Checking Flask API'
      }
    >
      <Icon
        size={13}
        className={status === 'checking' ? 'animate-spin' : ''}
      />
      <span className="hidden sm:inline">
        {isConnected ? 'API Online' : status === 'offline' ? 'API Offline' : 'Checking API'}
      </span>
    </div>
  )
}
