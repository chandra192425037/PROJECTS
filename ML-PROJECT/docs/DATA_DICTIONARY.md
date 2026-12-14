# Data dictionary

Source of the demo file: `amazon sales dataset.csv` (immutable). Uploaded files use user-confirmed mappings instead of these names.

| Column | Role on the demo file |
|---|---|
| Date | Time index, `DD-MM-YYYY` |
| Store_ID | Constant `AMZN_US_EAST` (not used as a feature) |
| Historical_Sales ($) | Target. Grouping commas (e.g. `1,00,790`) |
| Is_Holiday | `0` or `1 (Name)` |
| Promotion_Active | `0` / `1` |
| Discount_Pct | Percent strings such as `15%` |
| Rolling_Avg_7D ($) | **Not used as a model feature** (includes current sales) |
