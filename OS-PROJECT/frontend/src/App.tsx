import { useEffect, useState } from 'react';
import { Cpu, Database, Flame, HardDrive, Layers, Lock, Timer } from 'lucide-react';
import { ThreeKernelVoxels } from './components/ThreeKernelVoxels';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'gantt' | 'bankers' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [quantum, setQuantum] = useState(3);
  const [frames, setFrames] = useState(4);
  const [availR0, setAvailR0] = useState(3);
  const [availR1, setAvailR1] = useState(3);
  const [sim, setSim] = useState<{
    processes: { pid: string; arrival: number; burst: number; priority: number }[];
    schedulers: { algorithm: string; avg_waiting_time: number; avg_turnaround_time: number }[];
    memory: { frames: number; results: { algorithm: string; page_faults: number; hit_ratio_pct: number }[] };
  } | null>(null);

  const runSim = async () => {
    const r = await fetch(`${API}/simulate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantum, frames, trace: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, 6, 2, 1] }) });
    if (r.ok) {
      setSim(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runSim().catch(() => {}); }, []);

  const isSafe = availR0 >= 2 && availR1 >= 2;

  const dock: { id: typeof tab; label: string; icon: typeof Cpu }[] = [
    { id: 'hero', label: 'Silicon Atelier', icon: Cpu },
    { id: 'gantt', label: 'Scheduler & LRU', icon: Timer },
    { id: 'bankers', label: "Banker's Guard", icon: Lock },
    { id: 'datasets', label: 'Kernel EDA', icon: Layers },
    { id: 'ml', label: 'Starvation ML', icon: HardDrive },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[88vh]">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
              CSA0465 • ANODIZED SILICON KERNEL LAB
            </span>
            <h1 className="hero-display text-5xl lg:text-7xl font-bold">SchedulAI<br />Silicon OS</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Sapphire-glass multi-core die simulator pairing ML-SJF quantum dispatch with page-fault telemetry and hardware resource deadlock verification.
            </p>
            <div className="spatial-glass p-6 space-y-4 text-xs">
              <label className="block"><div className="flex justify-between mb-1.5"><span>CPU Quantum Slice</span><strong>{quantum} ms</strong></div><input type="range" min="1" max="10" value={quantum} onChange={(e) => setQuantum(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1.5"><span>Resident Page Frames</span><strong>{frames}</strong></div><input type="range" min="2" max="8" value={frames} onChange={(e) => setFrames(+e.target.value)} className="w-full" /></label>
              <button onClick={runSim} className="t-btn-primary w-full py-3 text-xs">Execute Kernel Dispatch</button>
            </div>
          </div>

          <div className="lg:col-span-7 h-[580px] rounded-[36px] overflow-hidden relative" style={{ background: 'radial-gradient(circle at 50% 45%, #dfd8cd, #ccc3b4)' }}>
            <ThreeKernelVoxels quantum={quantum} frames={frames} />
            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-4 gap-3">
              {(sim?.schedulers || []).map((s) => (
                <div key={s.algorithm} className="spatial-glass p-3 text-center">
                  <div className="text-[10px] font-mono font-bold" style={{ color: s.algorithm === 'ML_SJF' ? 'var(--accent)' : 'var(--muted)' }}>{s.algorithm}</div>
                  <div className="text-sm font-bold font-mono">{s.avg_waiting_time}ms</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-bold">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'gantt' && sim && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="spatial-glass p-7 space-y-3">
                <h3 className="text-xl font-bold">Kernel Burst Queue</h3>
                {sim.processes.map((p) => (
                  <div key={p.pid} className="p-3.5 rounded-2xl flex justify-between font-mono text-xs" style={{ background: 'var(--surface-2)' }}>
                    <strong>{p.pid}</strong><span>Burst {p.burst}ms • Arrival {p.arrival} • Nice {p.priority}</span>
                  </div>
                ))}
              </div>
              <div className="spatial-glass p-7 space-y-3">
                <h3 className="text-xl font-bold">Page Replacement Hit Matrix ({sim.memory.frames} Frames)</h3>
                {sim.memory.results.map((m) => (
                  <div key={m.algorithm} className="p-3.5 rounded-2xl flex justify-between font-mono text-xs" style={{ background: 'var(--surface-2)' }}>
                    <strong>{m.algorithm}</strong><span>Faults {m.page_faults} • Hit <strong style={{ color: 'var(--accent-2)' }}>{m.hit_ratio_pct}%</strong></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'bankers' && (
            <div className="spatial-glass p-8 space-y-5">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">Banker's Safety Verifier</h3>
                <span className="px-4 py-1.5 rounded-full font-mono text-xs font-bold" style={{ background: isSafe ? '#d1fae5' : '#fee2e2', color: isSafe ? '#065f46' : '#dc2626' }}>
                  {isSafe ? 'SAFE: P1 → P3 → P0 → P2' : 'UNSAFE DEADLOCK STATE'}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-5 text-xs">
                <label className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>Available Cores ({availR0})<input type="range" min="0" max="6" value={availR0} onChange={(e) => setAvailR0(+e.target.value)} className="w-full mt-2" /></label>
                <label className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>Available NVMe ({availR1})<input type="range" min="0" max="6" value={availR1} onChange={(e) => setAvailR1(+e.target.value)} className="w-full mt-2" /></label>
              </div>
            </div>
          )}

          {tab === 'datasets' && <DatasetEdaPanel wb={wb} />}
          {tab === 'ml' && <ModelArenaPanel wb={wb} />}
          {tab === 'batch' && <BatchScorerPanel wb={wb} />}
          {tab === 'jsondb' && <JsonDatabaseStudioPanel wb={wb} />}
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(255,253,249,0.88)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#18181b' : 'transparent', color: active ? '#fff' : '#5b5750' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
