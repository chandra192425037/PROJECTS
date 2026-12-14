"""NetSentinel AI: Encrypted-flow ML anomaly classifier, CIDR subnet calculator & OSPF shortest-path router."""

from __future__ import annotations

import heapq
import ipaddress
from typing import Any

import numpy as np
from sklearn.ensemble import RandomForestClassifier


class FlowAnomalyDetector:
    def __init__(self) -> None:
        # Features: [pkt_rate_pps, avg_pkt_bytes, tls_entropy, dst_port_entropy, syn_ratio]
        benign = [
            [45, 920, 6.1, 0.4, 0.08],
            [62, 1180, 6.4, 0.3, 0.05],
            [30, 680, 5.9, 0.5, 0.10],
            [80, 1340, 6.5, 0.2, 0.04],
            [25, 512, 5.8, 0.4, 0.09],
        ]
        malicious = [
            [850, 96, 7.8, 3.6, 0.88],    # SYN flood / port scan
            [420, 1420, 7.95, 2.9, 0.35], # Encrypted C2 exfiltration
            [1100, 64, 7.6, 3.9, 0.92],   # DDoS volumetric burst
            [310, 210, 7.85, 3.2, 0.74],  # QUIC beacon / scan
            [620, 1280, 7.9, 2.4, 0.45],  # Tor/tunnel surge
        ]
        X = np.array(benign + malicious, dtype=float)
        y = np.array([0] * len(benign) + [1] * len(malicious), dtype=int)
        self.model = RandomForestClassifier(n_estimators=50, random_state=42)
        self.model.fit(X, y)

    def classify(self, pkt_rate_pps: float, avg_pkt_bytes: float, tls_entropy: float, dst_port_entropy: float, syn_ratio: float) -> dict[str, Any]:
        x = np.array([[pkt_rate_pps, avg_pkt_bytes, tls_entropy, dst_port_entropy, syn_ratio]], dtype=float)
        prob_mal = float(self.model.predict_proba(x)[0][1])
        verdict = "MALICIOUS_FLOW" if prob_mal >= 0.65 else "SUSPICIOUS" if prob_mal >= 0.38 else "BENIGN_TRAFFIC"
        return {
            "anomaly_probability": round(prob_mal * 100.0, 1),
            "verdict": verdict,
            "recommended_action": "DROP_AND_QUARANTINE" if verdict == "MALICIOUS_FLOW" else "INSPECT" if verdict == "SUSPICIOUS" else "ALLOW",
        }


def analyze_cidr(cidr: str) -> dict[str, Any]:
    net = ipaddress.ip_network(cidr, strict=False)
    hosts = list(net.hosts())
    return {
        "network": str(net.network_address),
        "netmask": str(net.netmask),
        "broadcast": str(net.broadcast_address),
        "total_addresses": net.num_addresses,
        "usable_hosts": len(hosts),
        "first_host": str(hosts[0]) if hosts else None,
        "last_host": str(hosts[-1]) if hosts else None,
    }


def ospf_route(src: str, dst: str, link_congestion: float = 1.0) -> dict[str, Any]:
    edges = [
        ("EDGE_GW", "CORE_R1", 4.0 * link_congestion),
        ("EDGE_GW", "CORE_R2", 7.0),
        ("CORE_R1", "AI_CLUSTER", 3.0),
        ("CORE_R1", "DMZ_FW", 5.0 * link_congestion),
        ("CORE_R2", "DMZ_FW", 2.0),
        ("DMZ_FW", "AI_CLUSTER", 4.0),
    ]
    adj: dict[str, list[tuple[str, float]]] = {}
    for u, v, w in edges:
        adj.setdefault(u, []).append((v, w))
        adj.setdefault(v, []).append((u, w))
    dist = {src: 0.0}
    parent: dict[str, str | None] = {src: None}
    pq = [(0.0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == dst:
            break
        if d > dist.get(u, float("inf")):
            continue
        for v, w in adj.get(u, []):
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                parent[v] = u
                heapq.heappush(pq, (d + w, v))
    path = []
    cur: str | None = dst
    while cur is not None:
        path.append(cur)
        cur = parent.get(cur)
    path.reverse()
    return {"path": path, "ospf_cost": round(dist.get(dst, -1.0), 2)}
