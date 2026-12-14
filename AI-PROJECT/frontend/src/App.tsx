import { useEffect, useState } from 'react';
import { Activity, BrainCircuit, Cpu, Database, Flame, Layers, Navigation } from 'lucide-react';
import { ThreeDispatchCity } from './components/ThreeDispatchCity';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';
const SYMPTOMS = ['chest_pain', 'shortness_of_breath', 'age_over_60', 'high_fever', 'spo2_low', 'rash'];

export default function App() {
  const [tab, setTab] = useState<'hero' | 'rules' | 'search' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [selected, setSelected] = useState<string[]>(['chest_pain', 'shortness_of_breath', 'age_over_60']);
  const [blocked, setBlocked] = useState('');
  const [out, setOut] = useState<{
    inference: { urgency: string; inference_trace: { rule_id: string; conclusion: string; certainty_factor: number; explanation: string }[] };
    dispatch: { path: string[]; distance_km: number; nodes_explored: number };
  } | null>(null);

  const runTriage = async () => {
    const r = await fetch(`${API}/expert/triage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ symptoms: selected, blocked_junction: blocked || null }) });
    if (r.ok) {
      setOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runTriage().catch(() => {}); }, []);
  const toggle = (s: string) => setSelected((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const dock: { id: typeof tab; label: string; icon: typeof BrainCircuit }[] = [
    { id: 'hero', label: 'A* Dispatch Twin', icon: Navigation },
    { id: 'rules', label: 'Rule Chain', icon: BrainCircuit },
    { id: 'search', label: 'A* Search', icon: Activity },
    { id: 'datasets', label: 'Clinical EDA', icon: Layers },
    { id: 'ml', label: 'Triage ML', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          <div className="absolute inset-0 z-0">
            <ThreeDispatchCity dispatchPath={out?.dispatch.path} blocked={blocked} />
          </div>

          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(26,11,19,0.75)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              MLA0109 • NEURO-SYMBOLIC EMERGENCY AI
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-bold">TriageMind<br />Rescue AI</h1>
            <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--muted)' }}>
              Certainty-factor clinical inference driving dynamic A* emergency ambulance routing through flood-blocked sectors.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-6 spatial-glass p-5 flex flex-wrap gap-2">
              {SYMPTOMS.map((s) => (
                <button key={s} onClick={() => toggle(s)} className="px-3.5 py-1.5 rounded-full text-xs font-mono transition-all" style={{ background: selected.includes(s) ? 'var(--accent)' : 'var(--surface-2)', color: selected.includes(s) ? '#11050b' : 'var(--ink)' }}>
                  {s}
                </button>
              ))}
            </div>
            <div className="lg:col-span-6 spatial-glass p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono">
                <div style={{ color: 'var(--muted)' }}>Urgency & Route</div>
                <strong className="text-lg" style={{ color: '#fde047' }}>{out?.inference.urgency || 'READY'}</strong> • {out?.dispatch.distance_km ?? 0} km
              </div>
              <div className="flex gap-2">
                <button onClick={() => setBlocked(blocked ? '' : 'CENTRAL_JUNCTION')} className="t-btn-outline px-4 py-2 text-xs">{blocked ? 'Unblock Road' : 'Flood Block'}</button>
                <button onClick={runTriage} className="t-btn-primary px-5 py-2 text-xs">Infer & Dispatch</button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-bold">{dock.find((d) => d.id === tab)?.label}</h2>
          {tab === 'rules' && (
            <div className="space-y-3">
              {(out?.inference.inference_trace || []).map((t) => (
                <div key={t.rule_id} className="spatial-glass p-6 font-mono text-xs flex flex-wrap justify-between gap-2">
                  <div><strong style={{ color: 'var(--accent)' }}>{t.rule_id}</strong> → {t.conclusion}</div>
                  <span style={{ color: '#fde047' }}>CF: {t.certainty_factor}</span>
                  <p className="w-full" style={{ color: 'var(--muted)' }}>{t.explanation}</p>
                </div>
              ))}
            </div>
          )}
          {tab === 'search' && out && (
            <div className="grid md:grid-cols-3 gap-5 font-mono">
              <div className="spatial-glass p-6">Distance: <strong>{out.dispatch.distance_km} km</strong></div>
              <div className="spatial-glass p-6">A* Nodes Explored: <strong>{out.dispatch.nodes_explored}</strong></div>
              <div className="spatial-glass p-6">Path: <strong>{out.dispatch.path.join(' → ')}</strong></div>
            </div>
          )}
          {tab === 'datasets' && <DatasetEdaPanel wb={wb} />}
          {tab === 'ml' && <ModelArenaPanel wb={wb} />}
          {tab === 'batch' && <BatchScorerPanel wb={wb} />}
          {tab === 'jsondb' && <JsonDatabaseStudioPanel wb={wb} />}
        </div>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(26,11,19,0.86)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#fb7185' : 'transparent', color: active ? '#11050b' : '#cfa3af' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
