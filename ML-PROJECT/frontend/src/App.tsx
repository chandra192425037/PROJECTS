import { useEffect, useState } from 'react';
import { Cpu, Database, Flame, Layers, ShieldCheck, Sliders, Sparkles, TrendingUp } from 'lucide-react';
import { ThreeLossManifold } from './components/ThreeLossManifold';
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
  const [tab, setTab] = useState<'hero' | 'leakage' | 'elasticity' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [trees, setTrees] = useState(80);
  const [lrSpeed, setLrSpeed] = useState(1.0);
  const [adSpend, setAdSpend] = useState(6500);
  const [discount, setDiscount] = useState(14);
  const [promo, setPromo] = useState(true);
  const [exp, setExp] = useState<{
    train_rows: number;
    test_rows: number;
    leakage_checks_passed: boolean;
    features: string[];
    results: { name: string; forecast_accuracy: number; rmse: number }[];
    series: { date: string; actual: number; predicted: number }[];
  } | null>(null);

  const runSales = async () => {
    const r = await fetch(`${API}/ml/run`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rf_n_estimators: trees, test_fraction: 0.2 }) });
    if (r.ok) {
      setExp(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runSales().catch(() => {}); }, []);

  const simRevenue = Math.round(14500 + adSpend * 2.35 + (promo ? 6800 : 0) - discount * 190 + discount * (promo ? 480 : 120));

  const dock: { id: typeof tab; label: string; icon: typeof TrendingUp }[] = [
    { id: 'hero', label: 'Liquid Manifold', icon: TrendingUp },
    { id: 'leakage', label: 'Leakage Audit', icon: ShieldCheck },
    { id: 'elasticity', label: 'Promo What-If', icon: Sliders },
    { id: 'datasets', label: 'Dataset & EDA', icon: Layers },
    { id: 'ml', label: 'ML Arena', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          <div className="absolute inset-0 z-0">
            <ThreeLossManifold learningRate={lrSpeed} />
          </div>

          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(18,17,24,0.72)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              <Sparkles className="w-3.5 h-3.5" /> MLA0202 • LIQUID-CHROME OPTIMIZER LAB
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-extrabold">SalesPulse<br />Manifold 2030</h1>
            <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--muted)' }}>
              Watch AdamW, SGD+Momentum, and Gradient Boosting converge across an iridescent non-convex loss basin while forecasting revenue leakage-free.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-5 spatial-glass p-5 space-y-3 text-xs">
              <div className="flex justify-between"><span>Learning Rate Step Speed</span><strong className="font-mono">{lrSpeed.toFixed(1)}x</strong></div>
              <input type="range" min="0.4" max="2.6" step="0.2" value={lrSpeed} onChange={(e) => setLrSpeed(+e.target.value)} className="w-full" />
              <div className="flex justify-between items-center pt-1">
                <span>RF Estimators: <strong>{trees}</strong></span>
                <button onClick={runSales} className="t-btn-primary px-5 py-2 text-xs">Re-Run Amazon ML</button>
              </div>
            </div>
            <div className="lg:col-span-7 spatial-glass p-5">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>Leakage-Safe Test Horizon</span>
                <span style={{ color: 'var(--accent)' }}>Top: {exp?.results[0]?.name} ({exp?.results[0]?.forecast_accuracy}%)</span>
              </div>
              <SmoothAreaChart values={(exp?.series || []).map((s) => s.actual)} color="#ec4899" />
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'leakage' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="spatial-glass p-7"><div className="text-xs" style={{ color: 'var(--muted)' }}>Temporal Leakage Guard</div><div className="text-2xl font-bold mt-2" style={{ color: '#4ade80' }}>{exp?.leakage_checks_passed ? 'VERIFIED ZERO LEAKAGE' : 'CHECK SPLIT'}</div></div>
              <div className="spatial-glass p-7"><div className="text-xs" style={{ color: 'var(--muted)' }}>Lag Features</div><div className="text-sm font-mono mt-2">{(exp?.features || []).join(', ')}</div></div>
              <div className="spatial-glass p-7"><div className="text-xs" style={{ color: 'var(--muted)' }}>Chronological Windows</div><div className="text-2xl font-bold font-mono mt-2">{exp?.train_rows ?? 0} / {exp?.test_rows ?? 0}</div></div>
            </div>
          )}

          {tab === 'elasticity' && (
            <div className="spatial-glass p-8 grid lg:grid-cols-2 gap-6 items-center">
              <div className="space-y-4 text-xs">
                <label className="block"><div className="flex justify-between mb-1.5"><span>Ad Spend</span><strong>${adSpend}</strong></div><input type="range" min="1000" max="18000" step="500" value={adSpend} onChange={(e) => setAdSpend(+e.target.value)} className="w-full" /></label>
                <label className="block"><div className="flex justify-between mb-1.5"><span>Discount Depth</span><strong>{discount}%</strong></div><input type="range" min="0" max="35" step="1" value={discount} onChange={(e) => setDiscount(+e.target.value)} className="w-full" /></label>
                <button onClick={() => setPromo(!promo)} className="px-4 py-2 rounded-full text-xs font-mono font-bold" style={{ background: promo ? 'var(--accent)' : 'var(--surface-2)', color: '#fff' }}>Campaign: {promo ? 'ACTIVE' : 'OFF'}</button>
              </div>
              <div className="p-8 rounded-3xl text-center" style={{ background: 'var(--surface-2)' }}>
                <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>Projected Weekly Revenue</div>
                <div className="text-5xl font-extrabold font-mono mt-2" style={{ color: 'var(--accent)' }}>${simRevenue.toLocaleString()}</div>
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
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(18,17,24,0.84)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? 'var(--accent)' : 'transparent', color: active ? '#fff' : 'var(--muted)' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
