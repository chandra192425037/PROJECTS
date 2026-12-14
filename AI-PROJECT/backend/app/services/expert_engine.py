"""TriageMind Neuro-Symbolic AI: Forward-Chaining Clinical Expert System + Certainty Factors + A* Ambulance Dispatch."""

from __future__ import annotations

import heapq
from typing import Any


RULES = [
    {"id": "R1", "if": {"chest_pain", "shortness_of_breath"}, "then": "cardiac_emergency", "cf": 0.92, "reason": "Chest pain + dyspnea triggers acute coronary rule"},
    {"id": "R2", "if": {"high_fever", "spo2_low"}, "then": "respiratory_sepsis_risk", "cf": 0.88, "reason": "Hyperpyrexia + hypoxemia triggers respiratory alert"},
    {"id": "R3", "if": {"cardiac_emergency", "age_over_60"}, "then": "icu_code_red", "cf": 0.96, "reason": "Cardiac emergency in senior patient escalates to ICU Code Red"},
    {"id": "R4", "if": {"respiratory_sepsis_risk"}, "then": "oxygen_and_icu_triage", "cf": 0.85, "reason": "Immediate oxygen & sepsis blood-culture protocol"},
    {"id": "R5", "if": {"high_fever", "rash"}, "then": "vector_borne_screening", "cf": 0.78, "reason": "Dengue / vector-borne screening panel recommended"},
]


def forward_chain_triage(facts: list[str]) -> dict[str, Any]:
    working: dict[str, float] = {f: 1.0 for f in facts}
    trace: list[dict[str, Any]] = []
    changed = True
    while changed:
        changed = False
        for rule in RULES:
            if rule["if"].issubset(working.keys()):
                prem_cf = min(working[f] for f in rule["if"])
                new_cf = round(prem_cf * rule["cf"], 3)
                concl = rule["then"]
                if concl not in working or new_cf > working[concl]:
                    working[concl] = new_cf
                    changed = True
                    trace.append({"rule_id": rule["id"], "conclusion": concl, "certainty_factor": new_cf, "explanation": rule["reason"]})

    urgency = "CODE_RED" if "icu_code_red" in working or "cardiac_emergency" in working else "URGENT" if "oxygen_and_icu_triage" in working else "STANDARD"
    return {"initial_facts": facts, "derived_facts": working, "inference_trace": trace, "urgency": urgency}


def astar_ambulance_dispatch(start: str, goal: str, blocked_node: str | None = None) -> dict[str, Any]:
    coords = {
        "AMBULANCE_BASE": (0, 0),
        "JUNCTION_1": (2, 1),
        "JUNCTION_2": (1, 3),
        "FLYOVER_HUB": (4, 2),
        "TRAUMA_CENTER": (6, 4),
    }
    edges = [
        ("AMBULANCE_BASE", "JUNCTION_1", 2.4),
        ("AMBULANCE_BASE", "JUNCTION_2", 3.3),
        ("JUNCTION_1", "FLYOVER_HUB", 2.3),
        ("JUNCTION_2", "FLYOVER_HUB", 3.2),
        ("FLYOVER_HUB", "TRAUMA_CENTER", 2.9),
        ("JUNCTION_2", "TRAUMA_CENTER", 5.4),
    ]
    adj: dict[str, list[tuple[str, float]]] = {}
    for u, v, w in edges:
        if blocked_node and (u == blocked_node or v == blocked_node):
            continue
        adj.setdefault(u, []).append((v, w))
        adj.setdefault(v, []).append((u, w))

    def h(n: str) -> float:
        x1, y1 = coords[n]
        x2, y2 = coords[goal]
        return ((x1 - x2) ** 2 + (y1 - y2) ** 2) ** 0.5

    g_score = {start: 0.0}
    parent: dict[str, str | None] = {start: None}
    pq = [(h(start), 0.0, start)]
    explored = 0
    while pq:
        _, g, u = heapq.heappop(pq)
        explored += 1
        if u == goal:
            path = []
            cur: str | None = goal
            while cur is not None:
                path.append(cur)
                cur = parent[cur]
            path.reverse()
            return {"reachable": True, "path": path, "distance_km": round(g, 2), "nodes_explored": explored}
        for v, w in adj.get(u, []):
            ng = g + w
            if ng < g_score.get(v, float("inf")):
                g_score[v] = ng
                parent[v] = u
                heapq.heappush(pq, (ng + h(v), ng, v))
    return {"reachable": False, "path": [], "distance_km": None, "nodes_explored": explored}
