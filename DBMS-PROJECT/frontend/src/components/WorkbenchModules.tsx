import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  Filter,
  Flame,
  Layers,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

export interface WorkbenchConfig {
  slug: string;
  title: string;
  course: string;
  default_target: string;
  samples: { id: string; name: string; description: string }[];
}

export interface DatasetSummary {
  id: string;
  name: string;
  source: string;
  rows: number;
  columns_count: number;
  missing_cells: number;
  anomaly_cells: number;
  recommended_target: string;
  all_columns: string[];
  created_at: string;
}

export interface ColumnProfile {
  name: string;
  kind: 'numeric' | 'categorical';
  dtype: string;
  missing: number;
  missing_pct: number;
  unique: number;
  min?: number;
  q25?: number;
  median?: number;
  mean?: number;
  q75?: number;
  max?: number;
  std?: number;
  skew?: number;
  outliers?: number;
  histogram?: { bin: string; count: number }[];
  top_values?: { label: string; count: number }[];
}

export interface DatasetDetail extends DatasetSummary {
  duplicate_rows: number;
  numeric_columns: string[];
  column_profiles: ColumnProfile[];
  correlation: { labels: string[]; matrix: number[][] };
  preview: Record<string, string | number | null>[];
}

export interface ModelRunResult {
  id: string;
  dataset_id: string;
  target_column: string;
  task_type: 'classification' | 'regression';
  hyperparams: { test_size: number; n_estimators: number; max_depth: number; scaler: string };
  train_rows: number;
  test_rows: number;
  winner: string;
  leaderboard: Record<string, string | number>[];
  feature_importances: { feature: string; importance_pct: number }[];
  calibration: { idx: number; actual: string | number; predicted: string | number }[];
  created_at: string;
}

const API = '/api';

export function useWorkbench() {
  const [config, setConfig] = useState<WorkbenchConfig | null>(null);
  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [activeDataset, setActiveDataset] = useState<DatasetDetail | null>(null);
  const [modelRun, setModelRun] = useState<ModelRunResult | null>(null);
  const [studio, setStudio] = useState<{
    engine: string;
    file: string;
    counts: Record<string, number>;
    collections: Record<string, Record<string, unknown>[]>;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshWorkbench = async (preferId?: string) => {
    try {
      const [cfgRes, stRes] = await Promise.all([fetch(`${API}/workbench/config`), fetch(`${API}/db/studio`)]);
      if (cfgRes.ok) {
        const cfgJson = await cfgRes.json();
        setConfig(cfgJson.config);
        const list: DatasetSummary[] = cfgJson.datasets || [];
        setDatasets(list);
        const targetId = preferId || activeDataset?.id || list[0]?.id;
        if (targetId) {
          const dRes = await fetch(`${API}/datasets/${targetId}`);
          if (dRes.ok) setActiveDataset(await dRes.json());
        }
      }
      if (stRes.ok) {
        const stJson = await stRes.json();
        setStudio(stJson);
        const runs = stJson.collections?.model_runs || [];
        if (runs.length > 0 && !modelRun) setModelRun(runs[0] as ModelRunResult);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sync failed');
    }
  };

  useEffect(() => {
    refreshWorkbench().catch(() => {});
  }, []);

  const selectDataset = async (id: string) => {
    setBusy(true);
    try {
      const r = await fetch(`${API}/datasets/${id}`);
      if (r.ok) setActiveDataset(await r.json());
    } finally {
      setBusy(false);
    }
  };

  const loadSample = async (sampleId?: string) => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`${API}/datasets/load-sample`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sample_id: sampleId || null }),
      });
      if (!r.ok) throw new Error(await r.text());
      const ds: DatasetDetail = await r.json();
      setActiveDataset(ds);
      await refreshWorkbench(ds.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sample error');
    } finally {
      setBusy(false);
    }
  };

  const uploadFile = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch(`${API}/datasets/upload`, { method: 'POST', body: fd });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || 'Upload failed');
      const ds: DatasetDetail = await r.json();
      setActiveDataset(ds);
      await refreshWorkbench(ds.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  const deleteDs = async (id: string) => {
    await fetch(`${API}/datasets/${id}`, { method: 'DELETE' });
    await refreshWorkbench();
  };

  const trainModels = async (params: {
    dataset_id: string;
    target_column: string;
    test_size: number;
    n_estimators: number;
    max_depth: number;
    scaler_mode: string;
  }) => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`${API}/lab/train`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || 'Training failed');
      const res: ModelRunResult = await r.json();
      setModelRun(res);
      await refreshWorkbench(params.dataset_id);
      return res;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Training failed');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const deleteStudioRecord = async (collection: string, id: string) => {
    await fetch(`${API}/db/studio/${collection}/${id}`, { method: 'DELETE' });
    await refreshWorkbench();
  };

  return {
    config,
    datasets,
    activeDataset,
    modelRun,
    studio,
    busy,
    error,
    refreshWorkbench,
    selectDataset,
    loadSample,
    uploadFile,
    deleteDs,
    trainModels,
    deleteStudioRecord,
  };
}

export function SmoothAreaChart({ values, color }: { values: number[]; color?: string }) {
  const stroke = color || 'var(--accent)';
  const safe = values.length > 1 ? values : [12, 24, 18, 36, 28, 42];
  const minV = Math.min(...safe);
  const maxV = Math.max(...safe, minV + 1);
  const w = 520;
  const h = 150;
  const pts = safe.map((v, i) => [
    10 + (i / (safe.length - 1)) * (w - 20),
    h - 14 - ((v - minV) / (maxV - minV)) * (h - 28),
  ]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${pts[pts.length - 1][0].toFixed(1)} ${h} L ${pts[0][0].toFixed(1)} ${h} Z`;
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36">
      <defs>
        <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.38" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#g-${uid})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DatasetEdaPanel({ wb }: { wb: ReturnType<typeof useWorkbench> }) {
  const ds = wb.activeDataset;
  const [selectedCol, setSelectedCol] = useState('');
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (ds?.column_profiles?.length && (!selectedCol || !ds.column_profiles.some((c) => c.name === selectedCol))) {
      setSelectedCol(ds.column_profiles[0].name);
    }
  }, [ds?.id]);

  const activeCol = useMemo(
    () => ds?.column_profiles.find((c) => c.name === selectedCol) || ds?.column_profiles[0],
    [ds, selectedCol]
  );

  return (
    <div className="space-y-6">
      {wb.error && (
        <div className="spatial-glass p-4 flex items-center gap-3 text-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{wb.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <label
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files?.[0]) wb.uploadFile(e.dataTransfer.files[0]);
          }}
          className="lg:col-span-5 spatial-glass p-7 cursor-pointer flex flex-col justify-between gap-4 border-dashed"
          style={{ borderWidth: '1.5px', borderColor: dragOver ? 'var(--accent)' : 'var(--border)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
                <Upload className="w-3 h-3" /> CSV / JSON Ingestion
              </span>
              <h3 className="text-2xl font-bold mt-3 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                Drop Dataset Here
              </h3>
              <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                Automatically profiles statistical moments, distributions, skewness, IQR outlier counts, and Pearson correlation matrices.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t text-xs font-medium" style={{ borderColor: 'var(--border)' }}>
            <span style={{ color: 'var(--muted)' }}>Instant Panda-NumPy Profiling</span>
            <span className="px-4 py-1.5 rounded-full font-semibold" style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}>
              {wb.busy ? 'Analyzing...' : 'Browse File'}
            </span>
          </div>
          <input type="file" accept=".csv,.json" className="hidden" onChange={(e) => e.target.files?.[0] && wb.uploadFile(e.target.files[0])} />
        </label>

        <div className="lg:col-span-7 spatial-glass p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--accent)' }}>Curated 2025–2026 Corpora</span>
              <h3 className="text-xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Benchmark Datasets</h3>
            </div>
            {ds && (
              <a href={`${API}/datasets/${ds.id}/csv`} download={`${ds.id}.csv`} className="t-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </a>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {(wb.config?.samples || []).map((s) => (
              <button
                key={s.id}
                onClick={() => wb.loadSample(s.id)}
                disabled={wb.busy}
                className="text-left p-4 rounded-2xl transition-all hover:scale-[1.01]"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{s.name}</span>
                  <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                </div>
                <p className="text-[11px] mt-1.5 line-clamp-2" style={{ color: 'var(--muted)' }}>{s.description}</p>
              </button>
            ))}
          </div>

          {wb.datasets.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {wb.datasets.map((item) => {
                const active = item.id === ds?.id;
                return (
                  <div
                    key={item.id}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      background: active ? 'var(--accent)' : 'var(--surface-2)',
                      color: active ? 'var(--accent-ink)' : 'var(--ink)',
                    }}
                  >
                    <button onClick={() => wb.selectDataset(item.id)}>
                      {item.name} ({item.rows}r)
                    </button>
                    {wb.datasets.length > 1 && (
                      <button onClick={() => wb.deleteDs(item.id)} className="opacity-70 hover:opacity-100">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {ds && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Samples', val: ds.rows.toLocaleString(), tone: 'var(--accent)' },
              { label: 'Dimensions', val: String(ds.columns_count), tone: 'var(--accent-2)' },
              { label: 'Null Cells', val: String(ds.missing_cells), tone: 'var(--ink)' },
              { label: 'IQR Outliers', val: String(ds.anomaly_cells), tone: 'var(--danger)' },
              { label: 'Target', val: ds.recommended_target, tone: 'var(--accent)' },
            ].map((k) => (
              <div key={k.label} className="spatial-glass p-5">
                <div className="text-xs font-medium" style={{ color: 'var(--muted)' }}>{k.label}</div>
                <div className="text-2xl font-bold mt-1 truncate tracking-tight" style={{ color: k.tone }}>{k.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-4 spatial-glass p-6 space-y-2.5 max-h-[430px] overflow-y-auto">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Feature Schema</span>
                <FileSpreadsheet className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
              {ds.column_profiles.map((col) => {
                const active = col.name === activeCol?.name;
                return (
                  <button
                    key={col.name}
                    onClick={() => setSelectedCol(col.name)}
                    className="w-full text-left p-3 rounded-2xl transition-all flex items-center justify-between"
                    style={{
                      background: active ? 'var(--accent)' : 'var(--surface-2)',
                      color: active ? 'var(--accent-ink)' : 'var(--ink)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{col.name}</div>
                      <div className="text-[10px] opacity-75">{col.kind} • {col.unique} unique</div>
                    </div>
                    <span className="text-[10px] font-mono opacity-85">{col.outliers ? `${col.outliers} out` : col.dtype}</span>
                  </button>
                );
              })}
            </div>

            <div className="xl:col-span-4 spatial-glass p-6 space-y-4">
              {activeCol && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>Distribution Profile</span>
                      <h4 className="text-lg font-bold">{activeCol.name}</h4>
                    </div>
                    <BarChart3 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                  </div>
                  {activeCol.kind === 'numeric' && activeCol.histogram ? (
                    <>
                      <div className="grid grid-cols-3 gap-2.5 text-xs">
                        {[
                          ['Min', activeCol.min],
                          ['Median', activeCol.median],
                          ['Max', activeCol.max],
                          ['Mean', activeCol.mean],
                          ['StdDev', activeCol.std],
                          ['Skew', activeCol.skew],
                        ].map(([lbl, v]) => (
                          <div key={String(lbl)} className="p-2.5 rounded-2xl" style={{ background: 'var(--surface-2)' }}>
                            <div className="text-[10px]" style={{ color: 'var(--muted)' }}>{lbl}</div>
                            <div className="font-mono font-bold mt-0.5">{String(v)}</div>
                          </div>
                        ))}
                      </div>
                      <div className="h-40 flex items-end gap-2 p-3 rounded-2xl" style={{ background: 'var(--surface-2)' }}>
                        {(() => {
                          const maxC = Math.max(...activeCol.histogram.map((h) => h.count), 1);
                          return activeCol.histogram.map((h) => (
                            <div key={h.bin} className="flex-1 flex flex-col items-center justify-end h-full" title={`${h.bin}: ${h.count}`}>
                              <div className="w-full rounded-full transition-all" style={{ height: `${Math.max(10, (h.count / maxC) * 100)}%`, background: 'var(--accent)' }} />
                            </div>
                          ));
                        })()}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 pt-2">
                      {(activeCol.top_values || []).map((tv) => (
                        <div key={tv.label} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-medium">
                            <span>{tv.label}</span>
                            <span className="font-mono">{tv.count}</span>
                          </div>
                          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (tv.count / Math.max(1, ds.rows)) * 100)}%`, background: 'var(--accent)' }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="xl:col-span-4 spatial-glass p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--accent-2)' }}>Multivariate</span>
                  <h4 className="text-lg font-bold">Correlation Heatmap</h4>
                </div>
                <Layers className="w-4 h-4" style={{ color: 'var(--accent-2)' }} />
              </div>
              {ds.correlation.labels.length >= 2 && (
                <div className="grid gap-1 text-[9px] font-mono" style={{ gridTemplateColumns: `72px repeat(${ds.correlation.labels.length}, minmax(22px, 1fr))` }}>
                  <div />
                  {ds.correlation.labels.map((l) => <div key={l} className="truncate text-center" style={{ color: 'var(--muted)' }}>{l.slice(0, 4)}</div>)}
                  {ds.correlation.matrix.map((row, ri) => (
                    <React.Fragment key={ds.correlation.labels[ri]}>
                      <div className="truncate pr-1 flex items-center">{ds.correlation.labels[ri].slice(0, 10)}</div>
                      {row.map((val, ci) => {
                        const alpha = Math.min(0.9, Math.abs(val) * 0.8 + 0.1);
                        return (
                          <div
                            key={ci}
                            title={`${ds.correlation.labels[ri]} × ${ds.correlation.labels[ci]} = ${val}`}
                            className="h-7 rounded-lg flex items-center justify-center font-bold"
                            style={{
                              background: val >= 0 ? `color-mix(in srgb, var(--accent) ${Math.round(alpha * 100)}%, transparent)` : `color-mix(in srgb, var(--danger) ${Math.round(alpha * 100)}%, transparent)`,
                              color: Math.abs(val) > 0.5 ? 'var(--accent-ink)' : 'var(--ink)',
                            }}
                          >
                            {val.toFixed(1)}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="spatial-glass p-6 space-y-3">
            <h4 className="text-sm font-bold">Tabular Sample ({ds.preview.length} of {ds.rows} rows)</h4>
            <div className="overflow-x-auto max-h-64">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr style={{ color: 'var(--muted)' }}>
                    {ds.all_columns.map((c) => <th key={c} className="py-2 pr-4">{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {ds.preview.slice(0, 14).map((row, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: 'var(--border)' }}>
                      {ds.all_columns.map((c) => <td key={c} className="py-2 pr-4 whitespace-nowrap">{row[c] ?? '—'}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function ModelArenaPanel({ wb }: { wb: ReturnType<typeof useWorkbench> }) {
  const ds = wb.activeDataset;
  const [target, setTarget] = useState('');
  const [testSize, setTestSize] = useState(0.25);
  const [nEstimators, setNEstimators] = useState(80);
  const [maxDepth, setMaxDepth] = useState(6);
  const [scaler, setScaler] = useState('standard');

  useEffect(() => {
    if (ds?.recommended_target) setTarget(ds.recommended_target);
  }, [ds?.id]);

  const run = wb.modelRun;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 spatial-glass p-7 space-y-5">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: 'var(--accent)' }}>Scikit-Learn Auto-Arena</span>
          <h3 className="text-2xl font-bold mt-1" style={{ fontFamily: 'var(--font-display)' }}>Train & Tune</h3>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <span className="font-semibold block mb-1.5" style={{ color: 'var(--muted)' }}>Target Column</span>
            <select value={target} onChange={(e) => setTarget(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl font-mono" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--ink)' }}>
              {(ds?.all_columns || []).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <label className="block">
            <div className="flex justify-between mb-1.5"><span>Test Split</span><strong>{Math.round(testSize * 100)}%</strong></div>
            <input type="range" min="0.1" max="0.45" step="0.05" value={testSize} onChange={(e) => setTestSize(+e.target.value)} className="w-full" />
          </label>
          <label className="block">
            <div className="flex justify-between mb-1.5"><span>Ensemble Trees</span><strong>{nEstimators}</strong></div>
            <input type="range" min="20" max="200" step="20" value={nEstimators} onChange={(e) => setNEstimators(+e.target.value)} className="w-full" />
          </label>
          <label className="block">
            <div className="flex justify-between mb-1.5"><span>Max Depth</span><strong>{maxDepth}</strong></div>
            <input type="range" min="2" max="16" step="1" value={maxDepth} onChange={(e) => setMaxDepth(+e.target.value)} className="w-full" />
          </label>

          <div>
            <span className="font-semibold block mb-1.5" style={{ color: 'var(--muted)' }}>Feature Normalization</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full" style={{ background: 'var(--surface-2)' }}>
              {(['standard', 'robust', 'none'] as const).map((sc) => (
                <button key={sc} onClick={() => setScaler(sc)} className="py-1.5 rounded-full text-[11px] font-semibold capitalize transition-all" style={{ background: scaler === sc ? 'var(--accent)' : 'transparent', color: scaler === sc ? 'var(--accent-ink)' : 'var(--muted)' }}>
                  {sc}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          disabled={!ds || wb.busy}
          onClick={() => ds && wb.trainModels({ dataset_id: ds.id, target_column: target || ds.recommended_target, test_size: testSize, n_estimators: nEstimators, max_depth: maxDepth, scaler_mode: scaler })}
          className="t-btn-primary w-full py-3.5 text-xs inline-flex items-center justify-center gap-2"
        >
          <Play className="w-3.5 h-3.5" /> {wb.busy ? 'Training Ensemble...' : 'Train 4 ML Models Live'}
        </button>
      </div>

      <div className="lg:col-span-8 space-y-6">
        {run ? (
          <>
            <div className="spatial-glass p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase" style={{ color: 'var(--accent)' }}>{run.task_type} • {run.train_rows} train / {run.test_rows} test</span>
                  <h4 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Winner: {run.winner}</h4>
                </div>
                <span className="px-4 py-1.5 rounded-full text-xs font-mono font-bold" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
                  Target: {run.target_column}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr style={{ color: 'var(--muted)' }}>
                      <th className="py-2">Model</th>
                      {run.task_type === 'classification' ? (<><th className="py-2">Accuracy %</th><th className="py-2">F1-Macro %</th></>) : (<><th className="py-2">R²</th><th className="py-2">RMSE</th><th className="py-2">MAE</th></>)}
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.leaderboard.map((row, idx) => (
                      <tr key={String(row.model)} className="border-t" style={{ borderColor: 'var(--border)' }}>
                        <td className="py-3 font-bold flex items-center gap-2">{idx === 0 && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}{String(row.model)}</td>
                        {run.task_type === 'classification' ? (<><td style={{ color: 'var(--accent)' }}>{String(row.accuracy_pct)}%</td><td>{String(row.f1_macro_pct)}%</td></>) : (<><td style={{ color: 'var(--accent)' }}>{String(row.r2)}</td><td>{String(row.rmse)}</td><td>{String(row.mae)}</td></>)}
                        <td style={{ color: 'var(--muted)' }}>{String(row.train_ms)} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="spatial-glass p-6 space-y-3">
                <h4 className="text-sm font-bold">Top Feature Drivers</h4>
                {run.feature_importances.map((f) => (
                  <div key={f.feature} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono"><span>{f.feature}</span><strong style={{ color: 'var(--accent)' }}>{f.importance_pct}%</strong></div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, f.importance_pct * 1.4)}%`, background: 'var(--accent)' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="spatial-glass p-6 space-y-3">
                <h4 className="text-sm font-bold">Calibration Trace</h4>
                <div className="max-h-56 overflow-y-auto space-y-2 text-xs font-mono">
                  {run.calibration.slice(0, 14).map((c) => (
                    <div key={c.idx} className="flex justify-between px-3.5 py-2 rounded-2xl" style={{ background: 'var(--surface-2)' }}>
                      <span>#{c.idx} Actual: <strong>{String(c.actual)}</strong></span>
                      <span style={{ color: 'var(--accent)' }}>Pred: {String(c.predicted)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="spatial-glass p-12 text-center space-y-3">
            <Cpu className="w-10 h-10 mx-auto" style={{ color: 'var(--accent)' }} />
            <div className="text-lg font-bold">Click Train 4 ML Models Live</div>
          </div>
        )}
      </div>
    </div>
  );
}

export function BatchScorerPanel({ wb }: { wb: ReturnType<typeof useWorkbench> }) {
  const ds = wb.activeDataset;
  const [filter, setFilter] = useState<'ALL' | 'ANOMALY' | 'WATCH' | 'NORMAL'>('ALL');
  const [batchOut, setBatchOut] = useState<{ job: Record<string, unknown>; scored_rows: Record<string, string | number | null>[] } | null>(null);
  const [running, setRunning] = useState(false);

  const runBatch = async () => {
    if (!ds) return;
    setRunning(true);
    try {
      const r = await fetch(`${API}/lab/batch-score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataset_id: ds.id, limit: 60 }),
      });
      if (r.ok) {
        setBatchOut(await r.json());
        await wb.refreshWorkbench(ds.id);
      }
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (ds && !batchOut) runBatch().catch(() => {});
  }, [ds?.id]);

  const rows = (batchOut?.scored_rows || []).filter((r) => filter === 'ALL' || r._batch_flag === filter);

  return (
    <div className="space-y-6">
      <div className="spatial-glass p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: 'var(--accent)' }}>Multivariate Outlier Engine</span>
          <h3 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Batch Telemetry Anomaly Sweeper</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-1 rounded-full" style={{ background: 'var(--surface-2)' }}>
            {(['ALL', 'ANOMALY', 'WATCH', 'NORMAL'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all" style={{ background: filter === f ? 'var(--accent)' : 'transparent', color: filter === f ? 'var(--accent-ink)' : 'var(--muted)' }}>
                <Filter className="w-3 h-3 inline mr-1" />{f}
              </button>
            ))}
          </div>
          <button onClick={runBatch} disabled={running || !ds} className="t-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" /> {running ? 'Scanning...' : 'Scan Batch'}
          </button>
        </div>
      </div>

      {batchOut && (
        <div className="spatial-glass p-6 space-y-3 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr style={{ color: 'var(--muted)' }}>
                <th className="py-2 pr-3">Flag</th>
                <th className="py-2 pr-3">Z-Risk %</th>
                {rows[0] && Object.keys(rows[0]).filter((k) => !k.startsWith('_')).slice(0, 7).map((k) => <th key={k} className="py-2 pr-3">{k}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-2.5 pr-3 font-bold" style={{ color: r._batch_flag === 'ANOMALY' ? 'var(--danger)' : 'var(--accent)' }}>{String(r._batch_flag)}</td>
                  <td className="py-2.5 pr-3">{String(r._anomaly_z_pct)}%</td>
                  {Object.keys(r).filter((k) => !k.startsWith('_')).slice(0, 7).map((k) => <td key={k} className="py-2.5 pr-3">{String(r[k])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function JsonDatabaseStudioPanel({ wb }: { wb: ReturnType<typeof useWorkbench> }) {
  const studio = wb.studio;
  const colNames = Object.keys(studio?.collections || {});
  const [activeCol, setActiveCol] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (colNames.length && (!activeCol || !colNames.includes(activeCol))) setActiveCol(colNames[0]);
  }, [studio]);

  const records = (studio?.collections?.[activeCol] || []).filter((r) => !search.trim() || JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));

  const exportSnapshot = () => {
    if (!studio) return;
    const blob = new Blob([JSON.stringify(studio, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${wb.config?.slug || 'project'}_db.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="spatial-glass p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--accent)' }}>{studio?.engine}</span>
          <h3 className="text-2xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
            <Database className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Persistent JSON Vault
          </h3>
          <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--muted)' }}>{studio?.file}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => wb.refreshWorkbench()} className="t-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" /> Sync</button>
          <button onClick={exportSnapshot} className="t-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export Snapshot</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 spatial-glass p-5 space-y-2">
          {colNames.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCol(c)}
              className="w-full text-left px-4 py-2.5 rounded-2xl text-xs font-mono flex justify-between transition-all"
              style={{
                background: activeCol === c ? 'var(--accent)' : 'var(--surface-2)',
                color: activeCol === c ? 'var(--accent-ink)' : 'var(--ink)',
              }}
            >
              <span className="font-bold truncate">{c}</span>
              <span>{studio?.counts?.[c] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-9 spatial-glass p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3 items-center">
            <span className="text-sm font-bold font-mono">{activeCol} ({records.length})</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5" style={{ color: 'var(--muted)' }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search JSON documents..." className="pl-9 pr-4 py-2 rounded-full text-xs font-mono" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--ink)' }} />
            </div>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto">
            {records.slice(0, 20).map((rec, idx) => (
              <div key={String(rec.id || idx)} className="p-4 rounded-2xl space-y-2" style={{ background: 'var(--surface-2)' }}>
                <div className="flex justify-between items-center text-xs font-mono">
                  <strong style={{ color: 'var(--accent)' }}>ID: {String(rec.id || idx)}</strong>
                  {rec.id !== undefined && (
                    <button onClick={() => wb.deleteStudioRecord(activeCol, String(rec.id))} className="inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--danger)' }}>
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
                <pre className="text-[11px] font-mono overflow-x-auto max-h-36 whitespace-pre-wrap" style={{ color: 'var(--muted)' }}>
                  {JSON.stringify(rec, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
