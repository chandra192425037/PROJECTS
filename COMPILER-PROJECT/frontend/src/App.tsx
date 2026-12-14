import { useEffect, useState } from 'react';
import { Code2, Cpu, Database, Flame, Layers, ShieldAlert, Terminal } from 'lucide-react';
import { ThreeAstOrbit } from './components/ThreeAstOrbit';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'ir' | 'taint' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [source, setSource] = useState('let raw = user_input;\nlet tokens = 16 + 32;\nlet clean = sanitize(raw);\nsink(raw);\neval(clean);');
  const [out, setOut] = useState<{
    token_count: number;
    tokens: { type: string; value: string; line: number }[];
    symbol_table: Record<string, { type: string; tainted: boolean }>;
    ast: Record<string, unknown>[];
    tac: string[];
    diagnostics: { severity: string; rule: string; message: string }[];
    security_passed: boolean;
  } | null>(null);

  const compile = async () => {
    const r = await fetch(`${API}/compile`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source }) });
    if (r.ok) {
      setOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { compile().catch(() => {}); }, []);
  const taintedCount = Object.values(out?.symbol_table || {}).filter((v) => v.tainted).length;

  const dock: { id: typeof tab; label: string; icon: typeof Code2 }[] = [
    { id: 'hero', label: 'AST Gyroscope', icon: Code2 },
    { id: 'ir', label: 'Three-Addr IR', icon: Terminal },
    { id: 'taint', label: 'Taint Pass', icon: ShieldAlert },
    { id: 'datasets', label: 'Corpus EDA', icon: Layers },
    { id: 'ml', label: 'Guardrail ML', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[88vh]">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
              CSA1405 • AVANT-GARDE TAINT COMPILER
            </span>
            <h1 className="hero-display text-5xl lg:text-7xl font-extrabold">PromptShield<br />Compiler</h1>
            <div className="spatial-glass p-6 space-y-4">
              <textarea value={source} onChange={(e) => setSource(e.target.value)} rows={6} className="w-full p-4 rounded-2xl font-mono text-xs" style={{ background: 'var(--surface-2)' }} />
              <div className="flex justify-between items-center text-xs font-mono">
                <span>Tokens: <strong>{out?.token_count ?? 0}</strong> • Tainted: <strong style={{ color: '#dc2626' }}>{taintedCount}</strong></span>
                <button onClick={compile} className="t-btn-primary px-5 py-2.5">Compile & Audit</button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 h-[580px] rounded-[36px] overflow-hidden relative" style={{ background: 'radial-gradient(circle at 50% 45%, #ebe6da, #d9d1c0)' }}>
            <ThreeAstOrbit taintedCount={taintedCount} securityPassed={out?.security_passed ?? false} />
            <div className="absolute bottom-6 left-6 spatial-glass px-5 py-3 text-xs font-mono">
              Static Security Pass: <strong style={{ color: out?.security_passed ? '#059669' : '#dc2626' }}>{out?.security_passed ? 'VERIFIED CLEAN' : 'TAINT SINK BLOCKED'}</strong>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>
          {tab === 'ir' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="spatial-glass p-7"><h3 className="text-lg font-bold mb-3">Three-Address Code</h3><pre className="p-4 rounded-2xl font-mono text-xs" style={{ background: 'var(--surface-2)' }}>{(out?.tac || []).join('\n')}</pre></div>
              <div className="spatial-glass p-7"><h3 className="text-lg font-bold mb-3">AST Nodes</h3><pre className="p-4 rounded-2xl font-mono text-xs max-h-72 overflow-y-auto" style={{ background: 'var(--surface-2)' }}>{JSON.stringify(out?.ast || [], null, 2)}</pre></div>
            </div>
          )}
          {tab === 'taint' && (
            <div className="space-y-3 font-mono text-xs">
              {(out?.diagnostics || []).map((d, i) => (
                <div key={i} className="spatial-glass p-5" style={{ color: '#dc2626' }}><strong>[{d.severity}] {d.rule}</strong> — {d.message}</div>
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
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#7c3aed' : 'transparent', color: active ? '#fff' : '#575248' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
