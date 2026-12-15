# Experiments
Claude Testing Environment - Connected to Claude Opus

## Projects

### [Forecast Variance Explainer](./forecast-variance-explainer/)
Explains the week-on-week move in a sales forecast deal by deal — what was
added, won, slipped or shrank — in a note a VP can read on Monday. The
breakdown reconciles exactly to the headline change. Pairs with the forecasting
tool below.

### [RevOps Forecasting Tool](./revops-forecasting-tool/)
A full-stack revenue operations forecasting tool with HubSpot CRM integration.
Embeds directly into HubSpot as a CRM Card. Supports weighted pipeline, forecast
categories, historical win-rate, and trend-based forecasting methods.

## Automation

[`.github/workflows/portfolio-projects.yml`](./.github/workflows/portfolio-projects.yml)
runs weekly, finds any new top-level project directory, and adds a card for it
to the portfolio at [chaimohan.xyz](https://chaimohan.xyz). See
[portfolio/scripts/AGENT.md](./portfolio/scripts/AGENT.md).
