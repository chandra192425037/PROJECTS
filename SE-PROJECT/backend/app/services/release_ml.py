"""ReleaseGuard AI: ML pull-request defect-risk predictor, COCOMO effort & sprint velocity analyzer."""

from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.linear_model import LogisticRegression


class DefectPredictor:
    def __init__(self) -> None:
        # Features: [lines_changed, files_touched, cyclomatic_complexity, test_coverage_pct, author_churn_ratio]
        safe = [
            [45, 2, 4, 88, 0.1],
            [120, 4, 7, 82, 0.2],
            [30, 1, 2, 94, 0.05],
            [210, 5, 9, 78, 0.25],
            [85, 3, 5, 90, 0.12],
        ]
        buggy = [
            [840, 22, 28, 35, 0.85],
            [520, 15, 21, 42, 0.72],
            [1150, 31, 34, 24, 0.90],
            [410, 12, 18, 48, 0.65],
            [690, 18, 25, 38, 0.78],
        ]
        X = np.array(safe + buggy, dtype=float)
        y = np.array([0] * len(safe) + [1] * len(buggy), dtype=int)
        self.clf = LogisticRegression(max_iter=500, random_state=42)
        self.clf.fit(X, y)

    def predict(
        self,
        pr_title: str,
        lines_changed: int,
        files_touched: int,
        cyclomatic_complexity: int,
        test_coverage_pct: float,
        author_churn_ratio: float,
    ) -> dict[str, Any]:
        x = np.array([[lines_changed, files_touched, cyclomatic_complexity, test_coverage_pct, author_churn_ratio]], dtype=float)
        risk_prob = float(self.clf.predict_proba(x)[0][1])
        score = round(risk_prob * 100.0, 1)
        gate = "BLOCK_MERGE" if score >= 68.0 else "REQUIRE_SENIOR_REVIEW" if score >= 38.0 else "AUTO_APPROVE_READY"
        return {
            "pr_title": pr_title,
            "defect_risk_pct": score,
            "release_gate": gate,
            "cocomo_effort_person_days": round(0.18 * ((lines_changed / 100.0) ** 1.05) * (1.0 + cyclomatic_complexity / 30.0), 2),
        }
