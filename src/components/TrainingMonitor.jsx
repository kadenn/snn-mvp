import { useEffect, useRef, useState } from 'react'
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { Card, Pill, SectionTitle } from './ui.jsx'
import { generateLossCurve, buildLogLine, bootLogs, hardwareOptions } from '../data/fakeData.js'

const TICK_MS = 220
const GRID_COLS = 22
const GRID_ROWS = 10
const CELL_COUNT = GRID_COLS * GRID_ROWS

function Terminal({ lines }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [lines])
  return (
    <div
      ref={ref}
      className="h-64 overflow-y-auto rounded-lg bg-black/80 p-3 font-mono text-[11px] leading-relaxed ring-1 ring-ink-700"
    >
      {lines.map((l, i) => (
        <div key={i} className="whitespace-pre-wrap">
          <span className="text-emerald-500">›</span>{' '}
          <span className={l.startsWith('$') ? 'text-volt-400' : 'text-slate-400'}>{l}</span>
        </div>
      ))}
      <div className="inline-block h-3 w-2 animate-pulse bg-volt-400" />
    </div>
  )
}

function SpikeHeatmap({ progress }) {
  const [cells, setCells] = useState(() => new Array(CELL_COUNT).fill(0.15))
  useEffect(() => {
    const id = setInterval(() => {
      // as training progresses, firing pattern stabilizes (less random churn)
      const churn = 1 - progress * 0.85
      setCells((prev) =>
        prev.map((v) => {
          if (Math.random() > 0.35 + progress * 0.4) return v // settled cells hold
          const target = 0.1 + Math.random() * Math.random()
          return v + (target - v) * (0.4 + churn * 0.6)
        }),
      )
    }, 140)
    return () => clearInterval(id)
  }, [progress])

  return (
    <div
      className="grid gap-[3px]"
      style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0,1fr))` }}
    >
      {cells.map((v, i) => (
        <div
          key={i}
          className="aspect-square rounded-[2px]"
          style={{
            background: `rgba(56,232,255,${0.06 + v * 0.92})`,
            boxShadow: v > 0.7 ? '0 0 5px rgba(56,232,255,0.7)' : 'none',
          }}
        />
      ))}
    </div>
  )
}

function Stat({ label, value, tone = 'text-white' }) {
  return (
    <div className="rounded-lg bg-ink-900/70 px-3 py-2 ring-1 ring-ink-700">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`font-mono text-lg font-bold ${tone}`}>{value}</div>
    </div>
  )
}

export default function TrainingMonitor({ config, onComplete }) {
  const curveRef = useRef(generateLossCurve(80))
  const [idx, setIdx] = useState(1)
  const [logs, setLogs] = useState(bootLogs)
  const done = idx >= curveRef.current.length
  const progress = Math.min(1, idx / curveRef.current.length)
  const data = curveRef.current.slice(0, idx)
  const last = data[data.length - 1] || curveRef.current[0]
  const hwName = hardwareOptions.find((h) => h.id === config.hardware)?.name

  useEffect(() => {
    if (done) {
      const t = setTimeout(onComplete, 1400)
      return () => clearTimeout(t)
    }
    const id = setInterval(() => {
      setIdx((i) => {
        const next = i + 1
        const pt = curveRef.current[Math.min(i, curveRef.current.length - 1)]
        setLogs((l) => [...l, buildLogLine(pt)].slice(-120))
        return next
      })
    }, TICK_MS)
    return () => clearInterval(id)
  }, [done, onComplete])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white">Live Training Monitor</h1>
            {done ? (
              <Pill tone="green">✓ converged</Pill>
            ) : (
              <Pill tone="amber">
                <span className="dot-live h-1.5 w-1.5 rounded-full bg-amber-400" />
                running
              </Pill>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            {config.neuron === 'alif' ? 'Adaptive LIF' : 'Standard LIF'} ·{' '}
            {config.hiddenLayers}×{config.neuronsPerLayer} · target {hwName}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Epoch" value={`${last.epoch}/100`} tone="text-volt-400" />
          <Stat label="Loss" value={last.loss.toFixed(4)} />
          <Stat label="On-Target" value={`${last.onTarget.toFixed(1)}%`} tone="text-emerald-300" />
          <Stat label="Throughput" value={`${(11.2 + Math.random() * 2).toFixed(1)}k sp/s`} />
        </div>
      </div>

      {/* progress bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{done ? 'Training complete — finalizing model' : 'Backpropagating through time…'}</span>
          <span className="font-mono text-volt-400">{Math.round(progress * 100)}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-volt-600 via-volt-400 to-emerald-400 transition-all"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* loss chart */}
        <Card className="p-5">
          <SectionTitle kicker="Optimization" title="Training Loss" />
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid stroke="#1e2a47" strokeDasharray="3 3" />
                <XAxis dataKey="epoch" stroke="#4b5b80" fontSize={11} />
                <YAxis stroke="#4b5b80" fontSize={11} domain={[0, 1]} />
                <Tooltip
                  contentStyle={{
                    background: '#0f1626', border: '1px solid #1e2a47',
                    borderRadius: 8, fontSize: 12,
                  }}
                />
                <Line
                  type="monotone" dataKey="loss" stroke="#38e8ff" strokeWidth={2}
                  dot={false} isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* task metric chart */}
        <Card className="p-5">
          <SectionTitle kicker="Task Metric" title="Time on Target" />
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="onTargetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e2a47" strokeDasharray="3 3" />
                <XAxis dataKey="epoch" stroke="#4b5b80" fontSize={11} />
                <YAxis stroke="#4b5b80" fontSize={11} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: '#0f1626', border: '1px solid #1e2a47',
                    borderRadius: 8, fontSize: 12,
                  }}
                />
                <Area
                  type="monotone" dataKey="onTarget" stroke="#34d399" strokeWidth={2}
                  fill="url(#onTargetFill)" isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* terminal */}
        <Card className="p-5">
          <SectionTitle kicker="Compute Node N4" title="Training Log" />
          <div className="mt-3">
            <Terminal lines={logs} />
          </div>
        </Card>

        {/* spike heatmap */}
        <Card className="p-5">
          <SectionTitle
            kicker="Layer 2 Activity"
            title="Spike Firing Rates"
            sub="Per-neuron firing rate — stabilizes as the network converges."
          />
          <div className="mt-4">
            <SpikeHeatmap progress={progress} />
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500">
            <span>low</span>
            <div className="h-2 flex-1 rounded-full bg-gradient-to-r from-volt-500/10 to-volt-400" />
            <span>high firing rate</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
