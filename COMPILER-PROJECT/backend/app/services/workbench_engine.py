"""Unified Dataset Upload, EDA Profiler, Scikit-Learn Arena & Batch Inference Engine."""

from __future__ import annotations

import datetime
import io
import json
import math
import threading
import time
import uuid
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import (
    ExtraTreesClassifier,
    ExtraTreesRegressor,
    GradientBoostingClassifier,
    GradientBoostingRegressor,
    RandomForestClassifier,
    RandomForestRegressor,
)
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import accuracy_score, f1_score, mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler, StandardScaler

from ..database import json_db

DOMAIN_CFG: dict[str, Any] = {
    "slug": "COMPILER-PROJECT",
    "title": "PromptShield Compiler",
    "course": "CSA1405 Compiler Design",
    "default_target": "injection_verdict",
    "samples": [
        {
            "id": "promptshield_ast_corpus_2025",
            "name": "Agentic Prompt Lexer & Taint CFG Corpus (220 prompts)",
            "description": "Token length, AST nesting depth, taint sources, sanitizer coverage, entropy, and injection verdict."
        },
        {
            "id": "wasm_ir_optimization_pass",
            "name": "Static Guardrail IR Pass Overhead (160 pipelines)",
            "description": "CFG basic-block count, DFA states, dead-branch eliminations, and compile latency microseconds."
        }
    ]
}

DATA_DIR: Path = Path(json_db.DB_JSON_PATH).resolve().parent
DATASETS_DIR: Path = DATA_DIR / "datasets"
_LOCK = getattr(json_db, "_LOCK", threading.Lock())


def _read_full_store() -> dict[str, Any]:
    path = Path(json_db.DB_JSON_PATH)
    if not path.exists():
        return {}
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except Exception:
        return {}


def _write_full_store(store: dict[str, Any]) -> None:
    path = Path(json_db.DB_JSON_PATH)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(store, indent=2), encoding="utf-8")


def _insert_into_collection(collection: str, record: dict[str, Any], max_items: int = 120) -> None:
    with _LOCK:
        store = _read_full_store()
        items = list(store.get(collection, []))
        items.insert(0, record)
        store[collection] = items[:max_items]
        _write_full_store(store)


def _generate_sample_df(sample_id: str) -> pd.DataFrame:
    rng = np.random.default_rng(abs(hash(sample_id)) % (2**31))
    slug = DOMAIN_CFG["slug"]
    n = 210

    if slug == "CLOUD-PROJECT":
        rain = rng.gamma(2.2, 28.0, n).round(1)
        wind = (22 + rain * 0.65 + rng.normal(0, 14, n)).clip(10, 185).round(1)
        rps = (450 + rain * 16 + rng.normal(0, 180, n)).clip(180, 4800).round(0)
        cpu = (22 + rps / 65.0 + rng.normal(0, 6, n)).clip(8, 99).round(1)
        latency = (18 + np.maximum(0, cpu - 58) * 3.4 + rng.normal(0, 8, n)).clip(12, 420).round(1)
        carbon = rng.uniform(110, 460, n).round(1)
        risk = 0.35 * (rain / 120) + 0.3 * (wind / 150) + 0.35 * (cpu / 100) + rng.normal(0, 0.06, n)
        failover = (risk > 0.54).astype(int)
        severity = (risk * 100).clip(5, 99).round(1)
        return pd.DataFrame({
            "rainfall_mm_hr": rain, "wind_kmh": wind, "http_rps": rps,
            "pod_cpu_pct": cpu, "p95_latency_ms": latency, "carbon_gco2": carbon,
            "severity_score": severity, "failover_triggered": failover,
        })

    if slug == "CV-PROJECT":
        dist = rng.uniform(4.5, 110.0, n).round(1)
        rel_vel = rng.normal(-22, 18, n).round(1)
        fog = rng.beta(1.5, 3.2, n).round(3)
        lux = rng.uniform(40, 18000, n).round(0)
        area_px = (92000 / np.maximum(dist, 4) + rng.normal(0, 450, n)).clip(180, 26000).round(0)
        radar_rcs = rng.uniform(-12, 24, n).round(2)
        ttc = (dist / np.maximum(1.5, np.abs(rel_vel) / 3.6)).clip(0.3, 18.0).round(2)
        hazard = np.where((ttc < 2.2) | ((dist < 24) & (fog > 0.42)), "CRITICAL",
                 np.where((ttc < 4.5) | (fog > 0.5), "WARN", "SAFE"))
        return pd.DataFrame({
            "distance_m": dist, "rel_velocity_kmh": rel_vel, "fog_density": fog,
            "illumination_lux": lux, "bbox_area_px": area_px, "radar_rcs_db": radar_rcs,
            "ttc_seconds": ttc, "hazard_class": hazard,
        })

    if slug == "FODS-PROJECT":
        precip = rng.gamma(2.0, 32.0, n).round(1)
        soil = (35 + precip * 0.42 + rng.normal(0, 7, n)).clip(18, 99).round(1)
        imperv = rng.uniform(25, 92, n).round(1)
        runoff = (0.35 * precip * (imperv / 100) + soil * 0.28 + rng.normal(0, 5, n)).clip(4, 180).round(1)
        river = (0.8 + runoff * 0.032 + rng.normal(0, 0.25, n)).clip(0.5, 6.2).round(2)
        baro = (1016 - precip * 0.14 + rng.normal(0, 3.5, n)).clip(972, 1025).round(1)
        prob = (1 / (1 + np.exp(-(river - 3.1) * 1.65))).round(3)
        lvl = np.where(prob > 0.72, "SEVERE", np.where(prob > 0.42, "MODERATE", "NOMINAL"))
        return pd.DataFrame({
            "precip_mm_24h": precip, "soil_moisture_pct": soil, "urban_impervious_pct": imperv,
            "upstream_runoff_m3s": runoff, "river_stage_m": river, "barometric_hpa": baro,
            "inundation_prob": prob, "flood_risk_level": lvl,
        })

    if slug == "ML-PROJECT":
        ad = rng.uniform(500, 14000, n).round(0)
        disc = rng.uniform(0, 32, n).round(1)
        promo = (rng.random(n) > 0.62).astype(int)
        sessions = (1200 + ad * 1.45 + promo * 3200 + rng.normal(0, 900, n)).clip(800, 36000).round(0)
        inv_days = rng.uniform(6, 54, n).round(1)
        comp_idx = rng.uniform(0.75, 1.35, n).round(2)
        conv = (2.1 + disc * 0.08 + promo * 0.9 - comp_idx * 0.6 + rng.normal(0, 0.35, n)).clip(0.6, 8.5).round(2)
        rev = (sessions * (conv / 100.0) * (112 - disc * 0.9) + ad * 0.85 + rng.normal(0, 1800, n)).clip(4000, 95000).round(2)
        return pd.DataFrame({
            "ad_spend_usd": ad, "discount_pct": disc, "promo_active": promo,
            "traffic_sessions": sessions, "inventory_days": inv_days, "competitor_index": comp_idx,
            "conversion_pct": conv, "revenue_usd": rev,
        })

    if slug == "DSA-PROJECT":
        solar = rng.uniform(25, 240, n).round(1)
        wind = rng.uniform(18, 190, n).round(1)
        demand = (95 + rng.gamma(3.2, 48, n)).clip(70, 440).round(1)
        imp = rng.uniform(0.8, 7.5, n).round(2)
        hops = rng.integers(1, 7, n)
        temp = (34 + np.maximum(0, demand - (solar + wind) * 0.6) * 0.28 + rng.normal(0, 3, n)).clip(28, 98).round(1)
        tx_loss = (imp * 0.85 + hops * 0.65 + rng.normal(0, 0.5, n)).clip(1.2, 16.5).round(2)
        overload = ((demand > (solar + wind) * 1.08) | (temp > 78)).astype(int)
        return pd.DataFrame({
            "solar_mw": solar, "wind_mw": wind, "demand_mw": demand,
            "line_impedance_ohm": imp, "hop_count": hops, "transformer_temp_c": temp,
            "tx_loss_pct": tx_loss, "overload_status": overload,
        })

    if slug == "OS-PROJECT":
        burst = rng.gamma(2.4, 24, n).round(1)
        iowait = rng.gamma(1.6, 14, n).round(1)
        mem = rng.uniform(48, 2048, n).round(0)
        nice = rng.integers(-15, 19, n)
        ctx = (12 + burst * 1.4 + rng.normal(0, 15, n)).clip(2, 420).round(0)
        miss = rng.uniform(1.2, 26.0, n).round(2)
        turnaround = (burst * 1.9 + iowait * 1.3 + miss * 3.1 + rng.normal(0, 12, n)).clip(10, 620).round(1)
        starv = ((nice > 7) & (burst > 45) | (miss > 19.5)).astype(int)
        return pd.DataFrame({
            "cpu_burst_ms": burst, "io_wait_ms": iowait, "memory_rss_mb": mem,
            "nice_priority": nice, "context_switches": ctx, "l3_cache_miss_pct": miss,
            "turnaround_ms": turnaround, "starvation_risk": starv,
        })

    if slug == "DBMS-PROJECT":
        scanned = rng.integers(200, 950000, n)
        joins = rng.integers(0, 8, n)
        subq = rng.integers(0, 4, n)
        has_idx = (rng.random(n) > 0.35).astype(int)
        buf_hit = (98.5 - (1 - has_idx) * 28 - joins * 2.1 + rng.normal(0, 3, n)).clip(42, 99.9).round(2)
        lock_ms = (rng.gamma(1.3, 18, n) * (1 + joins * 0.25)).round(1)
        exec_ms = (4 + (scanned / 4200.0) * (2.6 - 1.7 * has_idx) + joins * 24 + lock_ms).round(1)
        breach = (exec_ms > 240).astype(int)
        return pd.DataFrame({
            "rows_scanned": scanned, "join_count": joins, "subqueries": subq,
            "has_covering_index": has_idx, "buffer_hit_pct": buf_hit, "lock_wait_ms": lock_ms,
            "exec_time_ms": exec_ms, "sla_breach": breach,
        })

    if slug == "CN-PROJECT":
        pps = rng.gamma(2.1, 420, n).round(0)
        pkt_b = rng.uniform(68, 1460, n).round(0)
        syn_ack = rng.beta(1.8, 3.0, n).round(3)
        entropy = rng.uniform(2.8, 7.98, n).round(3)
        dst_ent = rng.uniform(0.4, 6.2, n).round(2)
        ja3_drift = rng.uniform(0.0, 1.0, n).round(3)
        score = (0.3 * (pps / 2200) + 0.3 * syn_ack + 0.25 * (entropy / 8.0) + 0.15 * ja3_drift).clip(0, 1).round(3)
        threat = np.where((pps > 1550) & (syn_ack > 0.45), "DDoS_SYN",
                 np.where((entropy > 6.8) & (ja3_drift > 0.55), "C2_EXFIL", "BENIGN"))
        return pd.DataFrame({
            "pkt_rate_pps": pps, "avg_pkt_bytes": pkt_b, "syn_ack_ratio": syn_ack,
            "payload_entropy": entropy, "dst_port_entropy": dst_ent, "tls_ja3_drift": ja3_drift,
            "anomaly_score": score, "threat_type": threat,
        })

    if slug == "SE-PROJECT":
        files = rng.integers(1, 48, n)
        churn = (files * rng.uniform(14, 52, n)).round(0)
        cov = (92 - files * 0.75 + rng.normal(0, 6, n)).clip(22, 99).round(1)
        cyc = rng.integers(1, 34, n)
        fanout = rng.integers(1, 18, n)
        revs = rng.integers(1, 5, n)
        density = (churn / 350.0 + cyc * 0.08 - cov * 0.025 + rng.normal(0, 0.3, n)).clip(0.1, 8.5).round(2)
        rollback = ((cov < 58) & (churn > 620) | (cyc > 24) & (revs == 1)).astype(int)
        return pd.DataFrame({
            "files_changed": files, "loc_churn": churn, "test_coverage_pct": cov,
            "cyclomatic_delta": cyc, "dependency_fanout": fanout, "reviewer_count": revs,
            "defect_density": density, "rollback_risk": rollback,
        })

    if slug == "AI-PROJECT":
        victims = rng.integers(1, 42, n)
        trauma = rng.uniform(1.5, 9.9, n).round(2)
        eta = rng.uniform(3.0, 38.0, n).round(1)
        weather = rng.uniform(0.0, 1.0, n).round(2)
        spec = (rng.random(n) > 0.3).astype(int)
        icu = rng.uniform(38, 99, n).round(1)
        surv = (95 - trauma * 5.2 - eta * 0.9 - (icu - 50) * 0.35 + spec * 8).clip(8, 98).round(1)
        tier = np.where((trauma >= 7.2) | (victims > 22), "P1_IMMEDIATE",
               np.where((trauma >= 4.4) | (eta > 20), "P2_URGENT", "P3_DELAYED"))
        return pd.DataFrame({
            "victim_count": victims, "trauma_index": trauma, "traffic_eta_min": eta,
            "weather_severity": weather, "specialist_avail": spec, "icu_load_pct": icu,
            "survival_prob_pct": surv, "triage_tier": tier,
        })

    if slug == "COMPILER-PROJECT":
        tok = rng.integers(24, 1600, n)
        depth = rng.integers(2, 19, n)
        taint = rng.integers(0, 7, n)
        san = rng.integers(0, 5, n)
        ent = rng.uniform(2.4, 7.6, n).round(2)
        ovr = rng.integers(0, 4, n)
        risk = ((taint * 18 - san * 12 + ovr * 22 + depth * 2.1 + ent * 4)).clip(0, 100).round(1)
        verdict = np.where((ovr >= 2) | ((taint > san) & (risk > 55)), "BLOCK_INJECTION",
                  np.where(risk > 36, "QUARANTINE", "CLEAN_PASS"))
        return pd.DataFrame({
            "token_len": tok, "ast_depth": depth, "taint_sources": taint,
            "sanitizer_hops": san, "obfuscation_entropy": ent, "sys_override_markers": ovr,
            "risk_score": risk, "injection_verdict": verdict,
        })

    # BEEE-PROJECT
    irr = rng.uniform(80, 1080, n).round(0)
    load_kw = rng.uniform(12, 165, n).round(1)
    thd = rng.gamma(1.8, 3.1, n).round(2)
    pf = (0.98 - thd * 0.014 + rng.normal(0, 0.015, n)).clip(0.62, 0.999).round(3)
    freq = (50.0 + (irr / 1000 - load_kw / 180) * 0.45 + rng.normal(0, 0.14, n)).clip(48.2, 51.6).round(3)
    temp = (32 + load_kw * 0.34 + thd * 1.1).clip(28, 99).round(1)
    eff = (97.2 - thd * 0.65 - np.maximum(0, temp - 65) * 0.28).clip(72, 99.1).round(2)
    fault = np.where((thd > 8.2) | (freq < 49.1) | (freq > 50.9), "HARMONIC_TRIP",
            np.where((pf < 0.85) | (temp > 78), "DERATE_WARN", "GRID_SYNC"))
    return pd.DataFrame({
        "irradiance_wm2": irr, "load_kw": load_kw, "thd_pct": thd,
        "power_factor": pf, "grid_freq_hz": freq, "inverter_temp_c": temp,
        "grid_efficiency_pct": eff, "fault_mode": fault,
    })


def profile_dataframe(df: pd.DataFrame, name: str, source: str) -> dict[str, Any]:
    clean_df = df.copy()
    clean_df.columns = [str(c).strip() or f"col_{i}" for i, c in enumerate(clean_df.columns)]

    col_profiles: list[dict[str, Any]] = []
    numeric_cols: list[str] = []
    total_anomalies = 0

    for col in clean_df.columns:
        s = clean_df[col]
        missing = int(s.isna().sum())
        unique = int(s.nunique(dropna=True))
        is_num = bool(pd.api.types.is_numeric_dtype(s) and unique > 1)
        if is_num:
            numeric_cols.append(col)
            vals = s.dropna().astype(float)
            q25, med, q75 = np.percentile(vals, [25, 50, 75]) if len(vals) else (0.0, 0.0, 0.0)
            iqr = q75 - q25
            outliers = int(((vals < q25 - 1.5 * iqr) | (vals > q75 + 1.5 * iqr)).sum()) if iqr > 0 else 0
            total_anomalies += outliers
            counts, edges = np.histogram(vals, bins=8) if len(vals) else (np.zeros(8), np.zeros(9))
            hist = [
                {"bin": f"{edges[i]:.1f}-{edges[i+1]:.1f}", "count": int(counts[i])}
                for i in range(len(counts))
            ]
            col_profiles.append({
                "name": col,
                "kind": "numeric",
                "dtype": str(s.dtype),
                "missing": missing,
                "missing_pct": round(missing / max(1, len(clean_df)) * 100, 2),
                "unique": unique,
                "min": round(float(vals.min()), 3) if len(vals) else 0,
                "q25": round(float(q25), 3),
                "median": round(float(med), 3),
                "mean": round(float(vals.mean()), 3) if len(vals) else 0,
                "q75": round(float(q75), 3),
                "max": round(float(vals.max()), 3) if len(vals) else 0,
                "std": round(float(vals.std(ddof=0)), 3) if len(vals) else 0,
                "skew": round(float(vals.skew()), 3) if len(vals) > 2 else 0,
                "outliers": outliers,
                "histogram": hist,
            })
        else:
            vc = s.astype(str).value_counts().head(6)
            col_profiles.append({
                "name": col,
                "kind": "categorical",
                "dtype": str(s.dtype),
                "missing": missing,
                "missing_pct": round(missing / max(1, len(clean_df)) * 100, 2),
                "unique": unique,
                "top_values": [{"label": str(k), "count": int(v)} for k, v in vc.items()],
            })

    corr_cols = numeric_cols[:9]
    corr_matrix: list[list[float]] = []
    if len(corr_cols) >= 2:
        cmat = clean_df[corr_cols].corr(numeric_only=True).fillna(0.0).round(3)
        corr_matrix = cmat.values.tolist()

    preview_df = clean_df.head(40).copy()
    for c in preview_df.columns:
        preview_df[c] = preview_df[c].apply(
            lambda x: None if pd.isna(x) else (round(float(x), 4) if isinstance(x, (float, np.floating)) else (int(x) if isinstance(x, (int, np.integer)) else str(x)))
        )

    ds_id = f"DS-{uuid.uuid4().hex[:8].upper()}"
    DATASETS_DIR.mkdir(parents=True, exist_ok=True)
    clean_df.to_json(DATASETS_DIR / f"{ds_id}.json", orient="records")

    summary_rec = {
        "id": ds_id,
        "name": name,
        "source": source,
        "rows": int(len(clean_df)),
        "columns_count": int(len(clean_df.columns)),
        "missing_cells": int(clean_df.isna().sum().sum()),
        "duplicate_rows": int(clean_df.duplicated().sum()),
        "anomaly_cells": total_anomalies,
        "numeric_columns": numeric_cols,
        "all_columns": list(clean_df.columns),
        "recommended_target": (
            DOMAIN_CFG["default_target"] if DOMAIN_CFG["default_target"] in clean_df.columns else str(clean_df.columns[-1])
        ),
        "column_profiles": col_profiles,
        "correlation": {"labels": corr_cols, "matrix": corr_matrix},
        "preview": preview_df.to_dict(orient="records"),
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    _insert_into_collection("datasets", summary_rec, max_items=30)
    return summary_rec


def ingest_uploaded_file(filename: str, raw_bytes: bytes) -> dict[str, Any]:
    lower = filename.lower()
    if lower.endswith(".json"):
        payload = json.loads(raw_bytes.decode("utf-8"))
        if isinstance(payload, dict):
            for key in ("records", "data", "rows", "items"):
                if isinstance(payload.get(key), list):
                    payload = payload[key]
                    break
        df = pd.DataFrame(payload)
    else:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    if df.empty or len(df.columns) < 2:
        raise ValueError("Uploaded dataset must have at least 1 row and 2 columns.")
    return profile_dataframe(df, name=filename, source="upload")


def load_sample_dataset(sample_id: str | None = None) -> dict[str, Any]:
    chosen = next((s for s in DOMAIN_CFG["samples"] if s["id"] == sample_id), DOMAIN_CFG["samples"][0])
    df = _generate_sample_df(chosen["id"])
    return profile_dataframe(df, name=chosen["name"], source=f"benchmark:{chosen['id']}")


def get_dataset(ds_id: str) -> dict[str, Any] | None:
    store = _read_full_store()
    for item in store.get("datasets", []):
        if item.get("id") == ds_id:
            return item
    return None


def list_datasets() -> list[dict[str, Any]]:
    store = _read_full_store()
    return [
        {
            "id": d.get("id"),
            "name": d.get("name"),
            "source": d.get("source"),
            "rows": d.get("rows"),
            "columns_count": d.get("columns_count"),
            "missing_cells": d.get("missing_cells"),
            "anomaly_cells": d.get("anomaly_cells"),
            "recommended_target": d.get("recommended_target"),
            "all_columns": d.get("all_columns", []),
            "created_at": d.get("created_at"),
        }
        for d in store.get("datasets", [])
    ]


def delete_dataset(ds_id: str) -> bool:
    with _LOCK:
        store = _read_full_store()
        items = list(store.get("datasets", []))
        kept = [d for d in items if d.get("id") != ds_id]
        if len(kept) == len(items):
            return False
        store["datasets"] = kept
        _write_full_store(store)
    fp = DATASETS_DIR / f"{ds_id}.json"
    if fp.exists():
        fp.unlink(missing_ok=True)
    return True


def _load_df(ds_id: str) -> pd.DataFrame:
    fp = DATASETS_DIR / f"{ds_id}.json"
    if fp.exists():
        return pd.read_json(fp, orient="records")
    ds = get_dataset(ds_id)
    if ds and ds.get("preview"):
        return pd.DataFrame(ds["preview"])
    raise FileNotFoundError(f"Dataset {ds_id} not found")


def train_model_arena(
    dataset_id: str,
    target_column: str,
    test_size: float = 0.25,
    n_estimators: int = 80,
    max_depth: int = 6,
    scaler_mode: str = "standard",
) -> dict[str, Any]:
    df = _load_df(dataset_id)
    if target_column not in df.columns:
        raise ValueError(f"Target column '{target_column}' not in dataset.")

    df = df.dropna(subset=[target_column]).copy()
    y_raw = df[target_column]
    X_raw = df.drop(columns=[target_column])

    feature_names: list[str] = []
    encoded = pd.DataFrame(index=X_raw.index)
    for col in X_raw.columns:
        if pd.api.types.is_numeric_dtype(X_raw[col]):
            encoded[col] = X_raw[col].astype(float)
            feature_names.append(col)
        elif X_raw[col].nunique() <= 24:
            codes, _ = pd.factorize(X_raw[col].astype(str))
            encoded[col] = codes.astype(float)
            feature_names.append(col)

    if encoded.shape[1] == 0:
        raise ValueError("No usable numeric or low-cardinality categorical features found.")

    imp = SimpleImputer(strategy="median")
    X_mat = imp.fit_transform(encoded.to_numpy(dtype=float))
    if scaler_mode == "standard":
        X_mat = StandardScaler().fit_transform(X_mat)
    elif scaler_mode == "robust":
        X_mat = RobustScaler().fit_transform(X_mat)

    is_classification = bool(
        (not pd.api.types.is_numeric_dtype(y_raw)) or (int(y_raw.nunique()) <= 8)
    )

    if is_classification:
        labels_codes, uniques = pd.factorize(y_raw.astype(str))
        y = labels_codes
        class_labels = [str(u) for u in uniques]
        strat = y if np.min(np.bincount(y)) >= 2 else None
        X_tr, X_te, y_tr, y_te = train_test_split(X_mat, y, test_size=test_size, random_state=42, stratify=strat)
        candidates = [
            ("RandomForest", RandomForestClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42)),
            ("GradientBoosting", GradientBoostingClassifier(n_estimators=max(25, n_estimators // 2), max_depth=max(2, max_depth // 2), random_state=42)),
            ("ExtraTrees", ExtraTreesClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42)),
            ("LogisticRegression", LogisticRegression(max_iter=600, random_state=42)),
        ]
    else:
        y = y_raw.astype(float).to_numpy()
        class_labels = []
        X_tr, X_te, y_tr, y_te = train_test_split(X_mat, y, test_size=test_size, random_state=42)
        candidates = [
            ("RandomForest", RandomForestRegressor(n_estimators=n_estimators, max_depth=max_depth, random_state=42)),
            ("GradientBoosting", GradientBoostingRegressor(n_estimators=max(25, n_estimators // 2), max_depth=max(2, max_depth // 2), random_state=42)),
            ("ExtraTrees", ExtraTreesRegressor(n_estimators=n_estimators, max_depth=max_depth, random_state=42)),
            ("RidgeRegression", Ridge(alpha=1.0)),
        ]

    leaderboard: list[dict[str, Any]] = []
    best_model = None
    best_score = -1e18
    best_preds = None

    for name, mdl in candidates:
        t0 = time.perf_counter()
        mdl.fit(X_tr, y_tr)
        train_ms = round((time.perf_counter() - t0) * 1000, 2)
        preds = mdl.predict(X_te)

        if is_classification:
            acc = round(float(accuracy_score(y_te, preds)) * 100, 2)
            f1 = round(float(f1_score(y_te, preds, average="macro", zero_division=0)) * 100, 2)
            score_key = acc + f1
            leaderboard.append({"model": name, "accuracy_pct": acc, "f1_macro_pct": f1, "train_ms": train_ms})
        else:
            r2 = round(float(r2_score(y_te, preds)), 4)
            rmse = round(float(math.sqrt(mean_squared_error(y_te, preds))), 3)
            mae = round(float(mean_absolute_error(y_te, preds)), 3)
            score_key = r2
            leaderboard.append({"model": name, "r2": r2, "rmse": rmse, "mae": mae, "train_ms": train_ms})

        if score_key > best_score:
            best_score = score_key
            best_model = mdl
            best_preds = preds

    fi_rows: list[dict[str, Any]] = []
    if best_model is not None:
        if hasattr(best_model, "feature_importances_"):
            raw_imp = best_model.feature_importances_
        elif hasattr(best_model, "coef_"):
            c = np.asarray(best_model.coef_)
            raw_imp = np.mean(np.abs(c), axis=0) if c.ndim > 1 else np.abs(c)
        else:
            raw_imp = np.ones(len(feature_names))
        total = float(np.sum(raw_imp)) or 1.0
        pairs = sorted(zip(feature_names, raw_imp / total), key=lambda x: x[1], reverse=True)
        fi_rows = [{"feature": f, "importance_pct": round(float(v) * 100, 2)} for f, v in pairs[:10]]

    calibration = [
        {
            "idx": i + 1,
            "actual": class_labels[int(y_te[i])] if is_classification and int(y_te[i]) < len(class_labels) else round(float(y_te[i]), 3),
            "predicted": class_labels[int(best_preds[i])] if is_classification and int(best_preds[i]) < len(class_labels) else round(float(best_preds[i]), 3),
        }
        for i in range(min(30, len(y_te)))
    ]

    run_rec = {
        "id": f"MLRUN-{uuid.uuid4().hex[:7].upper()}",
        "dataset_id": dataset_id,
        "target_column": target_column,
        "task_type": "classification" if is_classification else "regression",
        "hyperparams": {"test_size": test_size, "n_estimators": n_estimators, "max_depth": max_depth, "scaler": scaler_mode},
        "train_rows": int(len(X_tr)),
        "test_rows": int(len(X_te)),
        "winner": leaderboard[0]["model"] if leaderboard else "RandomForest",
        "leaderboard": sorted(leaderboard, key=lambda r: r.get("accuracy_pct", r.get("r2", 0)), reverse=True),
        "feature_importances": fi_rows,
        "calibration": calibration,
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    if run_rec["leaderboard"]:
        run_rec["winner"] = run_rec["leaderboard"][0]["model"]

    _insert_into_collection("model_runs", run_rec, max_items=40)
    _insert_into_collection(
        "audit_events",
        {
            "id": f"AUD-{uuid.uuid4().hex[:6].upper()}",
            "action": "MODEL_ARENA_TRAINED",
            "detail": f"Trained 4 algorithms on {target_column}; winner={run_rec['winner']}",
            "timestamp": run_rec["created_at"],
        },
        max_items=80,
    )
    return run_rec


def batch_score_dataset(dataset_id: str, limit: int = 45) -> dict[str, Any]:
    df = _load_df(dataset_id).head(limit).copy()
    num_df = df.select_dtypes(include=[np.number]).fillna(0.0)
    if num_df.shape[1] == 0:
        scores = np.zeros(len(df))
    else:
        normed = (num_df - num_df.mean()) / (num_df.std(ddof=0).replace(0, 1))
        scores = np.sqrt((normed**2).mean(axis=1)).to_numpy()
    max_s = float(np.max(scores)) if len(scores) else 1.0
    norm_risk = (scores / max(max_s, 1e-6) * 100).round(1)

    rows = []
    for i, (_, row) in enumerate(df.iterrows()):
        d = {str(k): (None if pd.isna(v) else (round(float(v), 3) if isinstance(v, (float, np.floating)) else (int(v) if isinstance(v, (int, np.integer)) else str(v)))) for k, v in row.items()}
        d["_anomaly_z_pct"] = float(norm_risk[i])
        d["_batch_flag"] = "ANOMALY" if norm_risk[i] >= 72.0 else ("WATCH" if norm_risk[i] >= 48.0 else "NORMAL")
        rows.append(d)

    job = {
        "id": f"BATCH-{uuid.uuid4().hex[:6].upper()}",
        "dataset_id": dataset_id,
        "rows_scored": len(rows),
        "anomaly_count": sum(1 for r in rows if r["_batch_flag"] == "ANOMALY"),
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    _insert_into_collection("batch_jobs", job, max_items=40)
    return {"job": job, "scored_rows": rows}


def ensure_seeded_dataset() -> None:
    store = _read_full_store()
    if not store.get("datasets"):
        load_sample_dataset(DOMAIN_CFG["samples"][0]["id"])


def get_studio_snapshot() -> dict[str, Any]:
    store = _read_full_store()
    return {
        "engine": f"{DOMAIN_CFG['slug']}-JSON-DB",
        "file": str(json_db.DB_JSON_PATH),
        "domain": DOMAIN_CFG,
        "counts": {k: len(v) for k, v in store.items() if isinstance(v, list)},
        "collections": store,
    }


def delete_studio_record(collection: str, record_id: str) -> bool:
    if collection == "datasets":
        return delete_dataset(record_id)
    with _LOCK:
        store = _read_full_store()
        items = list(store.get(collection, []))
        kept = [x for x in items if str(x.get("id", "")) != record_id]
        if len(kept) == len(items):
            return False
        store[collection] = kept
        _write_full_store(store)
        return True
