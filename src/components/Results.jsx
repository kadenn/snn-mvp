import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Card, Button, Pill, SectionTitle } from './ui.jsx'
import { apiSnippet, hardwareOptions, generateTrajectory } from '../data/fakeData.js'

const comparison = [
  { metric: 'Task Success Rate', baseline: '91.4 %', snn: '98.2 %' },
  { metric: 'Tracking Error (RMSE)', baseline: '3.8°', snn: '0.74°' },
  { metric: 'Inference Latency', baseline: '8.7 ms', snn: '1.4 ms' },
  { metric: 'Power Draw', baseline: '180 mW', snn: '15 mW' },
  { metric: 'Energy / Inference', baseline: '41 µJ', snn: '3.6 µJ' },
  { metric: 'Model Size', baseline: '24.0 MB', snn: '3.8 MB' },
  { metric: 'Control Jitter', baseline: '4.2 ms', snn: '0.6 ms' },
]

function exportModel() {
  const stamp = new Date().toISOString()
  const body = [
    '# NeuroForge — compiled SNN edge model (demo artifact)',
    `# generated: ${stamp}`,
    '# format: ONNX (spiking-ir profile)',
    '#',
    '# This is a mock export from the NeuroForge demo environment.',
    '# In production this would be a binary .onnx model file.',
    '',
    'ONNX_SPIKING_IR v1.4',
    'model: arm_reach_v3_alif',
    'neuron: ALIF  tau_m=20ms  tau_s=5ms',
    'topology: 7 -> 512 -> 512 -> 7',
    'quantization: int8  low_rank: enabled',
    'checksum: 0x9F2C4A11',
  ].join('\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'application/octet-stream' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'arm_reach_v3_alif.onnx'
  a.click()
  URL.revokeObjectURL(url)
}

export default function Results({ config, onDone, onRetrain }) {
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const hwName = hardwareOptions.find((h) => h.id === config.hardware)?.name
  const traj = useMemo(() => generateTrajectory(), [])
  const rmse = useMemo(() => {
    const s = traj.reduce((a, p) => a + (p.actual - p.ref) ** 2, 0)
    return Math.sqrt(s / traj.length).toFixed(2)
  }, [traj])

  const copy = () => {
    navigator.clipboard?.writeText(apiSnippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      >
        <Card className="overflow-hidden p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-2xl ring-1 ring-emerald-500/40">
                ✓
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Training Complete
                </h1>
                <p className="text-sm text-slate-400">
                  <span className="font-mono text-volt-400">arm_reach_v3_alif</span> converged in
                  100 epochs · compiled for {hwName}
                </p>
              </div>
            </div>
            <Pill tone="green">98.2% success rate</Pill>
          </div>
        </Card>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* comparison */}
        <Card className="p-5 lg:col-span-2">
          <SectionTitle
            kicker="Evaluation"
            title="Baseline vs. NeuroForge SNN"
            sub="Your classical control policy compared against the trained spiking model."
          />
          <div className="mt-4 overflow-hidden rounded-lg border border-ink-700/70">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ink-900 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2 font-medium">Metric</th>
                  <th className="px-4 py-2 font-medium">Baseline</th>
                  <th className="px-4 py-2 font-medium">SNN</th>
                  <th className="px-4 py-2 font-medium">Δ</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((r, i) => (
                  <motion.tr
                    key={r.metric}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.07 }}
                    className="border-t border-ink-700/50"
                  >
                    <td className="px-4 py-2.5 text-slate-200">{r.metric}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-400">{r.baseline}</td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-emerald-300">{r.snn}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-emerald-400">▲ improved</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* export */}
        <Card className="flex flex-col p-5">
          <SectionTitle kicker="Deploy" title="Export Edge Model" />
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Format</span>
              <span className="font-mono text-slate-200">.onnx (spiking-ir)</span>
            </div>
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Compiled size</span>
              <span className="font-mono text-volt-400">3.8 MB</span>
            </div>
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Power draw</span>
              <span className="font-mono text-volt-400">15 mW</span>
            </div>
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Energy / inference</span>
              <span className="font-mono text-volt-400">3.6 µJ</span>
            </div>
          </div>
          <div className="mt-4 flex-1" />
          <Button
            onClick={() => {
              exportModel()
              setDownloaded(true)
            }}
            className="w-full py-3"
          >
            {downloaded ? '✓ Downloaded — Compile Again' : '⬇ Compile & Download Edge Model'}
          </Button>
          <p className="mt-2 text-center text-[11px] text-slate-600">
            Deployable to {hwName} via the NeuroForge runtime.
          </p>
        </Card>
      </div>

      {/* closed-loop tracking */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle
            kicker="Closed-Loop Validation"
            title="Joint Tracking — Reference vs. SNN Policy"
            sub="Held-out trajectory · joint 4 angle over a 2 s manipulation episode."
          />
          <div className="rounded-lg bg-ink-900/70 px-3 py-2 text-right ring-1 ring-ink-700">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Tracking RMSE</div>
            <div className="font-mono text-lg font-bold text-emerald-300">{rmse}°</div>
          </div>
        </div>
        <div className="mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={traj}>
              <CartesianGrid stroke="#1e2a47" strokeDasharray="3 3" />
              <XAxis
                dataKey="t" stroke="#4b5b80" fontSize={11} unit=" s"
                tick={{ fontSize: 11 }}
              />
              <YAxis stroke="#4b5b80" fontSize={11} unit="°" />
              <Tooltip
                contentStyle={{
                  background: '#0f1626', border: '1px solid #1e2a47',
                  borderRadius: 8, fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone" dataKey="ref" name="Reference" stroke="#64748b"
                strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false}
              />
              <Line
                type="monotone" dataKey="actual" name="SNN policy" stroke="#38e8ff"
                strokeWidth={2} dot={false} isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          Outputs hard-clamped to the configured safety envelope (±{config.jointLimit}° ·{' '}
          {config.torqueLimit} N·m). No deadline misses across the episode.
        </div>
      </Card>

      {/* API snippet */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <SectionTitle kicker="Integration" title="Load the Model" />
          <Button variant="ghost" onClick={copy}>
            {copied ? '✓ Copied' : 'Copy'}
          </Button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-black/80 p-4 font-mono text-[12px] leading-relaxed text-slate-300 ring-1 ring-ink-700">
{apiSnippet}
        </pre>
      </Card>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onRetrain}>
          ↺ Tune & Retrain
        </Button>
        <Button onClick={onDone}>Back to Command Center →</Button>
      </div>
    </div>
  )
}
