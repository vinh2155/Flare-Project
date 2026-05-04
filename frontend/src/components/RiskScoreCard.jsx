const LEVEL_CONFIG = {
  low:      { color: '#22c55e', bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-700',  label: 'Low Risk',      desc: 'Situation is under control.' },
  medium:   { color: '#f59e0b', bg: 'bg-amber-50',  border: 'border-amber-200', text: 'text-amber-700',  label: 'Medium Risk',   desc: 'Attention recommended.' },
  high:     { color: '#ef4444', bg: 'bg-red-50',    border: 'border-red-200',   text: 'text-red-700',    label: 'High Risk',     desc: 'Immediate review needed.' },
  critical: { color: '#7c3aed', bg: 'bg-purple-50', border: 'border-purple-200',text: 'text-purple-700', label: 'Critical Risk', desc: 'Urgent action required.' },
}

function GaugeArc({ score, color }) {
  const R = 78
  const cx = 100
  const cy = 100
  const circumference = 2 * Math.PI * R
  const arcLength = (270 / 360) * circumference  // 270° arc
  const dashOffset = arcLength * (1 - Math.min(Math.max(score, 0), 100) / 100)

  return (
    <svg width="200" height="180" viewBox="0 0 200 200" className="overflow-visible">
      {/* Track */}
      <circle
        cx={cx} cy={cy} r={R}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="13"
        strokeDasharray={`${arcLength} ${circumference}`}
        strokeLinecap="round"
        style={{ transform: 'rotate(135deg)', transformOrigin: `${cx}px ${cy}px` }}
      />
      {/* Progress */}
      <circle
        cx={cx} cy={cy} r={R}
        fill="none"
        stroke={color}
        strokeWidth="13"
        strokeDasharray={`${arcLength} ${circumference}`}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        className="gauge-progress"
        style={{ transform: 'rotate(135deg)', transformOrigin: `${cx}px ${cy}px` }}
      />
      {/* Score number */}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="42" fontWeight="800" fill="#1e293b" fontFamily="Inter, sans-serif">
        {score}
      </text>
      <text x={cx} y={cy + 18} textAnchor="middle" fontSize="13" fontWeight="500" fill="#94a3b8" fontFamily="Inter, sans-serif">
        out of 100
      </text>
    </svg>
  )
}

export default function RiskScoreCard({ score, level, eventCount }) {
  const cfg = LEVEL_CONFIG[level] ?? LEVEL_CONFIG.medium

  return (
    <div className={`card p-6 flex flex-col items-center text-center ${cfg.bg} ${cfg.border} border-2`}>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Weekly Risk Score</p>

      <GaugeArc score={score} color={cfg.color} />

      <div className={`mt-1 inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
        <span className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
        {cfg.label}
      </div>

      <p className={`mt-2 text-sm font-medium ${cfg.text}`}>{cfg.desc}</p>

      {eventCount != null && (
        <p className="mt-3 text-xs text-slate-400">{eventCount} threat events this week</p>
      )}
    </div>
  )
}
