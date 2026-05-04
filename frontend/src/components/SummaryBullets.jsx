function BulletIcon({ index }) {
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-blue-500', 'bg-purple-500']
  return (
    <div className={`flex-shrink-0 w-7 h-7 rounded-full ${colors[index % colors.length]} flex items-center justify-center text-white text-xs font-bold`}>
      {index + 1}
    </div>
  )
}

export default function SummaryBullets({ bullets = [] }) {
  if (!bullets.length) return null

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-5">
        <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h2 className="text-base font-bold text-slate-800">This Week in Plain English</h2>
        <span className="ml-auto text-xs text-slate-400 italic">Written for non-technical stakeholders</span>
      </div>

      <div className="space-y-4">
        {bullets.map((bullet, i) => (
          <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
            <BulletIcon index={i} />
            <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{bullet}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
