from __future__ import annotations

import time
import tracemalloc
from contextlib import contextmanager
from dataclasses import dataclass, field
from typing import Iterator

from sales_forecasting.logging_utils import get_logger

logger = get_logger(__name__)

try:
    import psutil
except ImportError:  # pragma: no cover
    psutil = None  # type: ignore[assignment]


@dataclass
class StageTiming:
    name: str
    seconds: float
    peak_memory_bytes: int | None = None
    memory_source: str = "unavailable"


@dataclass
class PerformanceReport:
    stages: list[StageTiming] = field(default_factory=list)

    def add(self, stage: StageTiming) -> None:
        self.stages.append(stage)

    def get(self, name: str) -> float | None:
        for stage in self.stages:
            if stage.name == name:
                return stage.seconds
        return None

    def total_seconds(self) -> float:
        return float(sum(s.seconds for s in self.stages))

    def as_rows(self) -> list[tuple[str, str]]:
        rows = [(s.name, f"{s.seconds:.4f} s") for s in self.stages]
        rows.append(("Total (sum of timed stages)", f"{self.total_seconds():.4f} s"))
        return rows


def _process_rss() -> int | None:
    if psutil is None:
        return None
    try:
        return int(psutil.Process().memory_info().rss)
    except Exception:
        return None


def _process_peak() -> int | None:
    if psutil is None:
        return None
    try:
        info = psutil.Process().memory_info()
        peak = getattr(info, "peak_wset", None)
        if peak is None:
            return None
        return int(peak)
    except Exception:
        return None


@contextmanager
def timed_stage(name: str, report: PerformanceReport | None = None) -> Iterator[dict]:
    """Measure wall time with perf_counter and attempt peak memory capture."""
    payload: dict = {"seconds": None, "peak_memory_bytes": None, "memory_source": "unavailable"}
    rss_before = _process_rss()
    peak_before = _process_peak()
    started_trace = False
    try:
        tracemalloc.start()
        started_trace = True
    except Exception:
        started_trace = False
    t0 = time.perf_counter()
    try:
        yield payload
    finally:
        elapsed = time.perf_counter() - t0
        payload["seconds"] = elapsed
        peak_bytes = None
        source = "unavailable"
        if started_trace:
            try:
                _, traced_peak = tracemalloc.get_traced_memory()
                peak_bytes = int(traced_peak)
                source = "tracemalloc Python allocations"
            except Exception:
                peak_bytes = None
            try:
                tracemalloc.stop()
            except Exception:
                pass
        rss_after = _process_rss()
        peak_after = _process_peak()
        if peak_after is not None and peak_before is not None and peak_after > peak_before:
            peak_bytes = int(peak_after - peak_before)
            source = "process peak working set delta (psutil)"
        elif rss_after is not None and rss_before is not None:
            # RSS delta is not a true peak; only keep if we have no other signal.
            if peak_bytes is None:
                source = "unavailable"
        payload["peak_memory_bytes"] = peak_bytes
        payload["memory_source"] = source
        logger.info("Stage %s finished in %.4fs memory=%s (%s)", name, elapsed, peak_bytes, source)
        if report is not None:
            report.add(
                StageTiming(
                    name=name,
                    seconds=elapsed,
                    peak_memory_bytes=peak_bytes if source != "unavailable" else None,
                    memory_source=source,
                )
            )


def format_bytes(n: int | None) -> str:
    if n is None:
        return "Peak memory measurement unavailable"
    if n < 1024:
        return f"{n} B"
    kb = n / 1024
    if kb < 1024:
        return f"{kb:.2f} KB"
    mb = kb / 1024
    if mb < 1024:
        return f"{mb:.2f} MB"
    return f"{mb / 1024:.2f} GB"
