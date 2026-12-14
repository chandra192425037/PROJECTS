# ClimaPulse FODS (`DSA0402-Foundations-of-Data-Science`)

**Author:** G Chandravardhan Reddy (`192425037`) · B.Tech AI & ML, SIMATS Engineering  
**Domain:** 2025 Extreme-Weather & Rainfall Forecasting Data Science Workbench

## Features
- **Automated EDA & Data Quality Diagnostics**: Missing-value median imputation, IQR outlier counts, Pearson correlation matrix with `rainfall_mm`, and extreme-rain event counts.
- **Zero-Leakage Chronological Benchmarking**: Evaluates **Ridge Linear**, **Random Forest**, and **Gradient Boosting** regressors on strict time-ordered train/test splits (`RMSE`, `MAE`, `R²`).
- **CSV Upload Support**: Upload any weather CSV (`temp_c`, `humidity_pct`, `pressure_hpa`, `wind_kmh`, `rainfall_mm`).

## Run Locally
```bash
cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
cd frontend && npm install && npm run dev
pytest test_pipeline.py -q
```
