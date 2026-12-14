from __future__ import annotations

import sys
import tempfile
from pathlib import Path

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from sales_forecasting.benchmark import recursive_forecast
from sales_forecasting.config import DEFAULT_CSV_PATH, DEFAULT_CSV_NAME, PipelineConfig
from sales_forecasting.exceptions import ForecastError
from sales_forecasting.ingest import file_sha256, load_tabular
from sales_forecasting.mapping import NONE_OPTION, ColumnMapping, detect_columns, mapping_from_ui
from sales_forecasting.performance import format_bytes
from sales_forecasting.pipeline import execute_pipeline
from sales_forecasting.preprocess import profile_dataframe
from sales_forecasting.validate import assess_compatibility

st.set_page_config(
    page_title="Sales Forecasting Benchmark Lab",
    layout="wide",
    initial_sidebar_state="expanded",
)

MODEL_ORDER = ["Linear Regression", "Random Forest"]

AXIS_3D = dict(backgroundcolor="#10182c", gridcolor="#2a3658", showbackground=True)
CAMERA_3D = dict(eye=dict(x=1.55, y=1.55, z=1.05))


def make_scene(
    x_title: str,
    y_title: str,
    z_title: str,
    *,
    xaxis_extra: dict | None = None,
    yaxis_extra: dict | None = None,
) -> dict:
    xaxis = {**AXIS_3D, "title": x_title, **(xaxis_extra or {})}
    yaxis = {**AXIS_3D, "title": y_title, **(yaxis_extra or {})}
    zaxis = {**AXIS_3D, "title": z_title, "backgroundcolor": "#0d1426"}
    return {
        "camera": CAMERA_3D,
        "bgcolor": "#0b1020",
        "xaxis": xaxis,
        "yaxis": yaxis,
        "zaxis": zaxis,
    }

THEME_LAYOUT = dict(
    paper_bgcolor="rgba(11,16,32,0)",
    plot_bgcolor="rgba(11,16,32,0)",
    font=dict(color="#e8eefc"),
    margin=dict(l=10, r=10, t=48, b=10),
)

APP_CSS = """
<style>
[data-testid="stAppViewContainer"] {
  background:
    radial-gradient(1200px 500px at 12% -10%, rgba(90,140,255,0.28), transparent 55%),
    radial-gradient(900px 420px at 100% 0%, rgba(80,220,200,0.12), transparent 50%),
    linear-gradient(165deg, #0b1020 0%, #121a33 48%, #0a0e1a 100%);
}
[data-testid="stHeader"] { background: transparent; }
[data-testid="stSidebar"] {
  background: linear-gradient(180deg, #141c36 0%, #0c1224 100%);
  box-shadow: 18px 0 40px rgba(0,0,0,0.35);
}
.stTabs [data-baseweb="tab-list"] {
  gap: 10px;
  padding: 8px 4px 16px 4px;
  flex-wrap: wrap;
}
.stTabs [data-baseweb="tab"] {
  height: auto;
  padding: 12px 18px;
  border-radius: 14px;
  background: linear-gradient(180deg, #2b3b68 0%, #151d36 100%);
  color: #d5defc !important;
  box-shadow: 0 10px 22px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.12) inset;
  border: 1px solid rgba(140,170,255,0.25) !important;
  pointer-events: auto !important;
  position: relative;
  z-index: 2;
}
.stTabs [aria-selected="true"] {
  background: linear-gradient(180deg, #4d74ff 0%, #2a48b8 100%) !important;
  box-shadow: 0 12px 26px rgba(60,100,255,0.45);
}
div[data-testid="stMetric"] {
  background: linear-gradient(145deg, #24325a, #12182c);
  border: 1px solid rgba(150,180,255,0.22);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow:
    0 16px 30px rgba(0,0,0,0.4),
    0 1px 0 rgba(255,255,255,0.1) inset;
}
.sf-hero {
  background: linear-gradient(135deg, #1c2a52 0%, #142038 55%, #0e1528 100%);
  border: 1px solid rgba(140,175,255,0.28);
  border-radius: 22px;
  padding: 22px 26px;
  margin-bottom: 18px;
  box-shadow:
    0 28px 50px rgba(0,0,0,0.5),
    0 2px 0 rgba(255,255,255,0.08) inset;
}
.sf-hero h1 { margin: 0 0 8px 0; font-size: 1.7rem; }
.sf-hero p { margin: 0; color: #b7c4e6; }
.sf-section {
  background: linear-gradient(180deg, rgba(36,50,90,0.92), rgba(16,22,42,0.96));
  border: 1px solid rgba(140,170,255,0.2);
  border-radius: 18px;
  padding: 8px 18px 2px 18px;
  margin: 18px 0 10px 0;
  box-shadow: 0 18px 36px rgba(0,0,0,0.38), 0 1px 0 rgba(255,255,255,0.08) inset;
}
.sf-section h3 { margin: 10px 0 6px 0; }
.sf-section p { color: #9aabd4; margin: 0 0 10px 0; font-size: 0.92rem; }
.sf-card {
  background: linear-gradient(160deg, #2a3a66 0%, #151d34 70%);
  border: 1px solid rgba(150,180,255,0.28);
  border-radius: 16px;
  padding: 16px 18px;
  margin-bottom: 14px;
  box-shadow:
    0 20px 34px rgba(0,0,0,0.48),
    8px 8px 0 rgba(40,70,160,0.25);
}
.sf-card strong { font-size: 1.05rem; }
[data-testid="stDataFrame"] {
  box-shadow: 0 16px 32px rgba(0,0,0,0.35);
  border-radius: 12px;
  overflow: hidden;
}
</style>
"""


def inject_3d_theme() -> None:
    st.markdown(APP_CSS, unsafe_allow_html=True)


def section(title: str, subtitle: str = "") -> None:
    st.markdown(
        f'<div class="sf-section"><h3>{title}</h3><p>{subtitle}</p></div>',
        unsafe_allow_html=True,
    )


def _cube(x0: float, x1: float, y0: float, y1: float, z0: float, z1: float, color: str, name: str, value: float) -> go.Mesh3d:
    x = [x0, x1, x1, x0, x0, x1, x1, x0]
    y = [y0, y0, y1, y1, y0, y0, y1, y1]
    z = [z0, z0, z0, z0, z1, z1, z1, z1]
    return go.Mesh3d(
        x=x,
        y=y,
        z=z,
        i=[0, 0, 4, 4, 0, 0, 1, 1, 2, 2, 3, 3],
        j=[1, 2, 5, 6, 1, 5, 2, 6, 3, 7, 0, 4],
        k=[2, 3, 6, 7, 5, 4, 6, 5, 7, 6, 4, 7],
        color=color,
        opacity=0.92,
        name=name,
        hovertext=f"{name}: {value:.4f}",
        hoverinfo="text",
        lighting=dict(ambient=0.55, diffuse=0.85, specular=0.4, roughness=0.4),
        lightposition=dict(x=80, y=120, z=160),
        showscale=False,
    )


def bars_3d(labels: list[str], values: list[float], title: str, z_title: str) -> go.Figure:
    colors = ["#6ea8ff", "#3dd6c6", "#f0b429", "#ff7a59", "#b794f4"]
    fig = go.Figure()
    for i, (label, value) in enumerate(zip(labels, values)):
        val = 0.0 if value is None else float(value)
        fig.add_trace(_cube(i - 0.32, i + 0.32, -0.32, 0.32, 0.0, max(val, 0.0), colors[i % len(colors)], label, val))
    fig.update_layout(
        title=title,
        showlegend=False,
        scene=make_scene(
            "Algorithm",
            "",
            z_title,
            xaxis_extra={"tickvals": list(range(len(labels))), "ticktext": labels},
            yaxis_extra={"showticklabels": False},
        ),
        height=420,
        **THEME_LAYOUT,
    )
    return fig


def series_3d(dates, values, title: str, z_title: str, y_label: str = "series") -> go.Figure:
    fig = go.Figure(
        data=[
            go.Scatter3d(
                x=list(dates),
                y=[y_label] * len(list(dates)),
                z=list(values),
                mode="lines+markers",
                line=dict(color="#6ea8ff", width=6),
                marker=dict(size=3.5, color=list(values), colorscale="Blues", showscale=False),
                name=z_title,
            )
        ]
    )
    fig.update_layout(
        title=title,
        scene=make_scene("Date", "", z_title),
        height=440,
        **THEME_LAYOUT,
    )
    return fig


def multi_series_3d(frame: pd.DataFrame, x: str, columns: list[str], title: str, z_title: str) -> go.Figure:
    fig = go.Figure()
    palette = ["#f0b429", "#6ea8ff", "#3dd6c6", "#ff7a59"]
    for i, col in enumerate(columns):
        fig.add_trace(
            go.Scatter3d(
                x=frame[x],
                y=[col] * len(frame),
                z=frame[col],
                mode="lines+markers",
                name=col,
                line=dict(color=palette[i % len(palette)], width=5),
                marker=dict(size=3, color=palette[i % len(palette)]),
            )
        )
    fig.update_layout(
        title=title,
        scene=make_scene("Date", "Series", z_title),
        height=480,
        **THEME_LAYOUT,
    )
    return fig


def _init_state() -> None:
    ss = st.session_state
    if "history" not in ss:
        ss.history = []
    if "outcome" not in ss:
        ss.outcome = None
    if "model_status" not in ss:
        ss.model_status = {n: "Waiting" for n in MODEL_ORDER}
    if "pipeline_stage" not in ss:
        ss.pipeline_stage = "Waiting"
    if "source" not in ss:
        ss.source = "default"
    if "upload_path" not in ss:
        ss.upload_path = None
    if "last_error" not in ss:
        ss.last_error = None
    if "session_dir" not in ss:
        ss.session_dir = Path(tempfile.mkdtemp(prefix="sales_forecast_session_"))


def active_dataset_path() -> Path:
    if st.session_state.source == "upload" and st.session_state.upload_path:
        return Path(st.session_state.upload_path)
    return DEFAULT_CSV_PATH


def metric_or_na(value: float | None, digits: int = 4, suffix: str = "") -> str:
    if value is None:
        return "Not available (model has not completed)"
    return f"{value:.{digits}f}{suffix}"


def render_compatibility(check) -> None:
    st.subheader("Dataset compatibility")
    for ok, text in check.items:
        st.markdown(f"{'✓' if ok else '✗'} {text}")
    for warning in check.warnings:
        st.warning(warning)
    for err in check.errors:
        st.error(err)
    if check.ok:
        st.success("Mandatory requirements met. Training is allowed.")
    else:
        st.error("Training is blocked until the issues above are corrected.")
        st.markdown(
            "Typical fixes: map a parseable date column, map a numeric sales/target column, "
            "remove duplicate timestamps, and ensure at least 30 valid rows."
        )


_init_state()
inject_3d_theme()

st.markdown(
    f"""
<div class="sf-hero">
  <h1>Sales Forecasting using Machine Learning</h1>
  <p>Vinay 192425148 · Chandra 192425037 · Default file <code>{DEFAULT_CSV_NAME}</code> is immutable. Uploads stay in a session folder.</p>
</div>
""",
    unsafe_allow_html=True,
)

with st.sidebar:
    st.header("Run configuration")
    test_fraction = st.slider("Test fraction (used if last-year split is not valid)", 0.15, 0.35, 0.20, 0.01)
    prefer_year = st.checkbox("Prefer last calendar year as test set", value=True)
    rf_trees = st.number_input("Random Forest trees (T)", min_value=10, max_value=500, value=100, step=10)
    horizon = st.number_input("Forecast horizon (steps)", min_value=1, max_value=26, value=8)
    st.markdown("---")
    st.caption("Empirical timings use `time.perf_counter()`. Big-O figures are theoretical only.")

config = PipelineConfig(
    test_fraction=float(test_fraction),
    prefer_last_calendar_year=bool(prefer_year),
    rf_n_estimators=int(rf_trees),
)

path = active_dataset_path()
if not path.exists():
    st.error(f"Dataset not found: {path}")
    st.stop()

raw = load_tabular(path)
detected = detect_columns(raw)
columns = list(raw.columns)
none_opts = [NONE_OPTION] + columns

tab_workspace, tab_explore, tab_train, tab_results, tab_future = st.tabs(
    [
        "1. Overview & Dataset",
        "2. Quality & Exploration",
        "3. Features & Training",
        "4. Performance & Complexity",
        "5. Forecast & History",
    ]
)

with tab_workspace:
    section("Overview", "Pipeline scope, active file, and experiment status.")
    st.markdown(
        """
This application runs a **shared** forecasting pipeline on either the default Amazon sales CSV
or a session-uploaded file.

**Empirical values** (RMSE, forecast accuracy, timings, memory) are produced only after you
train models. Empty metric fields mean *not yet measured*, not zero.

**Theoretical Big-O** is documented from the sklearn estimators actually used. It is **not**
inferred from a single runtime.
"""
    )
    o1, o2, o3 = st.columns(3)
    o1.metric("Active file", path.name)
    o2.metric("Source", "Default demo" if st.session_state.source == "default" else "Session upload")
    o3.metric("Rows", len(raw))
    if st.session_state.outcome:
        st.success(f"Last experiment: {st.session_state.outcome.run_id}")
    else:
        st.info("No benchmark has been executed in this session yet.")

    section("Dataset upload & profiling", "Load a session copy. The original CSV is never overwritten.")
    st.info(
        f"Default/demo file: `{DEFAULT_CSV_PATH.name}` (read-only). "
        "An uploaded file is stored only in a temporary session folder."
    )
    uploaded = st.file_uploader("Upload CSV or Excel", type=["csv", "xlsx", "xls"])
    col_a, col_b = st.columns(2)
    with col_a:
        if st.button("Use default demo dataset", type="secondary"):
            st.session_state.source = "default"
            st.session_state.upload_path = None
            st.session_state.outcome = None
            st.rerun()
    with col_b:
        if uploaded is not None and st.button("Load uploaded dataset", type="primary"):
            dest = st.session_state.session_dir / uploaded.name
            dest.write_bytes(uploaded.getvalue())
            st.session_state.source = "upload"
            st.session_state.upload_path = str(dest)
            st.session_state.outcome = None
            st.success(f"Loaded session copy `{dest.name}` without modifying `{DEFAULT_CSV_NAME}`.")
            st.rerun()

    size_bytes = path.stat().st_size
    profile = profile_dataframe(raw, file_name=path.name, file_bytes=size_bytes)
    st.subheader("Active dataset profile")
    m1, m2, m3, m4 = st.columns(4)
    m1.metric("File", profile.file_name)
    m2.metric("Rows", profile.n_rows)
    m3.metric("Columns", profile.n_cols)
    m4.metric("Size", format_bytes(profile.file_bytes))
    st.write("Column names")
    st.code(", ".join(profile.columns))
    st.write("Data types (as loaded)")
    st.dataframe(pd.DataFrame({"column": list(profile.dtypes), "dtype": list(profile.dtypes.values())}), hide_index=True, width="stretch")
    st.write("Missing-value summary")
    st.dataframe(pd.DataFrame({"column": list(profile.missing), "missing": list(profile.missing.values())}), hide_index=True, width="stretch")
    st.metric("Duplicate full rows", profile.duplicate_rows)
    if profile.date_range:
        st.write(f"Detected date range (first parseable date-like column): {profile.date_range[0]} → {profile.date_range[1]}")
    st.write("Numerical summary (columns that parse as numbers on ≥50% of rows)")
    if profile.numeric_summary:
        st.dataframe(pd.DataFrame(profile.numeric_summary).T, width="stretch")
    st.write("Preview (first 20 rows)")
    st.dataframe(profile.preview, width="stretch")

    st.subheader("Schema mapping")
    st.caption("Auto-detected columns are suggestions. Confirm or correct them before training.")
    c1, c2 = st.columns(2)
    with c1:
        date_col = st.selectbox(
            "Date column",
            columns,
            index=columns.index(detected.date) if detected.date in columns else 0,
        )
        target_col = st.selectbox(
            "Target / sales column",
            columns,
            index=columns.index(detected.target) if detected.target in columns else 0,
        )
    with c2:
        holiday_col = st.selectbox(
            "Holiday column",
            none_opts,
            index=(none_opts.index(detected.holiday) if detected.holiday in none_opts else 0),
        )
        promo_col = st.selectbox(
            "Promotion column",
            none_opts,
            index=(none_opts.index(detected.promotion) if detected.promotion in none_opts else 0),
        )
        discount_col = st.selectbox(
            "Discount column",
            none_opts,
            index=(none_opts.index(detected.discount) if detected.discount in none_opts else 0),
        )

    mapping = mapping_from_ui(date_col, target_col, holiday_col, promo_col, discount_col)
    st.session_state.mapping = mapping
    check = assess_compatibility(raw, mapping)
    st.session_state.compatibility = check
    render_compatibility(check)

with tab_explore:
    section("Data quality", "Validation of the mapped date/target fields before training.")
    check = st.session_state.get("compatibility")
    mapping = st.session_state.get("mapping")
    if mapping is None:
        st.warning("Set column mapping in Overview & Dataset first.")
    else:
        if check is None:
            check = assess_compatibility(raw, mapping)
        render_compatibility(check)
        st.write("Duplicate full rows:", int(raw.duplicated().sum()))
        try:
            st.write("SHA-256 (active file):", file_sha256(path)[:16] + "…")
        except OSError:
            st.write("SHA-256 unavailable for this path.")

    section("Exploratory analysis", "3D views of the parsed target series.")
    mapping = st.session_state.get("mapping")
    if mapping is None:
        st.warning("Map columns in Overview & Dataset first.")
    else:
        from sales_forecasting.preprocess import apply_mapping

        parsed = apply_mapping(raw, mapping).dropna(subset=["date", "target"]).sort_values("date")
        if parsed.empty:
            st.error("Could not parse date/target for plotting.")
        else:
            st.plotly_chart(
                series_3d(parsed["date"], parsed["target"], "Target series (3D)", "Target", "sales"),
                width="stretch",
            )
            fig2 = px.box(parsed, x="holiday_flag", y="target", title="Target by holiday flag (0/1)")
            fig2.update_layout(xaxis_title="Holiday flag", yaxis_title="Target", **THEME_LAYOUT)
            st.plotly_chart(fig2, width="stretch")
            fig3 = px.box(parsed, x="promotion", y="target", title="Target by promotion flag")
            fig3.update_layout(xaxis_title="Promotion", yaxis_title="Target", **THEME_LAYOUT)
            st.plotly_chart(fig3, width="stretch")

with tab_train:
    section("Feature engineering", "Lag and calendar policy used by every algorithm.")
    st.markdown(
        """
Features created for **every** compatible dataset:

- Calendar fields from the date column: year, month, day, day-of-week, ISO week
- Target lags 1, 2, 4 using **past** values only
- Rolling mean of the **lagged** target (window 4) — never the current target
- Holiday flag and train-only holiday-name dummies when a holiday column is mapped
- Promotion and discount when mapped (treated as known exogenous inputs)

The original `Rolling_Avg_7D ($)` column is **not** used as a model feature, even on the demo file,
because it includes current-period sales.

The same feature matrix and chronological split are passed to every algorithm.
"""
    )
    if st.session_state.outcome:
        st.write("Features used in the last run")
        st.code("\n".join(st.session_state.outcome.feature_names))
        st.write("Split policy:", st.session_state.outcome.split_policy)
        st.write("Train rows:", len(st.session_state.outcome.train), "Test rows:", len(st.session_state.outcome.test))
        leaks = st.session_state.outcome.leakage_checks
        if leaks:
            st.error("Leakage checks failed: " + "; ".join(leaks))
        else:
            st.success("Leakage checks passed: train dates strictly precede test dates; no duplicate timestamps.")

    section("Algorithm execution monitor", "Stage labels are real pipeline states. Times appear after each stage finishes.")
    mapping = st.session_state.get("mapping")
    check = st.session_state.get("compatibility")
    can_train = mapping is not None and check is not None and check.ok
    if not can_train:
        st.warning("Complete mapping and pass validation in Overview & Dataset before training.")
    run_clicked = st.button("Run benchmark on the active dataset", type="primary", disabled=not can_train)
    stage_box = st.empty()
    cards = st.container()

    if run_clicked and mapping is not None:
        st.session_state.last_error = None
        st.session_state.pipeline_stage = "Preparing Data"
        live = {name: cards.empty() for name in MODEL_ORDER}

        def render_card(name: str, status: str, extra: str = "") -> None:
            live[name].markdown(
                f"""
<div class="sf-card">
<strong>{name}</strong><br/>
Status: {status}<br/>
{extra}
</div>
""",
                unsafe_allow_html=True,
            )

        for name in MODEL_ORDER:
            render_card(name, "Waiting")

        def on_status(model: str, status: str) -> None:
            st.session_state.model_status[model] = status
            extra = ""
            if status in {"Training", "Predicting", "Evaluating"}:
                extra = "Elapsed time is measured with perf_counter and shown after this stage finishes."
            render_card(model, status, extra)

        def on_stage(stage: str) -> None:
            st.session_state.pipeline_stage = stage
            stage_box.info(f"Pipeline stage: {stage}")

        try:
            with st.spinner("Executing pipeline (status updates are real stages, not estimated percentages)"):
                outcome = execute_pipeline(
                    path,
                    mapping,
                    config=config,
                    status_callback=on_status,
                    stage_callback=on_stage,
                )
            st.session_state.outcome = outcome
            st.session_state.history.extend(outcome.history_rows)
            st.session_state.pipeline_stage = "Completed"
            stage_box.success(f"Completed · {outcome.run_id}")
            for result in outcome.results:
                extra = (
                    f"Training time: {metric_or_na(result.train_seconds, 4, ' s')}<br/>"
                    f"Prediction time: {metric_or_na(result.predict_seconds, 4, ' s')}<br/>"
                    f"RMSE: {metric_or_na(result.rmse, 4)}<br/>"
                    f"Forecast accuracy: {metric_or_na(result.forecast_accuracy, 2, '%')}<br/>"
                    f"Theoretical time complexity: {result.complexity.train_big_o if result.complexity else '—'}<br/>"
                    f"Theoretical space complexity: {result.complexity.space_big_o if result.complexity else '—'}<br/>"
                    f"Peak memory: {format_bytes(result.peak_memory_bytes) if result.memory_source != 'unavailable' else 'Peak memory measurement unavailable'}"
                )
                if result.error:
                    extra += f"<br/>Error: {result.error}"
                render_card(result.name, result.status, extra)
        except ForecastError as exc:
            st.session_state.last_error = str(exc)
            st.session_state.pipeline_stage = "Failed"
            stage_box.error(f"Failed: {exc}")

    outcome = st.session_state.outcome
    if outcome and not run_clicked:
        stage_box.info(f"Last completed run: {outcome.run_id} · stage: {st.session_state.pipeline_stage}")
        for result in outcome.results:
            extra = (
                f"Training time: {metric_or_na(result.train_seconds, 4, ' s')}<br/>"
                f"Prediction time: {metric_or_na(result.predict_seconds, 4, ' s')}<br/>"
                f"RMSE: {metric_or_na(result.rmse, 4)}<br/>"
                f"Forecast accuracy: {metric_or_na(result.forecast_accuracy, 2, '%')}<br/>"
                f"Theoretical time complexity: {result.complexity.train_big_o if result.complexity else '—'}<br/>"
                f"Theoretical space complexity: {result.complexity.space_big_o if result.complexity else '—'}<br/>"
                f"Peak memory: {format_bytes(result.peak_memory_bytes) if result.memory_source != 'unavailable' else 'Peak memory measurement unavailable'}"
            )
            st.markdown(
                f'<div class="sf-card"><strong>{result.name}</strong><br/>Status: {result.status}<br/>{extra}</div>',
                unsafe_allow_html=True,
            )
            if result.memory_source != "unavailable":
                st.caption(f"Memory source: {result.memory_source}")

    if outcome:
        st.subheader("Pipeline performance (measured)")
        st.table(pd.DataFrame(outcome.timings.as_rows(), columns=["Stage", "Wall time"]))
        st.caption("Times are from `time.perf_counter()` during this run. They are not Big-O complexity.")

with tab_results:
    section("Model performance", "All algorithms share the same test period. Charts are 3D bars from measured values.")
    outcome = st.session_state.outcome
    if not outcome:
        st.info("Run a benchmark in Features & Training. Metrics appear only after actual training.")
    else:
        completed = [r for r in outcome.results if r.status == "Completed"]
        names = [r.name for r in completed]
        selected = st.multiselect("Algorithms to compare", names, default=names)
        shown = [r for r in completed if r.name in selected]
        if not shown:
            st.warning("Select at least one completed algorithm.")
        else:
            table = pd.DataFrame(
                {
                    "Algorithm": [r.name for r in shown],
                    "RMSE": [r.rmse for r in shown],
                    "MAE": [r.mae for r in shown],
                    "Forecast Accuracy": [r.forecast_accuracy for r in shown],
                    "Training Time (s)": [r.train_seconds for r in shown],
                    "Prediction Time (s)": [r.predict_seconds for r in shown],
                    "Theoretical Time Complexity": [r.complexity.train_big_o if r.complexity else None for r in shown],
                    "Theoretical Space Complexity": [r.complexity.space_big_o if r.complexity else None for r in shown],
                    "Peak Memory": [
                        format_bytes(r.peak_memory_bytes)
                        if r.memory_source != "unavailable"
                        else "Peak memory measurement unavailable"
                        for r in shown
                    ],
                }
            )
            st.dataframe(table, hide_index=True, width="stretch")
            labels = [r.name for r in shown]
            st.plotly_chart(bars_3d(labels, [r.rmse or 0 for r in shown], "RMSE comparison (3D)", "RMSE"), width="stretch")
            st.plotly_chart(
                bars_3d(labels, [r.forecast_accuracy or 0 for r in shown], "Forecast accuracy comparison (3D)", "Forecast Accuracy (%)"),
                width="stretch",
            )
            st.plotly_chart(
                bars_3d(labels, [r.train_seconds or 0 for r in shown], "Training-time comparison (3D)", "Seconds"),
                width="stretch",
            )
            st.plotly_chart(
                bars_3d(labels, [r.predict_seconds or 0 for r in shown], "Prediction-time comparison (3D)", "Seconds"),
                width="stretch",
            )
            mem_vals = [
                (r.peak_memory_bytes / (1024 * 1024))
                if r.memory_source != "unavailable" and r.peak_memory_bytes is not None
                else None
                for r in shown
            ]
            if any(v is not None for v in mem_vals):
                st.plotly_chart(
                    bars_3d(labels, [v or 0 for v in mem_vals], "Observed peak memory comparison (3D)", "Peak memory (MB)"),
                    width="stretch",
                )
            else:
                st.caption("Memory usage chart omitted because peak memory measurement was unavailable.")

            st.subheader("Test-period predictions")
            pred_frame = pd.DataFrame({"date": outcome.test["date"].values, "actual": outcome.test["target"].values})
            pred_cols = ["actual"]
            for r in shown:
                if r.predictions is not None:
                    pred_frame[r.name] = r.predictions
                    pred_cols.append(r.name)
            st.plotly_chart(
                multi_series_3d(pred_frame, "date", pred_cols, "Actual vs predicted on the shared test period (3D)", "Sales / target"),
                width="stretch",
            )

            winner = min(completed, key=lambda r: r.rmse if r.rmse is not None else float("inf"))
            st.success(f"Best RMSE on the shared test split: {winner.name} (RMSE={winner.rmse:.4f})")

            for r in shown:
                meta = next(
                    (outcome.fitted_models[n].get_metadata() for n in outcome.fitted_models if n == r.name),
                    {},
                )
                with st.expander(f"{r.name} — Technical details"):
                    st.write("Mathematical purpose:", meta.get("purpose"))
                    st.write("Input features:", ", ".join(outcome.feature_names))
                    st.write("Training observations:", r.n_train)
                    st.write("Number of features:", r.n_features)
                    st.write("Training time (s):", r.train_seconds)
                    st.write("Prediction time (s):", r.predict_seconds)
                    st.write("RMSE:", r.rmse)
                    st.write("MAE:", r.mae)
                    st.write("Forecast accuracy (%):", r.forecast_accuracy)
                    if r.complexity:
                        st.write("Theoretical time complexity:", r.complexity.train_big_o)
                        st.write("Theoretical prediction complexity:", r.complexity.predict_big_o)
                        st.write("Theoretical space complexity:", r.complexity.space_big_o)
                        st.write(r.complexity.notes)
                    st.write(
                        "Observed memory:",
                        format_bytes(r.peak_memory_bytes)
                        if r.memory_source != "unavailable"
                        else "Peak memory measurement unavailable",
                    )
                    st.json(r.hyperparameters)
                    st.write("Strengths:", meta.get("strengths"))
                    st.write("Limitations:", meta.get("limitations"))

    section("Algorithm complexity analysis", "Theoretical Big-O is not inferred from one runtime.")
    st.markdown(
        """
**Theoretical** Big-O describes growth of work as *n* (training rows), *p* (features),
*T* (trees), and *d* (tree depth) increase. **Empirical** times are one run on this machine
and this dataset. A faster run does not prove a better Big-O class.
"""
    )
    symbol_table = pd.DataFrame(
        {
            "Symbol": ["n", "p", "T", "d", "n_pred"],
            "Meaning": [
                "Number of training observations",
                "Number of features",
                "Number of trees in the forest",
                "Depth of a decision tree",
                "Number of rows predicted",
            ],
        }
    )
    st.table(symbol_table)
    outcome = st.session_state.outcome
    if not outcome:
        st.info("Train models to fill measured time and memory columns. Theoretical rows below are still shown.")
        from sales_forecasting.models import LinearRegressionModel, RandomForestModel

        specs = [LinearRegressionModel(config).get_complexity(), RandomForestModel(config).get_complexity()]
        names = ["Linear Regression", "Random Forest"]
        st.dataframe(
            pd.DataFrame(
                {
                    "Algorithm": names,
                    "Training complexity (theoretical)": [s.train_big_o for s in specs],
                    "Prediction complexity (theoretical)": [s.predict_big_o for s in specs],
                    "Space complexity (theoretical)": [s.space_big_o for s in specs],
                    "Measured training time": ["Not yet executed"] * 2,
                    "Measured prediction time": ["Not yet executed"] * 2,
                    "Observed memory": ["Not yet executed"] * 2,
                }
            ),
            hide_index=True,
            width="stretch",
        )
        for name, spec in zip(names, specs):
            with st.expander(name):
                st.write(spec.notes)
    else:
        rows = []
        for r in outcome.results:
            rows.append(
                {
                    "Algorithm": r.name,
                    "Training complexity (theoretical)": r.complexity.train_big_o if r.complexity else None,
                    "Prediction complexity (theoretical)": r.complexity.predict_big_o if r.complexity else None,
                    "Space complexity (theoretical)": r.complexity.space_big_o if r.complexity else None,
                    "Parameters": str(r.hyperparameters),
                    "Measured training time (s)": r.train_seconds,
                    "Measured prediction time (s)": r.predict_seconds,
                    "Observed memory": format_bytes(r.peak_memory_bytes)
                    if r.memory_source != "unavailable"
                    else "Peak memory measurement unavailable",
                }
            )
        st.dataframe(pd.DataFrame(rows), hide_index=True, width="stretch")
        for r in outcome.results:
            if r.complexity:
                with st.expander(r.name + " — complexity notes"):
                    st.write(r.complexity.notes)
                    st.write("Symbol definitions:", r.complexity.symbols)

with tab_future:
    section("Forecasting", "Recursive multi-step forecast after the last observed date.")
    outcome = st.session_state.outcome
    if not outcome:
        st.info("Train at least one model before forecasting.")
    else:
        completed = [r for r in outcome.results if r.status == "Completed" and r.name in outcome.fitted_models]
        if not completed:
            st.error("No completed model is available to forecast.")
        else:
            choice = st.selectbox("Model", [r.name for r in completed])
            st.caption(
                "Future holiday/promotion/discount are set to 0 (unknown). "
                "Lags use predicted values after the last observed date (recursive multi-step). "
                "This is not the same as the one-step test metrics above."
            )
            if st.button("Generate recursive forecast"):
                model = outcome.fitted_models[choice]
                history = pd.concat([outcome.train, outcome.test], ignore_index=True)
                fc = recursive_forecast(model, history, int(horizon), outcome.feature_names, config)
                st.plotly_chart(
                    series_3d(fc["date"], fc["forecast"], f"Recursive forecast ({choice}) — 3D", "Forecast", choice),
                    width="stretch",
                )
                st.dataframe(fc, width="stretch")

    section("Experiment history", "Session-only metrics. Uploaded files are not copied into the project folder.")
    hist: list = st.session_state.history
    if not hist:
        st.info("No runs yet.")
    else:
        hdf = pd.DataFrame(
            [
                {
                    "Run ID": h.run_id,
                    "Dataset": h.dataset_name,
                    "Algorithm": h.model_name,
                    "RMSE": h.rmse,
                    "Forecast Accuracy": h.forecast_accuracy,
                    "Training Time (s)": h.train_seconds,
                    "Timestamp": h.timestamp,
                    "Status": h.status,
                }
                for h in hist
            ]
        )
        st.dataframe(hdf, hide_index=True, width="stretch")
        with st.expander("Full record JSON"):
            st.json([h.to_row() for h in hist])
