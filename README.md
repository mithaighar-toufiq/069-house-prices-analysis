# #069 — House Prices Analysis (Intermediate)

Explore a housing dataset, fit a regression model, and predict prices — offline, in one HTML file.

## Sample data (important)
The 60 houses are a **synthetic sample dataset generated inside the file** with a seeded pseudo-random generator, so every load shows the same data. They are **not real listings and not real market prices**. Prices are shown in ₹ lakh to match how Indian housing is usually quoted.

## Features
- Filterable table: location tier (Suburb / City / Prime), minimum bedrooms, min/max price, with live stats (count, average, range) and an empty state.
- **Multiple linear regression** fitted by real least squares (normal equations solved with Gaussian elimination) over area, bedrooms, bathrooms, age and location tier.
- Model report: R² and per-term coefficients (e.g. ₹ lakh per 1,000 sq ft).
- Canvas charts: area-vs-price scatter coloured by location, and average price by location bar chart.
- **Price predictor**: enter a house's features and get the model's estimate, with input validation.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, canvas charts drawn by hand. No CDN, external assets or APIs. Nothing is stored — the dataset is regenerated identically on each load.

## Honest limits
- Synthetic data with a known generating formula, so R² is flatteringly high; real housing data is far messier.
- Linear model only — no interactions, no non-linear effects, no regularisation.
- Location is a crude 3-tier score. Do not use the predictor for any real valuation.

Built by MITHAIGHAR TOUFIQ
