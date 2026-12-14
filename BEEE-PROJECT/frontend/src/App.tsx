import { useEffect, useState } from 'react';
import { Activity, Cpu, Database, Flame, Layers, Sun, Zap } from 'lucide-react';
import { ThreeMicrogridWave } from './components/ThreeMicrogridWave';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';
const BAND_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];

export default function App() {
  const [tab, setTab] = useState<'hero' | 'circuit' | 'mppt' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [vrms, setVrms] = useState(230);
  const [amps, setAmps] = useState(5.2);
  const [thd, setThd] = useState(3.4);
  const [irr, setIrr] = useState(860);
  const [b1, setB1] = useState('brown');
  const [b2, setB2] = useState('black');
  const [mult, setMult] = useState('red');
  const [out, setOut] = useState<{
    telemetry_fault: { fault_probability_pct: number; status: string; power_factor: number; real_power_w: number };
    resistor: { resistance_ohms: number; tolerance_pct: number };
    star_delta: { r12_ohms: number; r23_ohms: number; r31_ohms: number };
  } | null>(null);

  const runCircuit = async () => {
    const r = await fetch(`${API}/circuit/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voltage_rms: vrms, current_amp: amps, thd_pct: thd, esp32_noise_db: 52, temp_c: 38, band1: b1, band2: b2, multiplier: mult, tolerance: 'gold', ra: 10, rb: 20, rc: 30 }) });
    if (r.ok) {
      setOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runCircuit().catch(() => {}); }, []);

  const dock: { id: typeof tab; label: string; icon: typeof Zap }[] = [
    { id: 'hero', label: '3-Phase Coils', icon: Activity },
    { id: 'circuit', label: 'Star-Delta Lab', icon: Zap },
    { id: 'mppt', label: 'Solar MPPT', icon: Sun },
    { id: 'datasets', label: 'Power EDA', icon: Layers },
    { id: 'ml', label: 'Fault ML', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[88vh]">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
              EEA0116 • SOLAR PRECISION ELECTRICAL BENCH
            </span>
            <h1 className="hero-display text-5xl lg:text-7xl font-extrabold">MicrogridSense<br />3-Phase Lab</h1>
            <div className="spatial-glass p-6 space-y-3.5 text-xs">
              <label className="block"><div className="flex justify-between mb-1"><span>Line Voltage</span><strong>{vrms} V</strong></div><input type="range" min="110" max="380" value={vrms} onChange={(e) => setVrms(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Load Current</span><strong>{amps} A</strong></div><input type="range" min="1" max="40" step="0.5" value={amps} onChange={(e) => setAmps(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Harmonic THD</span><strong>{thd}%</strong></div><input type="range" min="0.5" max="15" step="0.2" value={thd} onChange={(e) => setThd(+e.target.value)} className="w-full" /></label>
              <button onClick={runCircuit} className="t-btn-primary w-full py-3">Analyze Grid Harmonics</button>
            </div>
          </div>
          <div className="lg:col-span-7 h-[580px] rounded-[36px] overflow-hidden relative" style={{ background: 'radial-gradient(circle at 50% 45%, #ebe6da, #d9d1c2)' }}>
            <ThreeMicrogridWave vrms={vrms} thd={thd} />
            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="spatial-glass p-3.5 text-center"><div style={{ color: 'var(--muted)' }}>Status</div><strong style={{ color: 'var(--accent)' }}>{out?.telemetry_fault.status || 'SYNC'}</strong></div>
              <div className="spatial-glass p-3.5 text-center"><div style={{ color: 'var(--muted)' }}>Power Factor</div><strong>{out?.telemetry_fault.power_factor ?? 0.96}</strong></div>
              <div className="spatial-glass p-3.5 text-center"><div style={{ color: 'var(--muted)' }}>Real Power</div><strong>{out?.telemetry_fault.real_power_w ?? 1000} W</strong></div>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>
          {tab === 'circuit' && (
            <div className="spatial-glass p-8 space-y-4 font-mono text-xs">
              <div className="grid grid-cols-3 gap-3">
                <select value={b1} onChange={(e) => setB1(e.target.value)} className="p-3 rounded-2xl" style={{ background: 'var(--surface-2)' }}>{BAND_COLORS.map((c) => <option key={c}>{c}</option>)}</select>
                <select value={b2} onChange={(e) => setB2(e.target.value)} className="p-3 rounded-2xl" style={{ background: 'var(--surface-2)' }}>{BAND_COLORS.map((c) => <option key={c}>{c}</option>)}</select>
                <select value={mult} onChange={(e) => setMult(e.target.value)} className="p-3 rounded-2xl" style={{ background: 'var(--surface-2)' }}>{BAND_COLORS.map((c) => <option key={c}>{c}</option>)}</select>
              </div>
              <button onClick={runCircuit} className="t-btn-primary px-6 py-2.5">Decode & Transform</button>
              {out && <div className="p-4 rounded-2xl" style={{ background: 'var(--surface-2)' }}>Resistor: <strong>{out.resistor.resistance_ohms} Ω</strong> • Delta: {out.star_delta.r12_ohms} / {out.star_delta.r23_ohms} / {out.star_delta.r31_ohms} Ω</div>}
            </div>
          )}
          {tab === 'mppt' && (
            <div className="spatial-glass p-8 space-y-4 font-mono text-xs">
              <label className="block"><div className="flex justify-between mb-1.5"><span>Solar Irradiance</span><strong>{irr} W/m²</strong></div><input type="range" min="150" max="1150" step="20" value={irr} onChange={(e) => setIrr(+e.target.value)} className="w-full" /></label>
              <div className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>MPP Tracked Output: <strong style={{ color: 'var(--accent)' }}>{Math.round(irr * 0.195 * amps)} W</strong></div>
            </div>
          )}
          {tab === 'datasets' && <DatasetEdaPanel wb={wb} />}
          {tab === 'ml' && <ModelArenaPanel wb={wb} />}
          {tab === 'batch' && <BatchScorerPanel wb={wb} />}
          {tab === 'jsondb' && <JsonDatabaseStudioPanel wb={wb} />}
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(255,255,255,0.88)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#0f766e' : 'transparent', color: active ? '#fff' : '#52675f' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
