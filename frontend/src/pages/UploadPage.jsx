import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  FileVideo2,
  Film,
  LoaderCircle,
  RotateCcw,
  ShieldAlert,
  TrafficCone,
  Waypoints,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorNotice, PageHeader, StatusBadge } from '../components/Ui.jsx'
import { getVideoStatus, uploadVideo } from '../lib/api.js'
import { useUploadSource } from '../context/UploadContext.jsx'

const ACCEPTED_EXTENSIONS = new Set(['mp4', 'avi', 'mov', 'mkv', 'm4v', 'webm'])
const MAX_FILE_SIZE = 500 * 1024 * 1024

function validateFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (!extension || !ACCEPTED_EXTENSIONS.has(extension)) {
    return 'Choose a supported video file: MP4, AVI, MOV, MKV, M4V or WebM.'
  }
  if (file.size > MAX_FILE_SIZE) return 'This file is larger than the backend upload limit of 500 MB.'
  return ''
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadPage() {
  const { source, rememberFile, setVideoId, clearSource } = useUploadSource()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [jobId, setJobId] = useState(source?.videoId || '')
  const [jobStatus, setJobStatus] = useState(null)
  const [error, setError] = useState('')
  const [metadata, setMetadata] = useState(null)
  const inputRef = useRef(null)

  const chooseFile = useCallback(
    (file) => {
      if (!file) return
      const validationError = validateFile(file)
      setError(validationError)
      setMetadata(null)
      setJobId('')
      setJobStatus(null)
      if (validationError) {
        clearSource()
        return
      }
      rememberFile(file)
    },
    [clearSource, rememberFile],
  )

  useEffect(() => {
    if (!jobId) return undefined
    let active = true
    let timer
    const poll = async () => {
      try {
        const status = await getVideoStatus(jobId)
        if (!active) return
        setJobStatus(status)
        if (status.status !== 'completed' && status.status !== 'failed') {
          timer = window.setTimeout(poll, 1800)
        }
      } catch (pollError) {
        if (!active) return
        setError(pollError.message)
      }
    }
    poll()
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [jobId])

  const startAnalysis = async () => {
    if (!source?.file) {
      setError('Select a video before starting analysis.')
      return
    }
    const validationError = validateFile(source.file)
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setUploading(true)
    setJobStatus(null)
    try {
      const response = await uploadVideo(source.file)
      setJobId(response.video_id)
      setVideoId(response.video_id)
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setUploading(false)
    }
  }

  const clearFile = () => {
    clearSource()
    setJobId('')
    setJobStatus(null)
    setMetadata(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="New analysis"
        title="Bring a road video into focus."
        description="Upload footage and run the complete RoadGuard pipeline—detections, tracking, risk analysis and road-hazard detection."
      />

      {error && <div className="mb-5"><ErrorNotice message={error} /></div>}

      <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <section className="panel-card p-5 sm:p-7">
          {!source?.file ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                chooseFile(event.dataTransfer.files?.[0])
              }}
              className={`flex min-h-[310px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#081522]/70 px-5 text-center transition hover:border-cyan/40 hover:bg-cyan/[0.025] ${dragging ? 'drop-active' : ''}`}
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-cyan/15 bg-cyan/[0.07] text-cyan shadow-glow">
                <CloudUpload size={27} strokeWidth={1.6} />
              </span>
              <span className="mt-5 text-base font-semibold text-slate-100">Drop your road video here</span>
              <span className="mt-2 text-sm text-slate-500">or browse files from your device</span>
              <span className="mt-5 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-xs text-slate-400">
                MP4 · AVI · MOV · MKV · M4V · WEBM
              </span>
              <span className="mt-3 text-[11px] text-slate-600">Up to 500 MB · Local preview stays in this browser session</span>
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan/10 text-cyan"><FileVideo2 size={18} /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">{source.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatBytes(source.file.size)}
                      {metadata?.width ? ` · ${metadata.width} × ${metadata.height}` : ''}
                      {metadata?.duration ? ` · ${Math.floor(metadata.duration / 60)}:${String(Math.floor(metadata.duration % 60)).padStart(2, '0')}` : ''}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={clearFile} aria-label="Remove video" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-rose-300">
                  <X size={17} />
                </button>
              </div>
              <div className="video-frame overflow-hidden rounded-xl border border-white/[0.07]">
                <video
                  src={source.url}
                  controls
                  playsInline
                  onLoadedMetadata={(event) => {
                    const video = event.currentTarget
                    setMetadata({
                      duration: Number.isFinite(video.duration) ? video.duration : null,
                      width: video.videoWidth,
                      height: video.videoHeight,
                    })
                  }}
                  className="aspect-video max-h-[440px] w-full object-contain"
                />
              </div>
            </div>
          )}
          <input
            ref={inputRef}
            className="sr-only"
            type="file"
            accept="video/mp4,video/x-msvideo,video/quicktime,video/x-matroska,video/webm,.m4v"
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />

          <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-slate-500">
              Analysis runs all four AI features. The uploaded file is processed by your local Flask backend.
            </p>
            <button
              type="button"
              onClick={startAnalysis}
              disabled={!source?.file || uploading || (jobStatus && !['completed', 'failed'].includes(jobStatus.status))}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <Film size={16} />}
              {uploading ? 'Uploading video…' : jobStatus && !['completed', 'failed'].includes(jobStatus.status) ? 'Analysis in progress' : 'Start analysis'}
              {!uploading && <ArrowRight size={15} />}
            </button>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="panel-card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-400/10 text-sky-300"><ShieldAlert size={18} /></span>
              <div>
                <h2 className="text-sm font-semibold text-white">Processing pipeline</h2>
                <p className="mt-1 text-xs text-slate-500">One unified video pass</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ['Road-user detection', 'YOLO · confidence 0.35'],
                ['Object tracking', 'ByteTrack · persistent IDs'],
                ['Risk analysis', 'Pedestrian–vehicle heuristic'],
                ['Road hazards', 'Damage model · confidence 0.25'],
              ].map(([label, detail], index) => {
                const Icon = [FileVideo2, Waypoints, ShieldAlert, TrafficCone][index]
                return (
                  <div key={label} className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-3">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.04] text-cyan"><Icon size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-200">{label}</p>
                      <p className="mt-1 text-[10px] text-slate-600">{detail}</p>
                    </div>
                    <span className="font-mono text-[9px] text-slate-600">0{index + 1}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="panel-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Analysis status</h2>
                <p className="mt-1 text-xs text-slate-500">Progress reported by the backend</p>
              </div>
              {jobStatus && <StatusBadge status={jobStatus.status} />}
            </div>
            {!jobId ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.015] p-4 text-xs text-slate-500">
                <RotateCcw size={15} className="text-slate-600" />
                Upload a file and start analysis to see live progress.
              </div>
            ) : (
              <>
                <div className="mt-5 flex items-center gap-4">
                  <div
                    className="progress-ring grid h-[66px] w-[66px] shrink-0 place-items-center rounded-full p-[5px]"
                    style={{ '--progress': `${jobStatus?.progress || 0}%` }}
                    aria-label={`${jobStatus?.progress || 0}% complete`}
                  >
                    <span className="grid h-full w-full place-items-center rounded-full bg-panel text-sm font-semibold tabular-nums text-white">
                      {jobStatus?.progress || 0}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200">
                      {jobStatus?.status === 'completed' ? 'Analysis complete' : jobStatus?.status === 'failed' ? 'Analysis failed' : 'Processing video'}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {jobStatus?.total_frames ? `${jobStatus.total_frames.toLocaleString()} frames · ` : ''}
                      {jobStatus?.status === 'failed' ? jobStatus.error : jobStatus?.status === 'completed' ? 'Results and annotated video are ready.' : 'The API updates progress as frames are analyzed.'}
                    </p>
                  </div>
                </div>
                {jobStatus?.status === 'completed' && (
                  <Link to={`/results/${jobId}`} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan/20 bg-cyan/[0.07] px-4 py-2.5 text-sm font-semibold text-cyan transition hover:bg-cyan/[0.12]">
                    View analysis results <ArrowRight size={15} />
                  </Link>
                )}
                {jobStatus?.status === 'failed' && (
                  <div className="mt-4 flex items-center gap-2 text-xs text-rose-300"><X size={14} /> Check backend model files and try again.</div>
                )}
                {jobStatus?.status === 'completed' && <CheckCircle2 className="sr-only" />}
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
