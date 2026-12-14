"""MicrogridSense BEEE: Circuit Star-Delta/Thevenin solver, resistor decoder & ML acoustic/power fault classifier."""

from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.ensemble import RandomForestClassifier

COLOR_DIGITS = {
    "black": 0, "brown": 1, "red": 2, "orange": 3, "yellow": 4,
    "green": 5, "blue": 6, "violet": 7, "grey": 8, "white": 9,
}
MULTIPLIER = {
    "black": 1, "brown": 10, "red": 100, "orange": 1_000, "yellow": 10_000,
    "green": 100_000, "blue": 1_000_000, "gold": 0.1, "silver": 0.01,
}
TOLERANCE = {"brown": 1.0, "red": 2.0, "green": 0.5, "gold": 5.0, "silver": 10.0}


class PowerFaultClassifier:
    def __init__(self) -> None:
        # Features: [voltage_rms, current_amp, thd_pct, esp32_noise_db, temp_c]
        healthy = [[230, 4.2, 2.1, 48, 34], [229, 3.8, 1.9, 45, 32], [231, 5.1, 2.4, 52, 36], [228, 4.6, 2.2, 49, 35]]
        faulty = [[182, 14.5, 16.4, 86, 68], [254, 18.2, 21.0, 91, 74], [165, 11.8, 14.2, 82, 62], [248, 16.0, 18.5, 88, 70]]
        X = np.array(healthy + faulty, dtype=float)
        y = np.array([0] * len(healthy) + [1] * len(faulty), dtype=int)
        self.clf = RandomForestClassifier(n_estimators=40, random_state=42)
        self.clf.fit(X, y)

    def predict_fault(self, voltage_rms: float, current_amp: float, thd_pct: float, esp32_noise_db: float, temp_c: float) -> dict[str, Any]:
        prob = float(self.clf.predict_proba(np.array([[voltage_rms, current_amp, thd_pct, esp32_noise_db, temp_c]]))[0][1])
        pf = round(max(0.55, min(0.99, 1.0 / (1.0 + (thd_pct / 100.0) ** 2) ** 0.5)), 3)
        apparent_va = round(voltage_rms * current_amp, 2)
        real_w = round(apparent_va * pf, 2)
        return {
            "fault_probability_pct": round(prob * 100.0, 1),
            "status": "FAULT_ALERT" if prob >= 0.6 else "NOMINAL",
            "power_factor": pf,
            "apparent_power_va": apparent_va,
            "real_power_w": real_w,
        }


def decode_resistor(b1: str, b2: str, mult: str, tol: str) -> dict[str, Any]:
    ohms = (COLOR_DIGITS[b1.lower()] * 10 + COLOR_DIGITS[b2.lower()]) * MULTIPLIER[mult.lower()]
    return {"resistance_ohms": ohms, "tolerance_pct": TOLERANCE[tol.lower()]}


def star_to_delta(ra: float, rb: float, rc: float) -> dict[str, float]:
    num = ra * rb + rb * rc + rc * ra
    return {
        "r12_ohms": round(num / max(1e-6, rc), 3),
        "r23_ohms": round(num / max(1e-6, ra), 3),
        "r31_ohms": round(num / max(1e-6, rb), 3),
    }
