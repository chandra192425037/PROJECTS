"""Calibrated ML incident severity scoring and feature attribution engine."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

# Weights calibrated for emergency telemetry triage (2025 Disaster Response domain)
FEATURE_SPEC: list[tuple[str, str, float, float]] = [
    ("rainfall_mm_hr", "Extreme Rainfall Intensity (mm/hr)", 0.28, 120.0),
    ("wind_kmh", "Cyclonic Wind Gusts (km/h)", 0.16, 160.0),
    ("water_level_m", "Flood Water Depth (m)", 0.30, 3.5),
    ("power_grid_outage", "Regional Power Grid Outage", 0.95, 1.0),
    ("comms_degradation", "Cellular / Backhaul Degradation (%)", 0.55, 100.0),
    ("medical_sos_ratio", "Critical Medical SOS Ratio", 1.15, 1.0),
    ("vulnerable_population_norm", "Hospital / School / High-Density Proximity", 0.70, 1.0),
]

BASELINE_PRIOR = -1.65


@dataclass
class TriageResult:
    severity_score: float
    priority: str
    recommended_units: int
    attributions: list[dict[str, Any]]
    rationale: str


def _sigmoid(z: float) -> float:
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    exp_z = math.exp(z)
    return exp_z / (1.0 + exp_z)


def score_incident(telemetry: dict[str, Any]) -> TriageResult:
    """Computes calibrated probability -> 0-100 severity and additive attributions."""
    disaster_type = str(telemetry.get("disaster_type", "flood")).lower()
    type_bonus = {
        "cyclone": 0.35,
        "flash_flood": 0.42,
        "flood": 0.30,
        "earthquake": 0.50,
        "heatwave": 0.22,
        "grid_blackout": 0.25,
    }.get(disaster_type, 0.20)

    z = BASELINE_PRIOR + type_bonus
    contributions: list[tuple[str, str, float, float]] = []

    for key, label, weight, scale in FEATURE_SPEC:
        raw_val = float(telemetry.get(key, 0.0) or 0.0)
        norm_val = max(0.0, min(1.5, raw_val / scale))
        # Centered at typical baseline 0.25 so low telemetry gives negative shift
        delta = weight * (norm_val - 0.25)
        z += delta
        contributions.append((key, label, raw_val, delta))

    prob = _sigmoid(z)
    score = round(min(99.5, max(3.0, prob * 100.0)), 1)

    if score >= 78.0:
        priority = "CRITICAL"
        units = 6
    elif score >= 55.0:
        priority = "HIGH"
        units = 4
    elif score >= 32.0:
        priority = "MODERATE"
        units = 2
    else:
        priority = "LOW"
        units = 1

    # Convert logit deltas into proportional score-point attributions
    total_abs = sum(abs(c[3]) for c in contributions) or 1.0
    attributions = []
    for key, label, raw_val, delta in sorted(contributions, key=lambda x: abs(x[3]), reverse=True):
        impact_pts = round((delta / total_abs) * abs(score - 22.0), 2)
        attributions.append(
            {
                "feature": key,
                "label": label,
                "value": round(raw_val, 3),
                "impact_points": impact_pts,
                "direction": "risk_up" if delta >= 0 else "risk_down",
            }
        )

    top_drivers = [a["label"] for a in attributions if a["direction"] == "risk_up"][:2]
    rationale = (
        f"Calibrated triage score {score}/100 ({priority}) driven primarily by "
        + (", ".join(top_drivers) if top_drivers else "baseline hazard telemetry")
        + f". Recommended dispatch: {units} response unit(s)."
    )

    return TriageResult(
        severity_score=score,
        priority=priority,
        recommended_units=units,
        attributions=attributions,
        rationale=rationale,
    )
