import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

const SEVERITY_COLOR = '#FF6B35'
const BAR_NORMAL = '#94a3b8'
const BAR_HIGH = '#ef4444'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0F1923] text-white text-sm px-4 py-3 rounded-xl shadow-xl border border-white/10">
      <p className="font-semibold mb-1">{label}</p>
      <p className="text-orange-400 font-bold">{payload[0].value} event{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

export default function TrendChart({ dailyCounts = {} }) {
  const entries = Object.entries(dailyCounts).sort(([a], [b]) => a.localeCompare(b))
  if (!entries.length) return null

  const max = Math.max(...entries.map(([, v]) => v), 1)

  const data = entries.map(([date, count]) => ({
    day: new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    events: count,
  }))

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-6">
        <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h2 className="text-base font-bold text-slate-800">Event Volume — Last 7 Days</h2>
        <span className="ml-auto text-xs text-slate-400">Higher bars = more activity detected</span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
          <Bar dataKey="events" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.events >= max * 0.7 ? BAR_HIGH : entry.events > 0 ? SEVERITY_COLOR : BAR_NORMAL}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-slate-400 mt-3 text-center">
        🔴 Red bars indicate peak activity days
      </p>
    </div>
  )
}
