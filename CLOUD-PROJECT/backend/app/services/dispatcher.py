"""Multi-region cloud health, carbon-aware routing, and automatic failover engine."""

from __future__ import annotations

from copy import deepcopy
from typing import Any

DEFAULT_REGIONS: list[dict[str, Any]] = [
    {
        "id": "ap-south-1",
        "name": "Mumbai Edge Mesh",
        "provider": "AWS / Cloud Run",
        "status": "HEALTHY",
        "base_latency_ms": 22.0,
        "active_pods": 14,
        "max_pods": 64,
        "carbon_gco2_kwh": 420.0,
        "cost_multiplier": 1.0,
    },
    {
        "id": "ap-southeast-1",
        "name": "Singapore Failover Core",
        "provider": "GCP / GKE",
        "status": "HEALTHY",
        "base_latency_ms": 48.0,
        "active_pods": 10,
        "max_pods": 64,
        "carbon_gco2_kwh": 340.0,
        "cost_multiplier": 1.08,
    },
    {
        "id": "eu-west-1",
        "name": "Dublin Green Hub",
        "provider": "Azure / AKS",
        "status": "HEALTHY",
        "base_latency_ms": 118.0,
        "active_pods": 6,
        "max_pods": 48,
        "carbon_gco2_kwh": 195.0,
        "cost_multiplier": 1.12,
    },
    {
        "id": "us-east-1",
        "name": "Virginia Global Backup",
        "provider": "AWS / EKS",
        "status": "HEALTHY",
        "base_latency_ms": 165.0,
        "active_pods": 6,
        "max_pods": 48,
        "carbon_gco2_kwh": 310.0,
        "cost_multiplier": 0.96,
    },
]


class RegionOrchestrator:
    def __init__(self) -> None:
        self.regions = deepcopy(DEFAULT_REGIONS)

    def list_regions(self) -> list[dict[str, Any]]:
        return deepcopy(self.regions)

    def set_region_status(self, region_id: str, status: str) -> dict[str, Any]:
        status_norm = status.upper()
        if status_norm not in {"HEALTHY", "DEGRADED", "OFFLINE"}:
            raise ValueError(f"Unsupported status: {status}")
        for region in self.regions:
            if region["id"] == region_id:
                region["status"] = status_norm
                return deepcopy(region)
        raise KeyError(f"Region not found: {region_id}")

    def select_best_region(self, prefer_low_carbon: bool = False) -> dict[str, Any]:
        """Selects the optimal available cloud region with automatic failover."""
        healthy = [r for r in self.regions if r["status"] == "HEALTHY" and r["active_pods"] < r["max_pods"]]
        candidates = healthy or [r for r in self.regions if r["status"] == "DEGRADED"]
        if not candidates:
            raise RuntimeError("All multi-cloud regions are OFFLINE")

        def score(r: dict[str, Any]) -> float:
            load_ratio = r["active_pods"] / max(1, r["max_pods"])
            degraded_penalty = 200.0 if r["status"] == "DEGRADED" else 0.0
            carbon_term = (r["carbon_gco2_kwh"] * 0.25) if prefer_low_carbon else (r["carbon_gco2_kwh"] * 0.03)
            return r["base_latency_ms"] + load_ratio * 60.0 + carbon_term + degraded_penalty

        best = min(candidates, key=score)
        best_ref = next(r for r in self.regions if r["id"] == best["id"])
        best_ref["active_pods"] = min(best_ref["max_pods"], best_ref["active_pods"] + 1)
        return {
            "selected_region": best["id"],
            "region_name": best["name"],
            "expected_latency_ms": best["base_latency_ms"],
            "failover_triggered": best["id"] != "ap-south-1",
            "status": best["status"],
        }
