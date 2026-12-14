import { useEffect, useState } from 'react';
import { Cpu, Database, Flame, GitPullRequest, Layers, ShieldAlert, Workflow } from 'lucide-react';
import { ThreePipelineGraph } from './components/ThreePipelineGraph';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'blast' | 'dora' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [title, setTitle] = useState('Refactor checkout payment retry handler');
  const [lines, setLines] = useState(620);
  const [files, setFiles] = useState(14);
  const [cc, setCc] = useState(22);
  const [cov, setCov] = useState(44);
  const [out, setOut] = useState<{ defect_risk_pct: number; release_gate: string; cocomo_effort_person_days: number } | null>(null);

  const evalPr = async () => {
    const r = await fetch(`${API}/pr/evaluate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pr_title: title, lines_changed: lines, files_touched: files, cyclomatic_complexity: cc, test_coverage_pct: cov, author_churn_ratio: 0.65 }) });
    if (r.ok) {
      setOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { evalPr().catch(() => {}); }, []);

  const dock: { id: typeof tab; label: string; icon: typeof GitPullRequest }[] = [
    { id: 'hero', label: 'Release DAG', icon: GitPullRequest },
    { id: 'blast', label: 'Blast Radius', icon: Workflow },
    { id: 'dora', label: 'DORA Metrics', icon: ShieldAlert },
    { id: 'datasets', label: 'PR Corpus EDA', icon: Layers },
    { id: 'ml', label: 'Rollback ML', icon: Cpu },
    { id: 'batch', label: 'Batch PR Scan', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[88vh]">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold" style={{ background: 'var(--surface-2)', color: 'var(--accent-2)' }}>
              CSA1009 • MONOCHROME RELEASE FOUNDRY
            </span>
            <h1 className="hero-display text-5xl lg:text-7xl font-extrabold">ReleaseGuard<br />Canary 2030</h1>
            <div className="spatial-glass p-6 space-y-3.5 text-xs">
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl font-medium" style={{ background: 'var(--surface-2)' }} />
              <label className="block"><div className="flex justify-between mb-1"><span>LOC Churn</span><strong>{lines}</strong></div><input type="range" min="40" max="2000" step="20" value={lines} onChange={(e) => setLines(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Cyclomatic Δ</span><strong>{cc}</strong></div><input type="range" min="1" max="45" value={cc} onChange={(e) => setCc(+e.target.value)} className="w-full" /></label>
              <label className="block"><div className="flex justify-between mb-1"><span>Coverage %</span><strong>{cov}%</strong></div><input type="range" min="5" max="98" value={cov} onChange={(e) => setCov(+e.target.value)} className="w-full" /></label>
              <button onClick={evalPr} className="t-btn-primary w-full py-3">Audit Release Gate</button>
            </div>
          </div>
          <div className="lg:col-span-7 h-[580px] rounded-[36px] overflow-hidden relative" style={{ background: 'radial-gradient(circle at 50% 45%, #eceef3, #dcdfe8)' }}>
            <ThreePipelineGraph riskPct={out?.defect_risk_pct ?? 42} />
            {out && (
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-3">
                <div className="spatial-glass p-3.5 text-center font-mono text-xs"><div style={{ color: 'var(--muted)' }}>Gate</div><strong>{out.release_gate}</strong></div>
                <div className="spatial-glass p-3.5 text-center font-mono text-xs"><div style={{ color: 'var(--muted)' }}>Defect Risk</div><strong style={{ color: out.defect_risk_pct > 55 ? 'var(--danger)' : 'var(--accent-2)' }}>{out.defect_risk_pct}%</strong></div>
                <div className="spatial-glass p-3.5 text-center font-mono text-xs"><div style={{ color: 'var(--muted)' }}>COCOMO Effort</div><strong>{out.cocomo_effort_person_days} pd</strong></div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>
          {tab === 'blast' && (
            <div className="grid md:grid-cols-3 gap-5">
              {[['payment-gateway', 6, 'HIGH', '64%'], ['auth-service', 9, 'CRITICAL', '81%'], ['ledger-worker', 2, 'LOW', '92%']].map(([s, f, c, m]) => (
                <div key={String(s)} className="spatial-glass p-6 space-y-1 font-mono text-xs">
                  <div className="text-lg font-bold">{s}</div>
                  <div>Fanout: {f} • Coupling: {c}</div>
                  <div style={{ color: 'var(--accent-2)' }}>Mutation Score: {m}</div>
                </div>
              ))}
            </div>
          )}
          {tab === 'dora' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 font-mono">
              {[['Deploy Freq', '14.2/wk'], ['Lead Time', '3.4h'], ['Change Fail Rate', `${Math.round((out?.defect_risk_pct ?? 35) * 0.35)}%`], ['MTTR', '18m']].map(([k, v]) => (
                <div key={k} className="spatial-glass p-6"><div className="text-xs" style={{ color: 'var(--muted)' }}>{k}</div><div className="text-3xl font-bold mt-1">{v}</div></div>
              ))}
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
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#0f1115' : 'transparent', color: active ? '#fff' : '#5a606d' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
