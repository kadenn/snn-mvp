import { motion } from 'framer-motion'

export function Card({ children, className = '', ...rest }) {
  return (
    <div
      className={`relative rounded-xl border border-ink-700/70 bg-ink-850/70 backdrop-blur-sm shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export function Button({ children, variant = 'primary', className = '', ...rest }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed select-none'
  const styles = {
    primary:
      'bg-volt-500 text-ink-950 hover:bg-volt-400 shadow-[0_0_22px_-6px_var(--color-volt-400)]',
    ghost: 'border border-ink-700 text-slate-200 hover:bg-ink-800 hover:border-ink-700',
    danger: 'border border-rose-500/40 text-rose-300 hover:bg-rose-500/10',
  }
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Pill({ children, tone = 'volt' }) {
  const tones = {
    volt: 'bg-volt-500/12 text-volt-400 border-volt-500/30',
    green: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
    slate: 'bg-ink-800 text-slate-400 border-ink-700',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function SectionTitle({ kicker, title, sub }) {
  return (
    <div className="mb-1">
      {kicker && (
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-volt-400/80">
          {kicker}
        </div>
      )}
      <h2 className="mt-1 text-xl font-bold tracking-tight text-white">{title}</h2>
      {sub && <p className="mt-1 text-sm text-slate-400">{sub}</p>}
    </div>
  )
}

export function Slider({ label, value, min, max, step, unit, onChange }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-sm text-slate-300">{label}</label>
        <span className="font-mono text-sm text-volt-400">
          {value}
          <span className="text-slate-500"> {unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-volt-400
          [&::-webkit-slider-thumb]:shadow-[0_0_10px_var(--color-volt-400)] [&::-webkit-slider-thumb]:cursor-pointer"
        style={{
          background: `linear-gradient(90deg, var(--color-volt-500) ${pct}%, var(--color-ink-700) ${pct}%)`,
        }}
      />
    </div>
  )
}

export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        checked ? 'bg-volt-500' : 'bg-ink-700'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 600, damping: 34 }}
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
        style={{ left: checked ? 22 : 2 }}
      />
    </button>
  )
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-8 w-8 place-items-center rounded-lg bg-volt-500/15 ring-1 ring-volt-500/40">
        <span className="text-lg">⚡</span>
      </div>
      <div className="leading-tight">
        <div className="text-sm font-bold tracking-tight text-white">NeuroForge</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
          SNN Training Cloud
        </div>
      </div>
    </div>
  )
}
