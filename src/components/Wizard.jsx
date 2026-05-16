import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, Button, Pill, SectionTitle, Slider, Toggle } from './ui.jsx'
import { hardwareOptions, encodingOptions, decodingOptions } from '../data/fakeData.js'

function Stepper({ step }) {
  const steps = ['Data & Hardware', 'Network Config', 'Train']
  return (
    <div className="flex items-center gap-3">
      {steps.map((label, i) => {
        const n = i + 1
        const state = n < step ? 'done' : n === step ? 'active' : 'todo'
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-colors ${
                  state === 'done'
                    ? 'bg-emerald-500 text-ink-950'
                    : state === 'active'
                      ? 'bg-volt-500 text-ink-950'
                      : 'bg-ink-800 text-slate-500 ring-1 ring-ink-700'
                }`}
              >
                {state === 'done' ? '✓' : n}
              </div>
              <span
                className={`text-sm font-medium ${
                  state === 'todo' ? 'text-slate-600' : 'text-slate-200'
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="h-px w-8 bg-ink-700" />}
          </div>
        )
      })}
    </div>
  )
}

/* ---- Step 1: data upload + hardware ---- */
function DataStep({ config, setConfig }) {
  const inputRef = useRef(null)
  const [phase, setPhase] = useState('idle') // idle | uploading | validating | ready
  const [progress, setProgress] = useState(0)

  const ingest = (name) => {
    setConfig((c) => ({ ...c, fileName: name }))
    setPhase('uploading')
    setProgress(0)
    const up = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(up)
          setPhase('validating')
          setTimeout(() => setPhase('ready'), 2000) // fake dataset validation
          return 100
        }
        return Math.min(100, p + 9 + Math.random() * 14)
      })
    }, 90)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-5">
        <SectionTitle
          kicker="Step 1"
          title="Upload Training Dataset"
          sub="Kinematic trajectory logs from your robot's simulation."
        />
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => ingest(e.target.files?.[0]?.name || 'kinematics_trajectory_data.csv')}
        />

        {phase === 'idle' && (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              ingest(e.dataTransfer.files?.[0]?.name || 'kinematics_trajectory_data.csv')
            }}
            className="mt-4 grid cursor-pointer place-items-center rounded-xl border-2 border-dashed border-ink-700 bg-ink-900/50 px-6 py-12 text-center transition-colors hover:border-volt-500/60 hover:bg-volt-500/5"
          >
            <div className="text-3xl">📁</div>
            <div className="mt-2 text-sm font-medium text-slate-200">
              Drag & drop or <span className="text-volt-400">browse</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">.csv · .npz · .rosbag — up to 2 GB</div>
          </div>
        )}

        {phase !== 'idle' && (
          <div className="mt-4 rounded-xl border border-ink-700 bg-ink-900/50 p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono text-sm text-slate-200">📄 {config.fileName}</div>
              {phase === 'uploading' && <span className="font-mono text-xs text-volt-400">{Math.round(progress)}%</span>}
              {phase === 'validating' && <Pill tone="amber">validating…</Pill>}
              {phase === 'ready' && <Pill tone="green">✓ verified</Pill>}
            </div>
            {phase === 'uploading' && (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ink-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-volt-600 to-volt-400 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
            <AnimatePresence>
              {phase === 'ready' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 grid grid-cols-3 gap-2 text-center"
                >
                  {[
                    ['Samples', '184,320'],
                    ['Joints / DoF', '7'],
                    ['Duration', '6.4 h'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-ink-800 py-2">
                      <div className="font-mono text-sm text-volt-400">{v}</div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <SectionTitle
          kicker="Step 1"
          title="Target Edge Hardware"
          sub="The model will be compiled and quantized for this deployment target."
        />
        <div className="mt-4 space-y-2.5">
          {hardwareOptions.map((hw) => {
            const sel = config.hardware === hw.id
            return (
              <button
                key={hw.id}
                onClick={() => setConfig((c) => ({ ...c, hardware: hw.id }))}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                  sel
                    ? 'border-volt-500/60 bg-volt-500/10'
                    : 'border-ink-700 bg-ink-900/40 hover:border-ink-700 hover:bg-ink-800'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-slate-100">{hw.name}</div>
                  <div className="text-xs text-slate-500">{hw.note}</div>
                </div>
                <div
                  className={`grid h-5 w-5 place-items-center rounded-full border ${
                    sel ? 'border-volt-400 bg-volt-500 text-ink-950' : 'border-ink-700'
                  }`}
                >
                  {sel && <span className="text-[10px]">✓</span>}
                </div>
              </button>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

/* ---- Step 2: hyperparameters ---- */
function ConfigStep({ config, setConfig }) {
  const set = (k) => (v) => setConfig((c) => ({ ...c, [k]: v }))
  const params = +config.hiddenLayers * +config.neuronsPerLayer * 0.62
  const sizeMb = (params * (config.lowRank ? 0.4 : 1) * 0.012).toFixed(1)

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2">
        <SectionTitle
          kicker="Step 2"
          title="SNN Hyperparameters"
          sub="Spiking dynamics and topology for the network."
        />

        <div className="mt-5 space-y-6">
          {/* neuron type */}
          <div>
            <div className="text-sm text-slate-300">Neuron Model</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                ['lif', 'Standard LIF', 'Leaky integrate-and-fire'],
                ['alif', 'Adaptive LIF', 'ALIF · spike-rate adaptation'],
              ].map(([id, name, note]) => {
                const sel = config.neuron === id
                return (
                  <button
                    key={id}
                    onClick={() => set('neuron')(id)}
                    className={`rounded-lg border px-4 py-3 text-left transition-colors ${
                      sel ? 'border-volt-500/60 bg-volt-500/10' : 'border-ink-700 bg-ink-900/40 hover:bg-ink-800'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-100">{name}</div>
                    <div className="text-xs text-slate-500">{note}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* time constants */}
          <div className="grid gap-6 sm:grid-cols-2">
            <Slider
              label="Membrane Time Constant (τ_m)"
              value={config.membraneTau}
              min={2}
              max={60}
              step={1}
              unit="ms"
              onChange={set('membraneTau')}
            />
            <Slider
              label="Synaptic Time Constant (τ_s)"
              value={config.synapticTau}
              min={1}
              max={30}
              step={1}
              unit="ms"
              onChange={set('synapticTau')}
            />
          </div>

          {/* topology */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-300">Hidden Layers</label>
              <input
                type="number"
                min={1}
                max={8}
                value={config.hiddenLayers}
                onChange={(e) => set('hiddenLayers')(+e.target.value)}
                className="mt-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-volt-500"
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">Neurons per Layer</label>
              <input
                type="number"
                min={32}
                max={2048}
                step={32}
                value={config.neuronsPerLayer}
                onChange={(e) => set('neuronsPerLayer')(+e.target.value)}
                className="mt-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-volt-500"
              />
            </div>
          </div>

          {/* low-rank toggle */}
          <div className="flex items-center justify-between rounded-lg border border-ink-700 bg-ink-900/40 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-100">
                Enable Low-Rank Factorization
              </div>
              <div className="text-xs text-slate-500">
                Compress weight matrices to shrink the edge model ~2.5×.
              </div>
            </div>
            <Toggle checked={config.lowRank} onChange={set('lowRank')} />
          </div>
        </div>
      </Card>

      {/* estimate panel */}
      <Card className="p-5">
        <SectionTitle kicker="Estimate" title="Compiled Model" />
        <div className="mt-4 space-y-3">
          {[
            ['Parameters', `${(params / 1000).toFixed(1)} K`],
            ['Edge model size', `${sizeMb} MB`],
            ['Est. inference latency', `${(0.6 + +config.hiddenLayers * 0.3).toFixed(1)} ms`],
            ['Est. energy / inference', `${(7 + +config.hiddenLayers * 2.4).toFixed(1)} µJ`],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between border-b border-ink-700/50 pb-2">
              <span className="text-sm text-slate-400">{k}</span>
              <span className="font-mono text-sm text-volt-400">{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-volt-500/8 p-3 text-xs text-slate-400 ring-1 ring-volt-500/20">
          ⚡ Spiking inference is event-driven — power scales with spike activity, not clock rate.
        </div>
      </Card>

      {/* control interface + safety */}
      <ControlSafetyCard config={config} set={set} />
    </div>
  )
}

function selectClass() {
  return 'mt-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-volt-500'
}

function ControlSafetyCard({ config, set }) {
  const periodMs = 1000 / config.controlRate
  const wcetMs = 0.34 + config.hiddenLayers * 0.26 + (config.encoding === 'temporal' ? -0.08 : 0)
  const headroom = ((periodMs - wcetMs) / periodMs) * 100
  const meetsRt = wcetMs < periodMs

  return (
    <Card className="p-5 lg:col-span-3">
      <SectionTitle
        kicker="Step 2"
        title="Control Interface & Safety"
        sub="How the SNN couples to the robot's real-time control loop — and its operating envelope."
      />
      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        {/* control interface */}
        <div className="space-y-5">
          <Slider
            label="Control Loop Rate"
            value={config.controlRate}
            min={100}
            max={2000}
            step={100}
            unit="Hz"
            onChange={set('controlRate')}
          />
          <div>
            <label className="text-sm text-slate-300">Input Encoding (sensor → spikes)</label>
            <select
              value={config.encoding}
              onChange={(e) => set('encoding')(e.target.value)}
              className={selectClass()}
            >
              {encodingOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} — {o.note}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300">Output Decoding (spikes → torque)</label>
            <select
              value={config.decoding}
              onChange={(e) => set('decoding')(e.target.value)}
              className={selectClass()}
            >
              {decodingOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} — {o.note}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* safety envelope */}
        <div className="space-y-5">
          <div>
            <label className="text-sm text-slate-300">Per-Joint Torque Limit</label>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                min={5}
                max={200}
                value={config.torqueLimit}
                onChange={(e) => set('torqueLimit')(+e.target.value)}
                className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-volt-500"
              />
              <span className="text-sm text-slate-500">N·m</span>
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-300">Joint Angle Limit (±)</label>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                min={30}
                max={360}
                value={config.jointLimit}
                onChange={(e) => set('jointLimit')(+e.target.value)}
                className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-volt-500"
              />
              <span className="text-sm text-slate-500">deg</span>
            </div>
          </div>
          <div className="rounded-lg bg-amber-500/8 p-3 text-xs text-amber-200/80 ring-1 ring-amber-500/20">
            🛡️ Outputs are hard-clamped to this envelope at the runtime layer — the SNN can
            never command past torque/angle limits.
          </div>
        </div>

        {/* real-time guarantee */}
        <div className="rounded-xl border border-ink-700 bg-ink-900/50 p-4">
          <div className="text-xs uppercase tracking-wider text-slate-500">
            Real-Time Guarantee
          </div>
          <div className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Loop period (deadline)</span>
              <span className="font-mono text-slate-200">{periodMs.toFixed(2)} ms</span>
            </div>
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Worst-case exec. time</span>
              <span className="font-mono text-volt-400">{wcetMs.toFixed(2)} ms</span>
            </div>
            <div className="flex justify-between border-b border-ink-700/50 pb-2">
              <span className="text-slate-400">Timing headroom</span>
              <span className="font-mono text-slate-200">{headroom.toFixed(0)} %</span>
            </div>
          </div>
          <div className="mt-3">
            {meetsRt ? (
              <Pill tone="green">✓ deadline met · 99.9% &lt; {periodMs.toFixed(2)} ms</Pill>
            ) : (
              <Pill tone="amber">⚠ WCET exceeds deadline — reduce layers or rate</Pill>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

export default function Wizard({ config, setConfig, onCancel, onLaunch }) {
  const [step, setStep] = useState(1)
  const canAdvance = step === 1 ? !!config.fileName : true

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-white">New Training Pipeline</h1>
        <Stepper step={step} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
        >
          {step === 1 && <DataStep config={config} setConfig={setConfig} />}
          {step === 2 && <ConfigStep config={config} setConfig={setConfig} />}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={step === 1 ? onCancel : () => setStep(1)}>
          {step === 1 ? 'Cancel' : '← Back'}
        </Button>
        {step === 1 ? (
          <Button disabled={!canAdvance} onClick={() => setStep(2)}>
            Continue to Network Config →
          </Button>
        ) : (
          <Button onClick={onLaunch}>▶ Start Training</Button>
        )}
      </div>
    </div>
  )
}
