"""Smart Power Grid Load Balancer: Dijkstra min-loss routing, Edmonds-Karp max-flow, 0/1 Knapsack peak shaving & Ridge demand prediction."""

from __future__ import annotations

import heapq
import time
from collections import deque
from typing import Any

import numpy as np


DEFAULT_NODES = [
    {"id": "SOLAR_NORTH", "kind": "generator", "supply_mw": 140, "demand_mw": 0},
    {"id": "WIND_COAST", "kind": "generator", "supply_mw": 110, "demand_mw": 0},
    {"id": "SUB_A", "kind": "substation", "supply_mw": 0, "demand_mw": 35},
    {"id": "SUB_B", "kind": "substation", "supply_mw": 0, "demand_mw": 50},
    {"id": "HOSPITAL_HUB", "kind": "critical_load", "supply_mw": 0, "demand_mw": 65},
    {"id": "EV_DEPOT", "kind": "flexible_load", "supply_mw": 0, "demand_mw": 75},
]

DEFAULT_EDGES = [
    {"u": "SOLAR_NORTH", "v": "SUB_A", "capacity_mw": 130, "loss_pct": 2.1},
    {"u": "SOLAR_NORTH", "v": "SUB_B", "capacity_mw": 90, "loss_pct": 3.5},
    {"u": "WIND_COAST", "v": "SUB_B", "capacity_mw": 120, "loss_pct": 1.8},
    {"u": "SUB_A", "v": "HOSPITAL_HUB", "capacity_mw": 100, "loss_pct": 1.5},
    {"u": "SUB_B", "v": "HOSPITAL_HUB", "capacity_mw": 80, "loss_pct": 2.8},
    {"u": "SUB_B", "v": "EV_DEPOT", "capacity_mw": 105, "loss_pct": 2.4},
    {"u": "SUB_A", "v": "EV_DEPOT", "capacity_mw": 60, "loss_pct": 4.2},
]


def dijkstra_min_loss_path(edges: list[dict[str, Any]], src: str, dst: str) -> dict[str, Any]:
    t0 = time.perf_counter()
    adj: dict[str, list[tuple[str, float]]] = {}
    for e in edges:
        adj.setdefault(e["u"], []).append((e["v"], float(e["loss_pct"])))
        adj.setdefault(e["v"], []).append((e["u"], float(e["loss_pct"])))

    dist: dict[str, float] = {src: 0.0}
    parent: dict[str, str | None] = {src: None}
    pq: list[tuple[float, str]] = [(0.0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")):
            continue
        if u == dst:
            break
        for v, w in adj.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                parent[v] = u
                heapq.heappush(pq, (nd, v))

    if dst not in dist:
        return {"reachable": False, "path": [], "total_loss_pct": None, "runtime_ms": round((time.perf_counter() - t0) * 1000, 3)}
    path = []
    cur: str | None = dst
    while cur is not None:
        path.append(cur)
        cur = parent.get(cur)
    path.reverse()
    return {
        "reachable": True,
        "path": path,
        "total_loss_pct": round(dist[dst], 2),
        "runtime_ms": round((time.perf_counter() - t0) * 1000, 3),
    }


def max_flow_grid(nodes: list[dict[str, Any]], edges: list[dict[str, Any]]) -> dict[str, Any]:
    """Computes maximum deliverable MW from all generators to all loads using Edmonds-Karp."""
    t0 = time.perf_counter()
    cap: dict[str, dict[str, float]] = {}

    def add_edge(u: str, v: str, c: float) -> None:
        cap.setdefault(u, {})[v] = cap.get(u, {}).get(v, 0.0) + c
        cap.setdefault(v, {}).setdefault(u, 0.0)

    S, T = "__SUPER_SRC__", "__SUPER_SINK__"
    total_supply = 0.0
    total_demand = 0.0
    for n in nodes:
        if n["supply_mw"] > 0:
            add_edge(S, n["id"], float(n["supply_mw"]))
            total_supply += float(n["supply_mw"])
        if n["demand_mw"] > 0:
            add_edge(n["id"], T, float(n["demand_mw"]))
            total_demand += float(n["demand_mw"])
    for e in edges:
        add_edge(e["u"], e["v"], float(e["capacity_mw"]))

    flow = 0.0
    while True:
        parent: dict[str, str | None] = {S: None}
        q: deque[str] = deque([S])
        while q and T not in parent:
            u = q.popleft()
            for v, c in cap.get(u, {}).items():
                if v not in parent and c > 1e-9:
                    parent[v] = u
                    q.append(v)
        if T not in parent:
            break
        bottleneck = float("inf")
        v = T
        while parent[v] is not None:
            u = parent[v]
            assert u is not None
            bottleneck = min(bottleneck, cap[u][v])
            v = u
        v = T
        while parent[v] is not None:
            u = parent[v]
            assert u is not None
            cap[u][v] -= bottleneck
            cap[v][u] += bottleneck
            v = u
        flow += bottleneck

    return {
        "total_supply_mw": total_supply,
        "total_demand_mw": total_demand,
        "max_deliverable_mw": round(flow, 2),
        "demand_met_pct": round(min(100.0, (flow / max(1.0, total_demand)) * 100.0), 1),
        "runtime_ms": round((time.perf_counter() - t0) * 1000, 3),
    }


def knapsack_peak_shave(tasks: list[dict[str, Any]], available_mw: int) -> dict[str, Any]:
    """0/1 Dynamic Programming optimal load-shedding / EV dispatch under MW cap."""
    t0 = time.perf_counter()
    n = len(tasks)
    W = max(0, int(available_mw))
    dp = [[0] * (W + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        mw = int(tasks[i - 1]["mw"])
        val = int(tasks[i - 1]["priority_value"])
        for w in range(W + 1):
            dp[i][w] = dp[i - 1][w]
            if mw <= w:
                dp[i][w] = max(dp[i][w], dp[i - 1][w - mw] + val)

    chosen = []
    w = W
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            chosen.append(tasks[i - 1])
            w -= int(tasks[i - 1]["mw"])
    chosen.reverse()
    return {
        "available_mw": W,
        "total_priority_value": dp[n][W],
        "allocated_mw": sum(int(c["mw"]) for c in chosen),
        "selected_loads": chosen,
        "runtime_ms": round((time.perf_counter() - t0) * 1000, 3),
        "complexity": f"O(N * W) = O({n} * {W})",
    }


def benchmark_grid_scaling() -> list[dict[str, Any]]:
    """Empirically benchmarks Dijkstra + Max-Flow runtime across increasing substation counts."""
    rng = np.random.default_rng(11)
    rows = []
    for n_nodes in (10, 25, 50, 100):
        nodes = [{"id": f"N{i}", "supply_mw": 80 if i < 2 else 0, "demand_mw": 25 if i > n_nodes - 4 else 0} for i in range(n_nodes)]
        edges = []
        for i in range(n_nodes - 1):
            edges.append({"u": f"N{i}", "v": f"N{i+1}", "capacity_mw": int(rng.integers(50, 150)), "loss_pct": float(rng.uniform(0.5, 4.0))})
            if i + 3 < n_nodes:
                edges.append({"u": f"N{i}", "v": f"N{i+3}", "capacity_mw": int(rng.integers(40, 110)), "loss_pct": float(rng.uniform(1.0, 5.0))})
        d_res = dijkstra_min_loss_path(edges, "N0", f"N{n_nodes-1}")
        mf_res = max_flow_grid(nodes, edges)
        rows.append(
            {
                "nodes": n_nodes,
                "edges": len(edges),
                "dijkstra_ms": d_res["runtime_ms"],
                "edmonds_karp_ms": mf_res["runtime_ms"],
                "max_flow_mw": mf_res["max_deliverable_mw"],
            }
        )
    return rows
