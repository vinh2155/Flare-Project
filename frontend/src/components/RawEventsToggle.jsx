import { useState } from 'react'

function ChevronIcon({ open }) {
  return (
    <svg
      className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

export default function RawEventsToggle({ events, onOpen }) {
  const [open, setOpen] = useState(false)

  const handleToggle = () => {
    if (!open) onOpen?.()
    setOpen(v => !v)
  }

  return (
    <div className="card overflow-hidden">
      <button
        onClick={handleToggle}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <span className="text-sm font-semibold text-slate-600">Raw Event Data</span>
          <span className="text-xs text-slate-400">(for security analysts)</span>
          {events && (
            <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
              {events.length} events
            </span>
          )}
        </div>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="border-t border-slate-100">
          {!events ? (
            <div className="p-6 text-center text-slate-400 text-sm">Loading events…</div>
          ) : (
            <div className="relative">
              <div className="absolute top-3 right-3 flex gap-2 z-10">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(events, null, 2))
                  }}
                  className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-2 py-1 rounded transition-colors"
                >
                  Copy JSON
                </button>
              </div>
              <pre className="p-6 pt-10 bg-[#0F1923] text-green-400 text-xs leading-relaxed overflow-auto max-h-[500px] font-mono rounded-b-xl">
                {JSON.stringify(events, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
