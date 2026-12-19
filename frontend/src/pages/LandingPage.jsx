import {
  Activity,
  ArrowDown,
  ArrowRight,
  Camera,
  CarFront,
  CircleAlert,
  Play,
  Shield,
  TrafficCone,
  Waypoints,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import LogoMark from '../components/LogoMark.jsx'
import BackendStatus from '../components/BackendStatus.jsx'

const capabilities = [
  {
    icon: CarFront,
    title: 'Road-user detection',
    text: 'Identify pedestrians, bicycles, cars, motorcycles, buses and trucks in each frame.',
    color: 'text-cyan',
    bg: 'bg-cyan/10',
  },
  {
    icon: Waypoints,
    title: 'Persistent tracking',
    text: 'Follow road users across the video with per-object tracking IDs.',
    color: 'text-blue-300',
    bg: 'bg-blue-400/10',
  },
  {
    icon: CircleAlert,
    title: 'Risk analysis',
    text: 'Surface approaching pedestrian–vehicle pairs using the project’s motion heuristic.',
    color: 'text-rose-300',
    bg: 'bg-rose-400/10',
  },
  {
    icon: TrafficCone,
    title: 'Road hazard detection',
    text: 'Run the road-damage model and record the classes and confidence it returns.',
    color: 'text-amber-300',
    bg: 'bg-amber-400/10',
  },
]

const steps = [
  { n: '01', title: 'Upload a road video', text: 'Choose a supported video file from your device.' },
  { n: '02', title: 'Analyze every frame', text: 'The backend runs road-user tracking, risk checks and hazard detection.' },
  { n: '03', title: 'Review the evidence', text: 'Explore the annotated video and events saved by the Flask API.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-ink text-slate-100">
      <header className="relative z-10 mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" aria-label="RoadGuard AI home"><LogoMark /></Link>
        <div className="flex items-center gap-3">
          <BackendStatus />
          <Link to="/dashboard" className="hidden text-sm font-medium text-slate-300 transition hover:text-white sm:inline-flex">
            Open dashboard
          </Link>
          <Link to="/upload" className="inline-flex items-center gap-2 rounded-xl bg-cyan px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">
            Start monitoring <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main>
        <section className="relative mx-auto grid min-h-[650px] max-w-[1280px] items-center gap-8 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-28 lg:pt-12">
          <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 h-[580px] opacity-70" />
          <div className="hero-orb pointer-events-none absolute -right-36 top-8 h-[560px] w-[760px]" />
          <div className="relative z-[1] animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan/15 bg-cyan/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />
              Intelligent road safety platform
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[68px]">
              See the road
              <span className="block bg-gradient-to-r from-cyan via-sky-300 to-blue-400 bg-clip-text text-transparent">
                before risk unfolds.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              RoadGuard AI turns road footage into clear safety intelligence—tracking road users, identifying hazards and highlighting potentially risky interactions.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/upload" className="inline-flex items-center gap-2.5 rounded-xl bg-cyan px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-glow transition hover:-translate-y-0.5 hover:bg-cyan-200">
                <Camera size={17} /> Start monitoring <ArrowRight size={16} />
              </Link>
              <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-5 py-3.5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.05]">
                <Play size={15} /> How it works
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-2"><Shield size={14} className="text-cyan/80" /> Your existing AI models</span>
              <span className="flex items-center gap-2"><Activity size={14} className="text-cyan/80" /> Frame-by-frame analysis</span>
            </div>
          </div>

          <div className="relative z-[1] mx-auto w-full max-w-[550px] animate-fade-up [animation-delay:120ms]">
            <div className="absolute -inset-8 rounded-[36px] bg-cyan/[0.045] blur-3xl" />
            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#071321]/90 shadow-[0_35px_100px_rgba(0,0,0,.4)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan/10 text-cyan"><Activity size={17} /></span>
                  <div>
                    <p className="text-xs font-semibold text-slate-100">Road intelligence pipeline</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">Unified video processing</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-cyan/15 bg-cyan/[0.06] px-2.5 py-1 text-[10px] font-semibold text-cyan">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> PIPELINE
                </span>
              </div>
              <div className="relative aspect-[1.38] overflow-hidden bg-[#06101a]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_20%,rgba(43,130,165,.16),transparent_60%)]" />
                <div className="absolute inset-x-0 bottom-0 h-[76%] [clip-path:polygon(35%_0,65%_0,100%_100%,0_100%)] bg-gradient-to-b from-slate-800/80 to-slate-950" />
                <div className="absolute bottom-0 left-1/2 h-[72%] w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-slate-400/50 to-transparent" />
                <div className="absolute bottom-0 left-[39%] h-[57%] w-[2px] rotate-[7deg] bg-gradient-to-b from-transparent via-white/25 to-transparent" />
                <div className="absolute bottom-0 right-[39%] h-[57%] w-[2px] -rotate-[7deg] bg-gradient-to-b from-transparent via-white/25 to-transparent" />
                <div className="absolute inset-x-[12%] top-[36%] h-px animate-pulse bg-gradient-to-r from-transparent via-cyan/60 to-transparent" />
                <div className="absolute left-1/2 top-[36%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_18px_rgba(86,224,232,.8)]" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#071321]/85 px-3 py-2.5 backdrop-blur">
                  <span className="flex items-center gap-2 text-[10px] text-slate-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" /> Detection · tracking · risk · hazards</span>
                  <span className="font-mono text-[9px] text-slate-500">FRAME-BASED</span>
                </div>
              </div>
              <div className="grid grid-cols-4 divide-x divide-white/[0.06] border-t border-white/[0.06]">
                {[
                  ['01', 'DETECT'],
                  ['02', 'TRACK'],
                  ['03', 'ASSESS'],
                  ['04', 'ANNOTATE'],
                ].map(([number, label]) => (
                  <div key={label} className="px-3 py-3.5 text-center">
                    <p className="font-mono text-[10px] text-cyan/80">{number}</p>
                    <p className="mt-1 text-[9px] font-bold tracking-[0.12em] text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <a href="#capabilities" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-slate-600 transition hover:text-cyan lg:flex">
            Explore platform <ArrowDown size={13} />
          </a>
        </section>

        <section id="capabilities" className="relative border-y border-white/[0.05] bg-[#091625]/65">
          <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan">One pipeline. Four capabilities.</p>
                <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">A clearer view of road safety.</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-500">
                Each feature runs on the uploaded footage using the project’s existing detection and hazard models.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {capabilities.map(({ icon: Icon, title, text, color, bg }, index) => (
                <article key={title} className="panel-card group p-5 transition duration-300 hover:-translate-y-1 hover:border-white/15">
                  <div className={`grid h-11 w-11 place-items-center rounded-xl ${bg} ${color}`}>
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <p className="mt-5 text-[10px] font-mono text-slate-600">CAPABILITY 0{index + 1}</p>
                  <h3 className="mt-2 text-base font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan">How it works</p>
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">From raw video to actionable evidence.</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
                RoadGuard keeps the analysis traceable: events are saved from real model outputs and linked to the processed video.
              </p>
              <Link to="/upload" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan transition hover:text-cyan-200">
                Analyze a video <ArrowRight size={16} />
              </Link>
            </div>
            <div className="space-y-3">
              {steps.map((step) => (
                <div key={step.n} className="flex gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition hover:border-cyan/20 hover:bg-cyan/[0.025]">
                  <span className="font-mono text-sm text-cyan">{step.n}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-500">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
          <div className="relative overflow-hidden rounded-[26px] border border-cyan/15 bg-gradient-to-br from-cyan/[0.11] via-[#0d2435] to-[#0b1727] px-6 py-10 sm:px-10 lg:flex lg:items-center lg:justify-between">
            <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-sky-400/[0.08] blur-3xl" />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">Ready when you are</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Bring your road footage into focus.</h2>
              <p className="mt-2 text-sm text-slate-400">Start a real analysis with the RoadGuard backend.</p>
            </div>
            <Link to="/upload" className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 lg:mt-0">
              Start monitoring <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/[0.06] px-5 py-5 text-center text-xs text-slate-600">
        RoadGuard AI <span className="mx-2 text-slate-700">·</span> Road safety intelligence
      </footer>
    </div>
  )
}
