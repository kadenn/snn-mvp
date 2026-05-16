import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Logo, Pill } from './components/ui.jsx'
import Dashboard from './components/Dashboard.jsx'
import Wizard from './components/Wizard.jsx'
import TrainingMonitor from './components/TrainingMonitor.jsx'
import Results from './components/Results.jsx'

const defaultConfig = {
  fileName: null,
  hardware: 'loihi',
  neuron: 'alif',
  membraneTau: 20,
  synapticTau: 5,
  hiddenLayers: 2,
  neuronsPerLayer: 512,
  lowRank: true,
  controlRate: 1000,
  encoding: 'rate',
  decoding: 'lowpass',
  torqueLimit: 40,
  jointLimit: 165,
}

export default function App() {
  const [view, setView] = useState('dashboard') // dashboard | wizard | training | results
  const [config, setConfig] = useState(defaultConfig)

  const reset = () => {
    setConfig(defaultConfig)
    setView('dashboard')
  }

  return (
    <div className="relative z-10 flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-ink-700/70 bg-ink-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <button onClick={reset} className="cursor-pointer">
            <Logo />
          </button>
          <div className="flex items-center gap-4">
            <Pill tone="green">
              <span className="dot-live h-1.5 w-1.5 rounded-full bg-emerald-400" />
              8/10 clusters online
            </Pill>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-ink-800 text-xs font-bold text-volt-400 ring-1 ring-ink-700">
                CS
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-200">Control Systems</div>
                <div className="text-[10px] text-slate-500">Atlas Robotics · Pro</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {view === 'dashboard' && <Dashboard onCreate={() => setView('wizard')} />}
            {view === 'wizard' && (
              <Wizard
                config={config}
                setConfig={setConfig}
                onCancel={reset}
                onLaunch={() => setView('training')}
              />
            )}
            {view === 'training' && (
              <TrainingMonitor config={config} onComplete={() => setView('results')} />
            )}
            {view === 'results' && (
              <Results config={config} onDone={reset} onRetrain={() => setView('wizard')} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-ink-700/60 py-4 text-center text-xs text-slate-600">
        NeuroForge — SNN Training-as-a-Service · demo environment · simulated compute
      </footer>
    </div>
  )
}
