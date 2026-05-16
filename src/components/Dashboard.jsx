import { motion } from 'framer-motion'
import { Card, Button, Pill, SectionTitle } from './ui.jsx'
import { recentModels, lifetimeStats } from '../data/fakeData.js'

const clusterLoad = [62, 88, 41, 95, 73, 0, 58, 81, 0, 67]

export default function Dashboard({ onCreate }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Command Center</h1>
          <p className="mt-1 text-sm text-slate-400">
            Welcome back. Your edge models are running across 3 deployment targets.
          </p>
        </div>
        <Button onClick={onCreate} className="px-5 py-3 text-base">
          + Create New Training Pipeline
        </Button>
      </div>

      {/* lifetime stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {lifetimeStats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Card className="p-4">
              <div className="text-xs uppercase tracking-wider text-slate-500">{s.label}</div>
              <div className="mt-2 font-mono text-3xl font-bold text-white">
                {s.value}
                <span className="ml-1 text-base text-volt-400">{s.unit}</span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* cluster widget */}
        <Card className="p-5 lg:col-span-1">
          <SectionTitle kicker="Infrastructure" title="GPU / Neuromorphic Clusters" />
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-bold text-emerald-300">8</span>
            <span className="text-slate-500">/ 10 clusters active</span>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {clusterLoad.map((load, i) => (
              <div key={i} className="rounded-md bg-ink-900 p-2 text-center">
                <div className="text-[10px] text-slate-500">N{i + 1}</div>
                <div className="mt-1 h-10 w-full overflow-hidden rounded bg-ink-800">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${load}%` }}
                    transition={{ delay: 0.2 + i * 0.05, duration: 0.6 }}
                    className={`w-full ${load === 0 ? 'bg-ink-700' : 'bg-gradient-to-t from-volt-600 to-volt-400'}`}
                    style={{ marginTop: 'auto' }}
                  />
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-400">
                  {load === 0 ? 'idle' : `${load}%`}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* recent models */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <SectionTitle kicker="Workspace" title="Recent Models" />
            <Pill tone="slate">{recentModels.length} models</Pill>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-ink-700/70">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ink-900 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2 font-medium">Model</th>
                  <th className="px-3 py-2 font-medium">Target HW</th>
                  <th className="px-3 py-2 font-medium">Accuracy</th>
                  <th className="px-3 py-2 font-medium">Power</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentModels.map((m) => (
                  <tr key={m.name} className="border-t border-ink-700/50 hover:bg-ink-800/50">
                    <td className="px-3 py-2.5">
                      <div className="font-mono font-medium text-slate-100">{m.name}</div>
                      <div className="text-[11px] text-slate-500">{m.task}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">{m.hw}</td>
                    <td className="px-3 py-2.5 font-mono text-volt-400">{m.acc}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-300">{m.power}</td>
                    <td className="px-3 py-2.5">
                      {m.status === 'Training' ? (
                        <Pill tone="amber">
                          <span className="dot-live h-1.5 w-1.5 rounded-full bg-amber-400" />
                          Training
                        </Pill>
                      ) : (
                        <Pill tone="green">Deployed</Pill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
