import { useEffect, useState } from 'react';
import { Cpu, Database, Flame, Layers, Network, Route, Shield } from 'lucide-react';
import { ThreePacketShield } from './components/ThreePacketShield';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'routing' | 'policy' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [pps, setPps] = useState(820);
  const [entropy, setEntropy] = useState(7.4);
  const [syn, setSyn] = useState(0.75);
  const [cidr, setCidr] = useState('192.168.10.0/26');
  const [congestion, setCongestion] = useState(1.2);
  const [data, setData] = useState<{
    flow_verdict: { anomaly_probability: number; verdict: string; recommended_action: string };
    subnet: { network: string; netmask: string; usable_hosts: number; first_host: string; last_host: string };
    ospf: { path: string[]; ospf_cost: number };
  } | null>(null);

  const analyze = async () => {
    const r = await fetch(`${API}/network/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pkt_rate_pps: pps, avg_pkt_bytes: 120, tls_entropy: entropy, dst_port_entropy: 3.1, syn_ratio: syn, cidr, link_congestion: congestion }) });
    if (r.ok) {
      setData(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { analyze().catch(() => {}); }, []);

  const dock: { id: typeof tab; label: string; icon: typeof Shield }[] = [
    { id: 'hero', label: 'Quantum Shield', icon: Shield },
    { id: 'routing', label: 'CIDR & OSPF', icon: Route },
    { id: 'policy', label: 'Zero-Trust Matrix', icon: Network },
    { id: 'datasets', label: 'NetFlow EDA', icon: Layers },
    { id: 'ml', label: 'IDS Arena', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          <div className="absolute inset-0 z-0">
            <ThreePacketShield anomalyProb={data?.flow_verdict.anomaly_probability ?? 0.6} />
          </div>

          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(9,20,18,0.75)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              CSA0706 • BIOLUMINESCENT ZERO-TRUST FIREWALL
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-extrabold">NetSentinel<br />Quantum Gate</h1>
            <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--muted)' }}>
              Encrypted TLS payload entropy inspection with live 3D packet deflection against SYN floods and C2 exfiltration.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="spatial-glass p-5 space-y-3 text-xs">
              <div className="flex justify-between"><span>Packet Rate</span><strong className="font-mono">{pps} pps</strong></div>
              <input type="range" min="50" max="2400" step="50" value={pps} onChange={(e) => setPps(+e.target.value)} className="w-full" />
              <div className="flex justify-between"><span>TLS Entropy</span><strong className="font-mono">{entropy} bits</strong></div>
              <input type="range" min="1" max="8" step="0.2" value={entropy} onChange={(e) => setEntropy(+e.target.value)} className="w-full" />
            </div>
            <div className="spatial-glass p-5">
              <div className="text-xs font-mono" style={{ color: 'var(--muted)' }}>Flow Threat Classification</div>
              <div className="text-3xl font-extrabold mt-1" style={{ color: (data?.flow_verdict.anomaly_probability ?? 0) > 0.5 ? '#fb7185' : '#a3e635' }}>
                {data?.flow_verdict.verdict || 'ANALYZING'}
              </div>
              <div className="text-xs font-mono mt-1">Risk: {Math.round((data?.flow_verdict.anomaly_probability ?? 0) * 100)}%</div>
            </div>
            <div className="spatial-glass p-5 flex items-center justify-between">
              <div className="text-xs font-mono">
                <div style={{ color: 'var(--muted)' }}>Firewall Action</div>
                <strong className="text-base">{data?.flow_verdict.recommended_action}</strong>
              </div>
              <button onClick={analyze} className="t-btn-primary px-5 py-2.5 text-xs">Probe Flow</button>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold">{dock.find((d) => d.id === tab)?.label}</h2>

          {tab === 'routing' && (
            <div className="spatial-glass p-8 grid md:grid-cols-2 gap-6">
              <div className="space-y-4 text-xs">
                <input value={cidr} onChange={(e) => setCidr(e.target.value)} className="w-full px-4 py-3 rounded-2xl font-mono" style={{ background: 'var(--surface-2)' }} />
                <label className="block"><div className="flex justify-between mb-1.5"><span>Congestion Factor</span><strong>{congestion}x</strong></div><input type="range" min="0.5" max="4.5" step="0.5" value={congestion} onChange={(e) => setCongestion(+e.target.value)} className="w-full" /></label>
                <button onClick={analyze} className="t-btn-primary px-6 py-2.5">Solve CIDR & OSPF</button>
              </div>
              {data && (
                <div className="p-6 rounded-3xl space-y-2 font-mono text-xs" style={{ background: 'var(--surface-2)' }}>
                  <div>Network: <strong>{data.subnet.network}</strong> • Mask: {data.subnet.netmask}</div>
                  <div>Hosts: <strong style={{ color: 'var(--accent-2)' }}>{data.subnet.usable_hosts}</strong> ({data.subnet.first_host} – {data.subnet.last_host})</div>
                  <div>OSPF Path: <strong style={{ color: 'var(--accent)' }}>{data.ospf.path.join(' → ')}</strong></div>
                </div>
              )}
            </div>
          )}

          {tab === 'policy' && (
            <div className="spatial-glass p-8 space-y-3 font-mono text-xs">
              {[
                ['ZERO-01', 'EXTERNAL', 'AI_CLUSTER:443', 'ENTROPY > 7.4 && SYN > 0.7', 'BLOCK'],
                ['ZERO-02', '192.168.10.0/26', 'CORE_DB:5432', 'MTLS_CERT_VALID', 'ALLOW'],
              ].map(([id, s, d, c, a]) => (
                <div key={id} className="p-4 rounded-2xl flex justify-between" style={{ background: 'var(--surface-2)' }}>
                  <strong>{id}</strong><span>{s} → {d}</span><span style={{ color: a === 'BLOCK' ? 'var(--danger)' : 'var(--accent-2)' }}>{a}</span>
                </div>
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
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(9,20,18,0.86)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#2dd4bf' : 'transparent', color: active ? '#030908' : '#82b5ab' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
