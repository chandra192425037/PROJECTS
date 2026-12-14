# Methodology

## Split

If the series spans two or more calendar years and the last year has enough rows, that year is the test set. Otherwise the last 20% of observations (configurable) form the test set. Train dates are strictly earlier than test dates.

## Features

Lags and rolling means use only past target values. Holiday-name dummy columns are derived from **training** categories only. Scaler for Linear Regression is fit on training features only.

Test metrics are **one-step-ahead** using actual lagged target values. The Forecasting tab uses **recursive** multi-step prediction (predicted lags), which is a different task.

## Models

- `sklearn.linear_model.LinearRegression` with `StandardScaler`
- `sklearn.ensemble.RandomForestRegressor` (`n_jobs=1`, seeded)

Both consume the same `X_train`, `y_train`, `X_test`, `y_test`.

## Metrics

- RMSE = sqrt(mean((y - yhat)^2))
- MAE = mean(|y - yhat|)
- Forecast Accuracy = 100 * (1 - MAPE)

## Complexity

Displayed Big-O is theoretical for the sklearn implementation, not estimated from one runtime.
