import { useEffect, useState } from 'react';
import { Activity, CloudRain, Cpu, Database, Flame, Layers, Mountain } from 'lucide-react';
import { ThreeTerrainMesh } from './components/ThreeTerrainMesh';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  SmoothAreaChart,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'timeseries' | 'whatif' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [days, setDays] = useState(365);
  const [rainSim, setRainSim] = useState(85);
  const [waterStage, setWaterStage] = useState(2.6);
  const [imperv, setImperv] = useState(68);
  const [bench, setBench] = useState<{ best_model: string; diagnostics: Record<string, number>; results: Record<string, unknown>[] } | null>(null);

  const runForecast = async () => {
    const r = await fetch(`${API}/benchmark/default`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n_days: days, test_ratio: 0.2 }) });
    if (r.ok) {
      setBench(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runForecast().catch(() => {}); }, []);

  const floodProb = Math.min(99, Math.round(rainSim * 0.35 + waterStage * 12 + imperv * 0.22));

  const dock: { id: typeof tab; label: string; icon: typeof Mountain }[] = [
    { id: 'hero', label: 'Climate Twin', icon: Mountain },
    { id: 'timeseries', label: 'Seasonality', icon: Activity },
    { id: 'whatif', label: 'Basin What-If', icon: CloudRain },
    { id: 'datasets', label: 'Dataset & EDA', icon: Layers },
    { id: 'ml', label: 'ML Arena', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[88vh]">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-semibold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
              DSA0402 • ARCHITECTURAL HYDRO-CLIMATE STUDIO
            </span>
            <h1 className="hero-display text-6xl lg:text-7xl italic font-normal">
              ClimaPulse<br />Basin Twin
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Monsoon statistical decomposition paired with a physical jade-glass hydrological terrain. Adjust storm pressure live to observe inundation dynamics.
            </p>
            <div className="spatial-glass p-6 space-y-4 text-xs">
              <label className="block"><div className="flex justify-between mb-1.5"><span>Rainfall Intensity</span><strong>{rainSim} mm/hr</strong></div><input type="range" min="10" max="180" value={rainSim} onChange={(e) => setRainSim(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1.5"><span>River Gauge Table</span><strong>{waterStage.toFixed(1)} m</strong></div><input type="range" min="0.5" max="5.8" step="0.1" value={waterStage} onChange={(e) => setWaterStage(+e.target.value)} className="w-full" /></label>
              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-[11px] font-mono block" style={{ color: 'var(--muted)' }}>Best Regressor</span>
                  <strong className="text-base">{bench?.best_model || 'Ridge'}</strong>
                </div>
                <button onClick={runForecast} className="t-btn-primary px-5 py-2.5 text-xs">Run {days}d Model</button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 h-[580px] rounded-[36px] overflow-hidden relative" style={{ background: 'linear-gradient(160deg, #dff3e8, #cbead8)' }}>
            <ThreeTerrainMesh rainIntensity={rainSim} waterStage={waterStage} />
            <div className="absolute bottom-6 left-6 spatial-glass px-5 py-3 flex items-center gap-4 text-xs font-mono">
              <span>Flood Risk: <strong style={{ color: floodProb > 70 ? 'var(--danger)' : 'var(--accent)' }}>{floodProb}%</strong></span>
              <span>Rows: <strong>{bench?.diagnostics?.rows ?? days}</strong></span>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-5xl italic font-normal">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'timeseries' && (
            <div className="spatial-glass p-8 space-y-4">
              <div className="flex justify-between items-center"><h3 className="text-2xl italic" style={{ fontFamily: 'var(--font-display)' }}>Cyclonic Z-Spike & Seasonal Crest</h3><input type="number" min="90" max="1095" value={days} onChange={(e) => setDays(+e.target.value)} className="px-4 py-1.5 rounded-full text-xs font-mono" style={{ background: 'var(--surface-2)' }} /></div>
              <SmoothAreaChart values={Array.from({ length: 28 }, (_, i) => 24 + Math.sin(i * 0.42) * 26 + (i === 17 || i === 23 ? 52 : 0))} color="#059669" />
            </div>
          )}

          {tab === 'whatif' && (
            <div className="spatial-glass p-8 grid md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4 text-xs">
                <h3 className="text-2xl italic" style={{ fontFamily: 'var(--font-display)' }}>Catchment Permeability Simulator</h3>
                <label className="block"><div className="flex justify-between mb-1.5"><span>Urban Imperviousness</span><strong>{imperv}%</strong></div><input type="range" min="15" max="95" value={imperv} onChange={(e) => setImperv(+e.target.value)} className="w-full" /></label>
              </div>
              <div className="p-7 rounded-3xl text-center" style={{ background: 'var(--surface-2)' }}>
                <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>Inundation Probability</div>
                <div className="text-5xl font-bold font-mono mt-1" style={{ color: floodProb > 70 ? 'var(--danger)' : 'var(--accent)' }}>{floodProb}%</div>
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
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(255,255,255,0.86)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#064e3b' : 'transparent', color: active ? '#fff' : '#45685a' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
