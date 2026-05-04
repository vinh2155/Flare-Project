function SeverityBadge({ severity }) {
  const s = severity?.toLowerCase()
  if (s === 'critical') return <span className="badge-critical">⬛ Critical</span>
  if (s === 'high')     return <span className="badge-high">🔴 High</span>
  if (s === 'medium')   return <span className="badge-medium">🟡 Medium</span>
  return <span className="badge-low">🟢 Low</span>
}

function ActionIcon() {
  return (
    <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

export default function ThreatsTable({ threats = [] }) {
  if (!threats.length) {
    return (
      <div className="card p-6 text-center text-slate-400 text-sm">
        No specific threats identified this week.
      </div>
    )
  }

  // Sort: critical → high → medium → low
  const order = { critical: 0, high: 1, medium: 2, low: 3 }
  const sorted = [...threats].sort((a, b) =>
    (order[a.severity?.toLowerCase()] ?? 4) - (order[b.severity?.toLowerCase()] ?? 4)
  )

  return (
    <div className="card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
        <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        <h2 className="text-base font-bold text-slate-800">Top Threats Detected</h2>
        <span className="ml-auto text-xs text-slate-400">{threats.length} threat type{threats.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="text-left px-6 py-3 w-40">Threat Type</th>
              <th className="text-left px-4 py-3 w-28">Severity</th>
              <th className="text-left px-4 py-3">What It Means</th>
              <th className="text-left px-4 py-3 w-72">Recommended Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((threat, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-800 whitespace-nowrap">{threat.type}</td>
                <td className="px-4 py-4"><SeverityBadge severity={threat.severity} /></td>
                <td className="px-4 py-4 text-slate-600 leading-relaxed">{threat.plain_english}</td>
                <td className="px-4 py-4">
                  <div className="flex items-start gap-2">
                    <ActionIcon />
                    <span className="text-blue-700 font-medium leading-relaxed">{threat.action}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-slate-100">
        {sorted.map((threat, i) => (
          <div key={i} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">{threat.type}</span>
              <SeverityBadge severity={threat.severity} />
            </div>
            <p className="text-sm text-slate-600">{threat.plain_english}</p>
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <ActionIcon />
              <p className="text-sm text-blue-700 font-medium">{threat.action}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
