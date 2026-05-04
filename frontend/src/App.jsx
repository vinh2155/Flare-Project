import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import RiskScoreCard from './components/RiskScoreCard'
import SummaryBullets from './components/SummaryBullets'
import ThreatsTable from './components/ThreatsTable'
import TrendChart from './components/TrendChart'
import RawEventsToggle from './components/RawEventsToggle'

const POLL_INTERVAL = 60 * 60 * 1000 // re-fetch every hour

export default function App() {
  const [digest, setDigest] = useState(null)
  const [rawEvents, setRawEvents] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const fetchDigest = useCallback(async () => {
    try {
      const res = await fetch('/api/digest')
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.detail || `HTTP ${res.status}`)
      }
      const data = await res.json()
      setDigest(data)
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchRawEvents = useCallback(async () => {
    try {
      const res = await fetch('/api/raw-events')
      if (!res.ok) return
      const data = await res.json()
      setRawEvents(data.events)
    } catch {
      // non-critical, silently ignore
    }
  }, [])

  useEffect(() => {
    fetchDigest()
    const interval = setInterval(fetchDigest, POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [fetchDigest])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await fetch('/api/refresh', { method: 'POST' })
      await fetchDigest()
      await fetchRawEvents()
    } finally {
      setRefreshing(false)
    }
  }

  const handleShowRaw = () => {
    if (!rawEvents) fetchRawEvents()
  }

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header loading />
        <div className="flex-1 flex flex-col items-center justify-center gap-5 text-slate-500">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
            <div className="absolute inset-0 rounded-full border-4 border-t-orange-500 animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-700">Analyzing your threat landscape…</p>
            <p className="text-sm mt-1">Fetching events · Running AI analysis · Building your digest</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="card max-w-md w-full p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Unable to load digest</h2>
            <p className="text-sm text-slate-500 mb-6 font-mono bg-slate-100 p-3 rounded-lg">{error}</p>
            <p className="text-sm text-slate-500 mb-6">
              Make sure the backend is running and your <code className="bg-slate-100 px-1 rounded">.env</code> is configured. Use <code className="bg-slate-100 px-1 rounded">MOCK_MODE=true</code> to run without a Flare API key.
            </p>
            <button
              onClick={() => { setLoading(true); setError(null); fetchDigest() }}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const dateRange = (() => {
    const now = new Date()
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
    return `${weekAgo.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  })()

  // ── Main view ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        dateRange={dateRange}
        lastUpdated={digest.last_updated}
        eventCount={digest.event_count}
        mockMode={digest.mock_mode}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Row 1: Risk Score + Executive Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <RiskScoreCard
            score={digest.risk_score}
            level={digest.risk_level}
            eventCount={digest.event_count}
          />
          <div className="lg:col-span-2 card p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Board-Ready Summary</p>
              <p className="text-slate-700 text-lg leading-relaxed font-medium">{digest.executive_narrative}</p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
              <span className="text-xs text-slate-400">Powered by</span>
              <span className="text-xs font-bold text-slate-600">Flare Threat Intelligence</span>
              <span className="text-xs text-slate-300">·</span>
              <span className="text-xs font-bold text-slate-600">Claude AI Analysis</span>
            </div>
          </div>
        </div>

        {/* Row 2: Plain-English Bullets */}
        <SummaryBullets bullets={digest.summary_bullets} />

        {/* Row 3: Trend Chart */}
        <TrendChart dailyCounts={digest.daily_counts} />

        {/* Row 4: Threats Table */}
        <ThreatsTable threats={digest.threats} />

        {/* Row 5: Raw Events (analyst toggle) */}
        <RawEventsToggle events={rawEvents} onOpen={handleShowRaw} />

      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-4 border-t border-slate-200">
        <p className="text-xs text-slate-400 text-center">
          Flare Executive Digest · Confidential · Generated {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </footer>
    </div>
  )
}
