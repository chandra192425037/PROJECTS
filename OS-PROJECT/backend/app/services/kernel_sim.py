"""SchedulAI Kernel: CPU scheduling (FCFS, SJF, RR, ML-Guided) & KV-Cache page replacement (FIFO, LRU, Optimal)."""

from __future__ import annotations

from collections import deque
from typing import Any

import numpy as np


DEFAULT_PROCESSES = [
    {"pid": "LLM-PREFILL-1", "arrival": 0, "prompt_tokens": 2048, "kv_pages": 16, "actual_burst": 9, "priority": 2},
    {"pid": "EDGE-VISION-2", "arrival": 1, "prompt_tokens": 256, "kv_pages": 4, "actual_burst": 3, "priority": 1},
    {"pid": "RAG-EMBED-3", "arrival": 2, "prompt_tokens": 512, "kv_pages": 6, "actual_burst": 4, "priority": 2},
    {"pid": "AGENT-REASON-4", "arrival": 3, "prompt_tokens": 4096, "kv_pages": 24, "actual_burst": 12, "priority": 3},
    {"pid": "VOICE-ASR-5", "arrival": 4, "prompt_tokens": 128, "kv_pages": 3, "actual_burst": 2, "priority": 1},
]


def _predict_burst(prompt_tokens: int, kv_pages: int) -> float:
    return max(1.0, round(1.2 + 0.0022 * prompt_tokens + 0.14 * kv_pages, 2))


def simulate_cpu_scheduler(processes: list[dict[str, Any]], algorithm: str = "ML_SJF", quantum: int = 3) -> dict[str, Any]:
    procs = [dict(p) for p in processes]
    for p in procs:
        p["predicted_burst"] = _predict_burst(p["prompt_tokens"], p["kv_pages"])
        p["remaining"] = int(p["actual_burst"])

    n = len(procs)
    time_now = 0
    completed = 0
    gantt: list[dict[str, Any]] = []
    metrics: dict[str, dict[str, int]] = {}

    if algorithm == "RR":
        procs_sorted = sorted(procs, key=lambda x: x["arrival"])
        idx = 0
        q: deque[dict[str, Any]] = deque()
        while completed < n:
            while idx < n and procs_sorted[idx]["arrival"] <= time_now:
                q.append(procs_sorted[idx])
                idx += 1
            if not q:
                time_now = procs_sorted[idx]["arrival"]
                continue
            cur = q.popleft()
            run = min(quantum, cur["remaining"])
            start = time_now
            time_now += run
            cur["remaining"] -= run
            gantt.append({"pid": cur["pid"], "start": start, "end": time_now})
            while idx < n and procs_sorted[idx]["arrival"] <= time_now:
                q.append(procs_sorted[idx])
                idx += 1
            if cur["remaining"] > 0:
                q.append(cur)
            else:
                completed += 1
                tat = time_now - cur["arrival"]
                metrics[cur["pid"]] = {"waiting": tat - cur["actual_burst"], "turnaround": tat}
    else:
        done_ids: set[str] = set()
        while completed < n:
            ready = [p for p in procs if p["pid"] not in done_ids and p["arrival"] <= time_now]
            if not ready:
                time_now = min(p["arrival"] for p in procs if p["pid"] not in done_ids)
                continue
            if algorithm == "FCFS":
                chosen = min(ready, key=lambda x: (x["arrival"], x["pid"]))
            elif algorithm == "SJF":
                chosen = min(ready, key=lambda x: (x["actual_burst"], x["arrival"]))
            else:  # ML_SJF uses predicted burst + SLA priority weight
                chosen = min(ready, key=lambda x: (x["predicted_burst"] * (0.85 + 0.15 * x["priority"]), x["arrival"]))
            start = time_now
            time_now += chosen["actual_burst"]
            gantt.append({"pid": chosen["pid"], "start": start, "end": time_now})
            done_ids.add(chosen["pid"])
            completed += 1
            tat = time_now - chosen["arrival"]
            metrics[chosen["pid"]] = {"waiting": tat - chosen["actual_burst"], "turnaround": tat}

    avg_wait = round(sum(m["waiting"] for m in metrics.values()) / max(1, n), 2)
    avg_tat = round(sum(m["turnaround"] for m in metrics.values()) / max(1, n), 2)
    return {
        "algorithm": algorithm,
        "avg_waiting_time": avg_wait,
        "avg_turnaround_time": avg_tat,
        "gantt": gantt,
        "per_process": metrics,
    }


def simulate_page_replacement(trace: list[int], frames: int = 4) -> dict[str, Any]:
    """Benchmarks FIFO, LRU, and Optimal page replacement on KV-cache memory traces."""
    results = []
    for policy in ("FIFO", "LRU", "OPTIMAL"):
        mem: list[int] = []
        faults = 0
        for idx, page in enumerate(trace):
            if page in mem:
                if policy == "LRU":
                    mem.remove(page)
                    mem.append(page)
                continue
            faults += 1
            if len(mem) < frames:
                mem.append(page)
            else:
                if policy == "FIFO":
                    mem.pop(0)
                elif policy == "LRU":
                    mem.pop(0)
                else:
                    future = trace[idx + 1 :]
                    victim = max(mem, key=lambda p: future.index(p) if p in future else 10**9)
                    mem.remove(victim)
                mem.append(page)
        results.append(
            {
                "policy": policy,
                "frames": frames,
                "page_faults": faults,
                "hit_rate_pct": round(((len(trace) - faults) / max(1, len(trace))) * 100.0, 1),
            }
        )
    return {"trace_length": len(trace), "frames": frames, "results": results}
