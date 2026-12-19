import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState, Panel } from './Ui.jsx'

const tooltipStyle = { background: 'transparent', border: 'none', padding: 0 }
const chartColors = ['#56e0e8', '#78aef7', '#f4b65f', '#b28cff']

function TooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} className="flex items-center gap-2 text-xs text-slate-200">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="text-slate-400">{item.name}:</span>
          <span className="font-semibold tabular-nums">{Number(item.value).toLocaleString()}</span>
        </p>
      ))}
    </div>
  )
}

export function ActivityChart({ data, title = 'Road safety activity', description = 'Actual events recorded by day' }) {
  return (
    <Panel title={title} description={description}>
      <div className="h-[280px] px-2 pb-4 pt-5 sm:px-5">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="detectionFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#56e0e8" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#56e0e8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#71879c', fontSize: 11 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71879c', fontSize: 11 }} />
              <Tooltip content={<TooltipContent />} cursor={{ stroke: 'rgba(86,224,232,.25)' }} wrapperStyle={tooltipStyle} />
              <Area type="monotone" dataKey="detections" name="Detections" stroke="#56e0e8" strokeWidth={2} fill="url(#detectionFill)" />
              <Area type="monotone" dataKey="risks" name="Risk alerts" stroke="#fb7185" strokeWidth={1.6} fill="transparent" />
              <Area type="monotone" dataKey="hazards" name="Hazards" stroke="#f4b65f" strokeWidth={1.6} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            title="Analytics will appear here"
            description="Charts are populated from processed videos and their saved database events."
          />
        )}
      </div>
    </Panel>
  )
}

export function EventBreakdownChart({ data }) {
  const nonZero = data.filter((item) => item.value > 0)
  return (
    <Panel title="Event mix" description="Recorded event totals from video history">
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 px-5 pb-5 pt-4 sm:flex-row">
        {nonZero.length ? (
          <>
            <div className="h-[205px] w-full max-w-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={nonZero} dataKey="value" nameKey="name" innerRadius={56} outerRadius={86} paddingAngle={4} stroke="none">
                    {nonZero.map((item, index) => (
                      <Cell key={item.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<TooltipContent />} wrapperStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-3 sm:max-w-[170px]">
              {data.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between gap-4 text-xs">
                  <span className="flex items-center gap-2 text-slate-400">
                    <i className="h-2 w-2 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                    {item.name}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-200">{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            title="No events to chart"
            description="This breakdown reflects saved database events; it will populate after video analysis."
          />
        )}
      </div>
    </Panel>
  )
}

export function VideoVolumeChart({ data }) {
  return (
    <Panel title="Analysis volume" description="Road-user, risk and hazard events by video">
      <div className="h-[310px] px-2 pb-4 pt-5 sm:px-5">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 6, left: -18, bottom: 28 }}>
              <CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71879c', fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71879c', fontSize: 11 }} />
              <Tooltip content={<TooltipContent />} wrapperStyle={tooltipStyle} />
              <Bar dataKey="detections" name="Road users" fill="#56e0e8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="risks" name="Risk alerts" fill="#fb7185" radius={[4, 4, 0, 0]} />
              <Bar dataKey="hazards" name="Road hazards" fill="#f4b65f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            title="No completed video analyses"
            description="Complete a video analysis to see recorded event volumes here."
          />
        )}
      </div>
    </Panel>
  )
}
