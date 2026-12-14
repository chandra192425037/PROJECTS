import { useEffect, useState } from 'react';
import { Camera, Cpu, Database, Flame, Layers, Radar, Sliders, UploadCloud } from 'lucide-react';
import { ThreeLidarViewport } from './components/ThreeLidarViewport';
import {
  BatchScorerPanel,
  DatasetEdaPanel,
  JsonDatabaseStudioPanel,
  ModelArenaPanel,
  useWorkbench,
} from './components/WorkbenchModules';

interface Det {
  label: string;
  confidence: number;
  distance_m?: number;
  depth_m?: number;
}

const API = '/api';

export default function App() {
  const [tab, setTab] = useState<'spatial' | 'vision' | 'quant' | 'datasets' | 'ml' | 'batch' | 'jsondb'>('spatial');
  const wb = useWorkbench();

  const [sceneType, setSceneType] = useState('highway_hazard');
  const [weather, setWeather] = useState('fog');
  const [conf, setConf] = useState(0.45);
  const [precision, setPrecision] = useState<'FP32' | 'FP16' | 'INT8'>('INT8');
  const [scanOut, setScanOut] = useState<{ detection_count: number; hazard_score: number; latency_ms: number; annotated_image_b64?: string; detections: Det[] } | null>(null);

  const runScene = async () => {
    const r = await fetch(`${API}/detect/scene`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scene_type: sceneType, weather, confidence_thresh: conf }),
    });
    if (r.ok) {
      setScanOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  useEffect(() => { runScene().catch(() => {}); }, []);

  const uploadImg = async (f: File) => {
    const fd = new FormData();
    fd.append('file', f);
    fd.append('confidence_thresh', String(conf));
    const r = await fetch(`${API}/detect/upload`, { method: 'POST', body: fd });
    if (r.ok) {
      setScanOut(await r.json());
      await wb.refreshWorkbench();
    }
  };

  const dock: { id: typeof tab; label: string; icon: typeof Radar }[] = [
    { id: 'spatial', label: 'Spatial LiDAR', icon: Radar },
    { id: 'vision', label: 'Dashcam Frame', icon: Camera },
    { id: 'quant', label: 'INT8 Quant Lab', icon: Sliders },
    { id: 'datasets', label: 'Dataset & EDA', icon: Layers },
    { id: 'ml', label: 'ML Arena', icon: Cpu },
    { id: 'batch', label: 'Batch Scorer', icon: Flame },
    { id: 'jsondb', label: 'JSON Vault', icon: Database },
  ];

  const qStats = { FP32: { fps: 42, map: 91.4, mb: 248 }, FP16: { fps: 88, map: 90.8, mb: 124 }, INT8: { fps: 154, map: 89.2, mb: 64 } }[precision];

  return (
    <div className="min-h-screen pb-28">
      {tab === 'spatial' ? (
        <section className="relative w-full min-h-[92vh] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
          <div className="absolute inset-0 z-0">
            <ThreeLidarViewport detections={scanOut?.detections || []} weather={weather} />
          </div>

          <div className="relative z-10 max-w-2xl pointer-events-none space-y-4">
            <span className="inline-flex px-4 py-1.5 rounded-full text-xs font-mono font-bold backdrop-blur-xl" style={{ background: 'rgba(255,255,255,0.8)', border: '1px solid var(--border)', color: '#ff3b1d' }}>
              ITA0514 • VISIONOS SPATIAL PERCEPTION
            </span>
            <h1 className="hero-display text-5xl md:text-7xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
              RoadGuard<br />Vision 2030
            </h1>
            <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--muted)' }}>
              Transmissive LiDAR obstacle perception calibrated for Indian monsoon corridors, night glare, and real-time INT8 edge inference.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
            <div className="spatial-glass p-4 flex flex-wrap items-center gap-3">
              {(['clear', 'fog', 'night_rain'] as const).map((w) => (
                <button key={w} onClick={() => setWeather(w)} className="px-4 py-2 rounded-full text-xs font-mono font-bold capitalize transition-all" style={{ background: weather === w ? '#121216' : 'var(--surface-2)', color: weather === w ? '#fff' : '#121216' }}>
                  {w.replace('_', ' ')}
                </button>
              ))}
              <button onClick={runScene} className="t-btn-primary px-5 py-2 text-xs">Scan Corridor</button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                ['Objects', String(scanOut?.detection_count ?? 0)],
                ['Hazard', `${scanOut?.hazard_score ?? 0}%`],
                ['Latency', `${scanOut?.latency_ms ?? 0}ms`],
              ].map(([k, v]) => (
                <div key={k} className="spatial-glass px-5 py-3 text-center">
                  <div className="text-[10px] font-mono uppercase" style={{ color: 'var(--muted)' }}>{k}</div>
                  <div className="text-xl font-bold font-mono">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 pt-10 space-y-6">
          <h2 className="hero-display text-4xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
            {dock.find((d) => d.id === tab)?.label}
          </h2>

          {tab === 'vision' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 spatial-glass p-7 space-y-5">
                <h3 className="text-xl font-bold">Dashcam Image & Weather Stress</h3>
                <div className="flex flex-wrap gap-2">
                  {['highway_hazard', 'urban_intersection', 'monsoon_waterlog'].map((s) => (
                    <button key={s} onClick={() => setSceneType(s)} className="px-3.5 py-2 rounded-full text-xs font-mono font-semibold" style={{ background: sceneType === s ? '#121216' : 'var(--surface-2)', color: sceneType === s ? '#fff' : '#121216' }}>{s}</button>
                  ))}
                </div>
                <label className="block text-xs"><div className="flex justify-between mb-1.5"><span>Confidence</span><strong>{Math.round(conf * 100)}%</strong></div><input type="range" min="0.15" max="0.9" step="0.05" value={conf} onChange={(e) => setConf(+e.target.value)} className="w-full" /></label>
                <button onClick={runScene} className="t-btn-primary w-full py-3.5 text-xs">Run Frame Synthesis</button>
                <label className="block p-6 rounded-3xl border-dashed text-center cursor-pointer" style={{ borderWidth: '1.5px', borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
                  <UploadCloud className="w-6 h-6 mx-auto mb-1" style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-bold">Upload Road Image (.JPG / .PNG)</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImg(e.target.files[0])} />
                </label>
              </div>
              <div className="lg:col-span-7 spatial-glass p-7">
                {scanOut?.annotated_image_b64 && <img src={`data:image/png;base64,${scanOut.annotated_image_b64}`} alt="Annotated frame" className="w-full rounded-2xl" />}
              </div>
            </div>
          )}

          {tab === 'quant' && (
            <div className="spatial-glass p-8 space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <h3 className="text-2xl font-bold">Orin Edge Quantization Trade-Off</h3>
                <div className="flex p-1 rounded-full" style={{ background: 'var(--surface-2)' }}>
                  {(['FP32', 'FP16', 'INT8'] as const).map((p) => (
                    <button key={p} onClick={() => setPrecision(p)} className="px-5 py-2 rounded-full text-xs font-mono font-bold" style={{ background: precision === p ? '#ff3b1d' : 'transparent', color: precision === p ? '#fff' : '#121216' }}>{p}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-5">
                {[['Inference Speed', `${qStats.fps} FPS`], ['Detection mAP@50', `${qStats.map}%`], ['Model Size', `${qStats.mb} MB`]].map(([k, v]) => (
                  <div key={k} className="p-6 rounded-3xl" style={{ background: 'var(--surface-2)' }}>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>{k}</div>
                    <div className="text-4xl font-extrabold font-mono mt-1">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'datasets' && <DatasetEdaPanel wb={wb} />}
          {tab === 'ml' && <ModelArenaPanel wb={wb} />}
          {tab === 'batch' && <BatchScorerPanel wb={wb} />}
          {tab === 'jsondb' && <JsonDatabaseStudioPanel wb={wb} />}
        </div>
      )}

      {/* Floating Apple VisionOS Frosted Dock */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[95vw]">
        <nav className="flex items-center gap-1 p-1.5 rounded-full backdrop-blur-2xl shadow-2xl overflow-x-auto" style={{ background: 'rgba(255,255,255,0.82)', border: '1px solid rgba(18,18,22,0.12)' }}>
          {dock.map((d) => {
            const Icon = d.icon;
            const active = tab === d.id;
            return (
              <button key={d.id} onClick={() => setTab(d.id)} className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all" style={{ background: active ? '#121216' : 'transparent', color: active ? '#fff' : '#60606b' }}>
                <Icon className="w-3.5 h-3.5" /> {d.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
