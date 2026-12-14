import { useEffect, useState } from 'react';
import { Cpu, Database, Flame, Layers, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { ThreeBTreeSchema } from './components/ThreeBTreeSchema';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'sql' | 'acid' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [prompt, setPrompt] = useState('Show top student total spending');
  const [sqlText, setSqlText] = useState('SELECT item_name, COUNT(*) AS orders, ROUND(AVG(amount), 2) AS avg_amt FROM orders GROUP BY item_name;');
  const [resData, setResData] = useState<{ generated_sql?: string; index_advice?: string; row_count: number; elapsed_ms: number; full_table_scan_detected: boolean; query_plan: Record<string, unknown>[]; rows: Record<string, unknown>[] } | null>(null);
  const [acid, setAcid] = useState<{ before_count: number; after_rollback_count: number; atomicity_preserved: boolean } | null>(null);

  const runNL = async () => {
    const r = await fetch(`${API}/nl2sql`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
    if (r.ok) {
      setResData(await r.json());
      await wb.refreshWorkbench();
    }
  };

  const runRaw = async () => {
    const r = await fetch(`${API}/sql/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sql: sqlText }) });
    if (r.ok) {
      setResData(await r.json());
      await wb.refreshWorkbench();
    }
  };

  const runAcid = async () => {
    const r = await fetch(`${API}/acid/demo`, { method: 'POST' });
    if (r.ok) setAcid(await r.json());
  };

  useEffect(() => { runNL().catch(() => {}); }, []);

  const dock: { id: typeof tab; label: string; icon: typeof Sparkles }[] = [
    { id: 'hero', label: 'B+Tree Crystal', icon: Sparkles },
    { id: 'sql', label: 'SQL Sandbox', icon: Play },
    { id: 'acid', label: 'ACID Proof', icon: ShieldCheck },
    { id: 'datasets', label: 'Dataset & EDA', icon: Layers },
    { id: 'ml', label: 'SLA Breach ML', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          <div className="absolute inset-0 z-0">
            <ThreeBTreeSchema fullScan={resData?.full_table_scan_detected} />
          </div>

          <div className="relative z-10 max-w-xl pointer-events-none space-y-4">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold backdrop-blur-xl" style={{ background: 'rgba(255,255,255,0.82)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              CSA0529 • PORCELAIN B+TREE SPATIAL ENGINE
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-extrabold">QueryMind<br />SQL Crystal</h1>
            <p className="text-sm md:text-base" style={{ color: 'var(--muted)' }}>
              Natural-language SQL compilation with real-time 3D B+Tree index seek illumination and full-scan detection.
            </p>
          </div>

          <div className="relative z-10 spatial-glass p-5 space-y-3 max-w-4xl">
            <div className="flex flex-wrap gap-2">
              <input value={prompt} onChange={(e) => setPrompt(e.target.value)} className="flex-1 min-w-[220px] px-4 py-2.5 rounded-full text-sm font-medium" style={{ background: 'var(--surface-2)' }} />
              <button onClick={runNL} className="t-btn-primary px-6 py-2.5 text-xs">Translate & Seek</button>
            </div>
            {resData?.generated_sql && (
              <div className="flex flex-wrap justify-between items-center text-xs font-mono px-2">
                <span className="truncate max-w-xl">{resData.generated_sql}</span>
                <span style={{ color: 'var(--accent)' }}>{resData.row_count} rows • {resData.elapsed_ms}ms</span>
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'sql' && (
            <div className="spatial-glass p-7 space-y-4">
              <textarea value={sqlText} onChange={(e) => setSqlText(e.target.value)} rows={4} className="w-full p-4 rounded-2xl font-mono text-xs" style={{ background: 'var(--surface-2)' }} />
              <button onClick={runRaw} className="t-btn-primary px-6 py-2.5 text-xs">Execute SQL</button>
              {resData?.query_plan && <pre className="p-4 rounded-2xl font-mono text-xs" style={{ background: 'var(--surface-2)' }}>{JSON.stringify(resData.query_plan, null, 2)}</pre>}
            </div>
          )}

          {tab === 'acid' && (
            <div className="spatial-glass p-8 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">ACID Atomicity Rollback Verifier</h3>
                <button onClick={runAcid} className="t-btn-primary px-5 py-2.5 text-xs">Trigger Rollback Proof</button>
              </div>
              {acid && (
                <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                  <div className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>Before: <strong>{acid.before_count}</strong></div>
                  <div className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)' }}>After: <strong>{acid.after_rollback_count}</strong></div>
                  <div className="p-5 rounded-3xl" style={{ background: 'var(--surface-2)', color: '#059669' }}>Preserved: <strong>{String(acid.atomicity_preserved)}</strong></div>
                </div>
              )}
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
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#7c3aed' : 'transparent', color: active ? '#fff' : '#62567c' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
