// All data is mocked. No backend.

export const recentModels = [
  { name: 'Arm_Reach_v2_ALIF', task: 'Manipulation', hw: 'Intel Loihi 2', acc: '98.2%', power: '14 mW', status: 'Deployed' },
  { name: 'Drone_Hover_SNN', task: 'Stabilization', hw: 'BrainChip Akida', acc: '96.7%', power: '9 mW', status: 'Deployed' },
  { name: 'Gripper_Force_LIF', task: 'Force control', hw: 'Generic ARM Cortex', acc: '94.1%', power: '22 mW', status: 'Training' },
  { name: 'Quad_Gait_v4', task: 'Locomotion', hw: 'Intel Loihi 2', acc: '97.5%', power: '11 mW', status: 'Deployed' },
  { name: 'Conveyor_Sort_SNN', task: 'Classification', hw: 'BrainChip Akida', acc: '99.1%', power: '7 mW', status: 'Deployed' },
]

export const hardwareOptions = [
  { id: 'arm', name: 'Generic ARM Cortex-M55', note: 'Ethos-U55 NPU · widest compatibility' },
  { id: 'loihi', name: 'Intel Loihi 2', note: 'Native neuromorphic · lowest latency' },
  { id: 'akida', name: 'BrainChip Akida AKD1500', note: 'Event-driven · lowest power draw' },
  { id: 'jetson', name: 'NVIDIA Jetson Orin Nano', note: 'GPU-emulated spiking · prototyping' },
]

export const lifetimeStats = [
  { label: 'Total Power Saved', value: '450', unit: 'kWh' },
  { label: 'Models Trained', value: '1,284', unit: '' },
  { label: 'Avg. Energy Cut', value: '11.4', unit: '×' },
  { label: 'Edge Deployments', value: '317', unit: '' },
]

// Pre-computed decreasing loss curve with mild noise.
export function generateLossCurve(points = 80) {
  const out = []
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1)
    const base = 0.92 * Math.exp(-3.4 * t) + 0.028
    const noise = (Math.random() - 0.5) * 0.05 * (1 - t)
    const epoch = Math.round(t * 100)
    out.push({
      epoch,
      loss: Math.max(0.012, +(base + noise).toFixed(4)),
      // task metric: "time on target" climbing toward ~98%
      onTarget: +(Math.min(98.6, 18 + 82 * (1 - Math.exp(-3.1 * t)) + (Math.random() - 0.5) * 3)).toFixed(1),
    })
  }
  return out
}

const logVerbs = [
  'Backpropagating through time (BPTT)',
  'Surrogate gradient: fast-sigmoid (β=10)',
  'Updating synaptic weights',
  'Sampling spike trains',
  'Membrane potential reset applied',
  'Refractory window enforced',
  'Pruning silent neurons',
  'Gradient norm clipped at 1.0',
  'Quantizing weights → int8',
]

export function buildLogLine(point) {
  const epoch = point.epoch
  const verb = logVerbs[Math.floor(Math.random() * logVerbs.length)]
  const lr = (0.001 * Math.exp(-epoch / 220)).toExponential(2)
  const spk = (0.08 + Math.random() * 0.06).toFixed(3)
  return `[epoch ${String(epoch).padStart(3, '0')}/100] loss=${point.loss.toFixed(4)}  acc=${point.onTarget.toFixed(1)}%  lr=${lr}  spk_rate=${spk}  ${verb}`
}

export const bootLogs = [
  '$ neuroforge train --config pipeline.yaml',
  'Allocating 4× neuromorphic compute nodes ...',
  'Compiling SNN graph → spiking IR ...',
  'Dataset shards verified (checksum OK).',
  'Initializing membrane states ...',
  'Starting training loop.',
]

// Closed-loop joint-tracking: reference trajectory vs. SNN policy output.
export function generateTrajectory(points = 130) {
  const out = []
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1)
    const ref = 42 * Math.sin(t * Math.PI * 3) + 24 * Math.sin(t * Math.PI * 6.5 + 1)
    const err = (Math.random() - 0.5) * 2.6
    out.push({
      t: +(t * 2.0).toFixed(2),
      ref: +ref.toFixed(2),
      actual: +(ref + err).toFixed(2),
    })
  }
  return out
}

export const encodingOptions = [
  { id: 'rate', name: 'Rate coding', note: 'Sensor value → spike frequency' },
  { id: 'temporal', name: 'Temporal (TTFS)', note: 'Time-to-first-spike · lowest latency' },
  { id: 'population', name: 'Population coding', note: 'Tuning-curve ensembles · noise-robust' },
]

export const decodingOptions = [
  { id: 'lowpass', name: 'Low-pass filter', note: 'Exp. spike-train smoothing → torque' },
  { id: 'count', name: 'Spike count', note: 'Windowed count → linear readout' },
]

export const apiSnippet = `import neuroforge as nf

# Load the compiled edge model
model = nf.load("arm_reach_v3_alif.onnx")

# Run one inference step on live sensor input
spikes = model.encode(sensor_frame)        # rate -> spike train
action = model.step(spikes, dt=1e-3)       # 1 ms timestep

print(action.torque)  # -> [N·m] per joint`
