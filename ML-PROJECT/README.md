# Sales Forecasting using Machine Learning

**Team:** Vinay (192425148), Chandra (192425037)

Professional time-series forecasting and **algorithm benchmarking** application. The default demo file is:

`amazon sales dataset.csv`

That file is **never overwritten**. Uploaded datasets are stored only in a temporary session directory.

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Run the dashboard

From the project root:

```bash
streamlit run app/streamlit_app.py
```

## Run tests

```bash
pytest -q
```

## Pipeline

Upload or default CSV → profile → user-confirmed column mapping → validate → preprocess → lag/calendar features → chronological split → Linear Regression and Random Forest on the **same** split → RMSE / MAE / Forecast Accuracy → recursive forecast.

Forecast Accuracy is defined as `100 * (1 - MAPE)`.

Dashboard navigation (5 tabs):

1. Overview & Dataset  
2. Quality & Exploration  
3. Features & Training  
4. Performance & Complexity  
5. Forecast & History  

## Integrity rules

- Empirical timings use `time.perf_counter()`.
- Big-O time/space figures are **theoretical** labels from the sklearn estimators used.
- Peak memory is reported only when the platform measurement succeeds; otherwise the UI shows `Peak memory measurement unavailable`.
- Original `Rolling_Avg_7D ($)` is not used as a feature (it includes current-period sales).
