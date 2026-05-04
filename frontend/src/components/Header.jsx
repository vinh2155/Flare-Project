function ShieldIcon() {
  return (
    <svg className="w-6 h-6 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  )
}

function RefreshIcon({ spinning }) {
  return (
    <svg
      className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  )
}

export default function Header({ loading, dateRange, lastUpdated, eventCount, mockMode, refreshing, onRefresh }) {
  const lastUpdatedLabel = lastUpdated
    ? (() => {
        const mins = Math.round((Date.now() / 1000 - lastUpdated) / 60)
        if (mins < 1) return 'just now'
        if (mins < 60) return `${mins}m ago`
        return `${Math.round(mins / 60)}h ago`
      })()
    : null

  return (
    <header className="bg-[#0F1923] border-b border-white/10 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <ShieldIcon />
          <div>
            <span className="text-white font-bold text-lg tracking-tight">Flare</span>
            <span className="text-orange-400 font-bold text-lg tracking-tight"> Executive Digest</span>
          </div>
          {mockMode && (
            <span className="ml-2 text-xs font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full">
              DEMO DATA
            </span>
          )}
        </div>

        {/* Right: Meta + Refresh */}
        {!loading && (
          <div className="flex items-center gap-4">
            {dateRange && (
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-slate-300 text-sm font-medium">{dateRange}</span>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {lastUpdatedLabel && <span>Updated {lastUpdatedLabel}</span>}
                  {eventCount != null && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span>{eventCount} events analyzed</span>
                    </>
                  )}
                </div>
              </div>
            )}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50"
              >
                <RefreshIcon spinning={refreshing} />
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
