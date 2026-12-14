import { useEffect, useState } from 'react';
import { BarChart3, Cpu, Database, Flame, GitBranch, Layers, Sliders, Zap } from 'lucide-react';
import { ThreePowerGrid } from './components/ThreePowerGrid';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'knapsack' | 'complexity' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [source, setSource] = useState('SOLAR_NORTH');
  const [target, setTarget] = useState('HOSPITAL_HUB');
  const [solar, setSolar] = useState(160);
  const [wind, setWind] = useState(125);
  const [availMw, setAvailMw] = useState(150);
  const [grid, setGrid] = useState<{
    min_loss_route: { path: string[]; total_loss_pct: number; runtime_ms: number };
    max_flow: { total_supply_mw: number; total_demand_mw: number; max_deliverable_mw: number; demand_met_pct: number };
  } | null>(null);
  const [knap, setKnap] = useState<{ total_priority_value: number; allocated_mw: number; selected_loads: { id: string; mw: number; priority_value: number }[] } | null>(null);
  const [scaling, setScaling] = useState<{ nodes: number; edges: number; dijkstra_ms: number; edmonds_karp_ms: number; max_flow_mw: number }[]>([]);

  const syncGrid = async () => {
    const [g, k, b] = await Promise.all([
      fetch(`${API}/grid/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source, target, solar_supply_mw: solar, wind_supply_mw: wind }) }),
      fetch(`${API}/grid/knapsack`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ available_mw: availMw }) }),
      fetch(`${API}/benchmark`),
    ]);
    if (g.ok) setGrid(await g.json());
    if (k.ok) setKnap(await k.json());
    if (b.ok) setScaling((await b.json()).scaling || []);
    await wb.refreshWorkbench();
  };

  useEffect(() => { syncGrid().catch(() => {}); }, []);

  const dock: { id: typeof tab; label: string; icon: typeof GitBranch }[] = [
    { id: 'hero', label: 'Power Crystal', icon: GitBranch },
    { id: 'knapsack', label: '0/1 Knapsack', icon: Sliders },
    { id: 'complexity', label: 'Big-O Profiler', icon: BarChart3 },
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
            <ThreePowerGrid
              activePath={grid?.min_loss_route.path}
              solarMw={solar}
              onPickNode={(nid) => (nid.includes('SOLAR') || nid.includes('WIND') ? setSource(nid) : setTarget(nid))}
            />
          </div>

          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(16,19,14,0.72)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              <Zap className="w-3.5 h-3.5" /> CSA04 • KINETIC GRAPH OPTIMIZATION
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-bold">GridBalance<br />Volt Mesh</h1>
            <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--muted)' }}>
              Real-time Dijkstra minimum-loss routing and Edmonds-Karp max-flow dispatch across faceted smart-grid substations.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="spatial-glass p-5 space-y-3 text-xs">
              <div className="flex justify-between"><span>Solar Infeed</span><strong className="font-mono" style={{ color: 'var(--accent)' }}>{solar} MW</strong></div>
              <input type="range" min="30" max="320" value={solar} onChange={(e) => setSolar(+e.target.value)} className="w-full" />
              <div className="flex justify-between"><span>Wind Infeed</span><strong className="font-mono" style={{ color: 'var(--accent-2)' }}>{wind} MW</strong></div>
              <input type="range" min="30" max="280" value={wind} onChange={(e) => setWind(+e.target.value)} className="w-full" />
            </div>
            <div className="spatial-glass p-5 space-y-1">
              <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>Optimal Min-Loss Path</div>
              <div className="text-sm font-mono font-bold" style={{ color: 'var(--accent)' }}>{grid?.min_loss_route.path.join(' → ')}</div>
              <div className="text-xs font-mono">Loss: {grid?.min_loss_route.total_loss_pct}%</div>
            </div>
            <div className="spatial-glass p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>Max Deliverable</div>
                <div className="text-3xl font-bold font-mono" style={{ color: 'var(--accent-2)' }}>{grid?.max_flow.max_deliverable_mw ?? 0} MW</div>
              </div>
              <button onClick={syncGrid} className="t-btn-primary px-5 py-2.5 text-xs">Solve Graph</button>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-bold">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'knapsack' && (
            <div className="spatial-glass p-8 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <h3 className="text-2xl font-bold">0/1 Dynamic Programming Load Allocation</h3>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span>Capacity: <strong>{availMw} MW</strong></span>
                  <input type="range" min="40" max="240" step="10" value={availMw} onChange={(e) => setAvailMw(+e.target.value)} />
                  <button onClick={syncGrid} className="t-btn-primary px-5 py-2.5">Solve DP</button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(knap?.selected_loads || []).map((l) => (
                  <div key={l.id} className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>
                    <div className="font-bold">{l.id}</div>
                    <div className="text-xs font-mono mt-1" style={{ color: 'var(--accent)' }}>{l.mw} MW • Priority {l.priority_value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'complexity' && (
            <div className="spatial-glass p-8 overflow-x-auto">
              <h3 className="text-xl font-bold mb-4">Empirical Big-O Scaling Matrix</h3>
              <table className="w-full text-left text-xs font-mono">
                <thead><tr style={{ color: 'var(--muted)' }}><th className="py-2">Vertices</th><th>Edges</th><th>Dijkstra ms</th><th>Edmonds-Karp ms</th><th>Max Flow MW</th></tr></thead>
                <tbody>
                  {scaling.map((s, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: 'var(--border)' }}>
                      <td className="py-3 font-bold">{s.nodes}</td><td>{s.edges}</td><td style={{ color: 'var(--accent)' }}>{s.dijkstra_ms}</td><td>{s.edmonds_karp_ms}</td><td>{s.max_flow_mw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'datasets' && <DatasetEdaPanel wb={wb} />}
          {tab === 'ml' && <ModelArenaPanel wb={wb} />}
          {tab === 'batch' && <BatchScorerPanel wb={wb} />}
          {tab === 'jsondb' && <JsonDatabaseStudioPanel wb={wb} />}
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(16,19,14,0.85)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? 'var(--accent)' : 'transparent', color: active ? '#070806' : 'var(--muted)' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
