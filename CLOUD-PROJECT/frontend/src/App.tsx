import { useEffect, useState } from 'react';
import { Activity, CloudLightning, Cpu, Database, Flame, Globe2, Layers, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { ThreeOrbitalGlobe } from './components/ThreeOrbitalGlobe';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  SmoothAreaChart,
  useWorkbench,
} from './components/WorkbenchModules';

interface Region {
  id: string;
  name: string;
  provider: string;
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
  base_latency_ms: number;
  carbon_gco2_kwh: number;
}

interface Incident {
  id: string;
  title: string;
  zone: string;
  severity_score: number;
  priority: string;
  assigned_region: string;
  population_impacted: number;
  attributions?: { feature: string; label: string; impact_points: number }[];
}

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'hero' | 'triage' | 'autoscale' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('hero');
  const wb = useWorkbench();

  const [regions, setRegions] = useState<Region[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [bench, setBench] = useState<{ rps_trace: number[]; ml_forecast_trace: number[]; results: Record<string, unknown>[]; winner_policy: string; sla_improvement_pct: number } | null>(null);
  const [peakRps, setPeakRps] = useState(2800);
  const [podCap, setPodCap] = useState(180);
  const [profile, setProfile] = useState('flash_flood_sos');
  const [triageOut, setTriageOut] = useState<{ incident: Incident; rationale: string; recommended_units: string[] } | null>(null);
  const [form, setForm] = useState({
    title: 'Ennore Coastal Cyclone Surge & Substation Alert',
    zone: 'North Chennai Corridor',
    disaster_type: 'cyclone',
    population_impacted: 18400,
    rainfall_mm_hr: 124,
    wind_kmh: 132,
    water_level_m: 2.4,
    power_grid_outage: 1,
    comms_degradation: 56,
    medical_sos_ratio: 0.44,
    vulnerable_population_norm: 0.84,
    prefer_low_carbon: true,
  });

  const syncDomain = async () => {
    const [ov, b] = await Promise.all([
      fetch(`${API}/overview`),
      fetch(`${API}/autoscale/benchmark`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workload_profile: profile, peak_rps: peakRps, pod_capacity_rps: podCap }) }),
    ]);
    if (ov.ok) {
      const d = await ov.json();
      setRegions(d.regions || []);
      setIncidents(d.recent_incidents || []);
    }
    if (b.ok) setBench(await b.json());
  };

  useEffect(() => { syncDomain().catch(() => {}); }, []);

  const cycleRegion = async (r: Region) => {
    const next = r.status === 'HEALTHY' ? 'DEGRADED' : r.status === 'DEGRADED' ? 'OFFLINE' : 'HEALTHY';
    await fetch(`${API}/regions/${r.id}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) });
    await syncDomain();
  };

  const runTriage = async () => {
    const res = await fetch(`${API}/triage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) {
      setTriageOut(await res.json());
      await syncDomain();
      await wb.refreshWorkbench();
    }
  };

  const dock: { id: typeof tab; label: string; icon: typeof Globe2 }[] = [
    { id: 'hero', label: 'Orbital World', icon: Globe2 },
    { id: 'triage', label: 'Chaos Triage', icon: ShieldAlert },
    { id: 'autoscale', label: 'ML Autoscaler', icon: Activity },
    { id: 'datasets', label: 'Dataset & EDA', icon: Layers },
    { id: 'ml', label: 'Model Arena', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'hero' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          {/* Full-Bleed WebGL Bloom World */}
          <div className="absolute inset-0 z-0">
            <ThreeOrbitalGlobe regions={regions} onSelectRegion={cycleRegion} />
          </div>

          {/* Asymmetric 2030 Hero Typography Overlay */}
          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4 pt-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(20,17,15,0.7)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
              <CloudLightning className="w-3.5 h-3.5" /> CSA1502 • AUTONOMOUS CLOUD MESH 2030
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-bold">
              Zero-Downtime<br />Disaster Cloud
            </h1>
            <p className="text-sm md:text-base max-w-lg leading-relaxed" style={{ color: 'var(--muted)' }}>
              Real-time carbon-aware multi-region orchestration with molten-core failover telemetry and predictive autoscaling. Click any 3D satellite node or dock module below.
            </p>
          </div>

          {/* Floating Spatial Bento Telemetry Cards at Bottom */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-4 pointer-events-auto">
            {regions.map((r) => (
              <button key={r.id} onClick={() => cycleRegion(r)} className="spatial-glass p-4 text-left flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono" style={{ color: 'var(--muted)' }}>{r.provider}</div>
                  <div className="font-bold text-sm">{r.id}</div>
                  <div className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--accent-2)' }}>{r.base_latency_ms}ms • {r.carbon_gco2_kwh}g</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold" style={{ background: r.status === 'HEALTHY' ? 'rgba(52,211,153,0.16)' : r.status === 'DEGRADED' ? 'rgba(251,191,36,0.2)' : 'rgba(251,113,133,0.2)', color: r.status === 'HEALTHY' ? '#34d399' : r.status === 'DEGRADED' ? '#fbbf24' : '#fb7185' }}>
                  {r.status}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>DisasterMesh Cloud AI</div>
              <h2 className="hero-display text-4xl font-bold mt-1">{dock.find((d) => d.id === tab)?.label}</h2>
            </div>
            <span className="px-4 py-1.5 rounded-full text-xs font-mono spatial-glass">Active Incidents: <strong>{incidents.length}</strong></span>
          </div>

          {tab === 'triage' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 spatial-glass p-7 space-y-5">
                <h3 className="text-xl font-bold">Dispatch Scenario</h3>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 rounded-2xl text-sm font-medium" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }} />
                {[
                  ['Rainfall (mm/hr)', 'rainfall_mm_hr', 0, 220],
                  ['Wind Velocity (km/h)', 'wind_kmh', 0, 200],
                  ['Comms Loss (%)', 'comms_degradation', 0, 100],
                ].map(([lbl, key, min, max]) => (
                  <label key={String(key)} className="block text-xs">
                    <div className="flex justify-between mb-1.5"><span>{lbl}</span><strong className="font-mono">{String((form as Record<string, unknown>)[String(key)])}</strong></div>
                    <input type="range" min={Number(min)} max={Number(max)} value={Number((form as Record<string, unknown>)[String(key)])} onChange={(e) => setForm({ ...form, [String(key)]: Number(e.target.value) })} className="w-full" />
                  </label>
                ))}
                <button onClick={runTriage} className="t-btn-primary w-full py-3.5 text-xs inline-flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" /> Score Severity & Failover
                </button>
              </div>
              <div className="lg:col-span-7 spatial-glass p-7 space-y-4">
                <h3 className="text-xl font-bold">SHAP Attribution & Routed Region</h3>
                {triageOut ? (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl" style={{ background: 'var(--surface-2)' }}>
                      <div className="text-xs font-mono" style={{ color: 'var(--accent)' }}>{triageOut.incident.id} → {triageOut.incident.assigned_region}</div>
                      <div className="text-3xl font-bold mt-1">{triageOut.incident.priority} ({triageOut.incident.severity_score}/100)</div>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--muted)' }}>{triageOut.rationale}</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {incidents.slice(0, 4).map((i) => (
                      <div key={i.id} className="p-4 rounded-2xl flex justify-between items-center text-xs" style={{ background: 'var(--surface-2)' }}>
                        <div><strong>{i.title}</strong><div className="font-mono mt-0.5" style={{ color: 'var(--muted)' }}>{i.zone} → {i.assigned_region}</div></div>
                        <span className="font-mono font-bold" style={{ color: 'var(--accent)' }}>{i.severity_score}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'autoscale' && (
            <div className="space-y-6">
              <div className="spatial-glass p-7 grid grid-cols-1 md:grid-cols-4 gap-5 items-end">
                <div>
                  <span className="text-xs block mb-2" style={{ color: 'var(--muted)' }}>Workload Profile</span>
                  <div className="flex gap-1.5">
                    {['flash_flood_sos', 'cyclone_landfall'].map((p) => (
                      <button key={p} onClick={() => setProfile(p)} className="px-3 py-2 rounded-full text-[11px] font-mono" style={{ background: profile === p ? 'var(--accent)' : 'var(--surface-2)', color: profile === p ? '#120902' : 'var(--ink)' }}>{p.split('_')[0]}</button>
                    ))}
                  </div>
                </div>
                <label className="text-xs"><div className="flex justify-between mb-1.5"><span>Peak RPS</span><strong>{peakRps}</strong></div><input type="range" min="600" max="8000" step="200" value={peakRps} onChange={(e) => setPeakRps(+e.target.value)} className="w-full" /></label>
                <label className="text-xs"><div className="flex justify-between mb-1.5"><span>Pod RPS</span><strong>{podCap}</strong></div><input type="range" min="80" max="450" step="20" value={podCap} onChange={(e) => setPodCap(+e.target.value)} className="w-full" /></label>
                <button onClick={syncDomain} className="t-btn-primary py-3 text-xs inline-flex items-center justify-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Run Benchmark</button>
              </div>
              {bench && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="spatial-glass p-7 space-y-3">
                    <div className="flex justify-between"><h4 className="font-bold">Observed RPS Horizon</h4><span className="font-mono text-xs" style={{ color: 'var(--accent)' }}>SLA Gain +{bench.sla_improvement_pct}%</span></div>
                    <SmoothAreaChart values={bench.rps_trace} color="#f97316" />
                  </div>
                  <div className="spatial-glass p-7 space-y-3">
                    <h4 className="font-bold">Policy Leaderboard (Winner: {bench.winner_policy})</h4>
                    <div className="space-y-2 text-xs font-mono">
                      {bench.results.map((r) => (
                        <div key={String(r.policy)} className="p-3 rounded-2xl flex justify-between" style={{ background: 'var(--surface-2)' }}>
                          <strong>{String(r.policy)}</strong>
                          <span>SLA {String(r.sla_violation_pct)}% • ${String(r.hourly_cost_usd)}/hr • {String(r.carbon_gco2)}g</span>
                        </div>
                      ))}
                    </div>
                  </div>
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

      {/* Apple VisionOS Floating Glass Command Dock */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(18,14,12,0.82)', border: '1px solid var(--border)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? 'var(--accent)' : 'transparent', color: active ? '#120902' : 'var(--muted)' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
