# Hotel Dashboard — Validation Ledger

- Date: 2026-11-28
- Report: `hotel_business_pbi.Report`
- Semantic model: `hotel_business_pbi.SemanticModel`
- Desktop host: Power BI Desktop `2.159.1231.0` (Store build)
- `powerbi-report-author`: 0.5.0

## PBIR validation

```
powerbi-report-author validate "hotel_business_pbi.Report"
→ 0 errors, 0 warnings
```

- Pages: 6 (`Overview`, `Seasonality`, `Stay Duration`, `Lead Time`, `Risk Segments`, `Data & Method`).
- Visuals: 86.
- Missing alt text: 0.
- Theme: `MidnightResort-7c3a91e2.json`, registered in `report.json`.
- Page size: 1920×1080; 32px margin; 24px gutter; 12×12 grid.

## DAX reconciliation

Queried from the live model with `powerbi-modeling` `dax_query_operations`.

| Metric | DAX result | Oracle |
|---|---:|---:|
| Bookings | 118,564 | 118,564 |
| Canceled bookings | 44,176 | 44,176 |
| Cancellation rate | 37.2592% | 37.2592% |
| Est. room revenue | 42,714,213.15 | 42,714,213.15 |
| Revenue at risk | 16,727,237.12 | 16,727,237.12 |
| Revenue at risk % | 39.1608% | 39.1608% |
| ADR | 102.5247 | 102.5247 |
| Avg stay | 3.4448 | 3.4448 |
| Median stay | 3 | 3 |
| Avg lead time | 104.5051 | 104.5051 |
| Median lead time | 70 | 70 |
| Share 15+ nights | 0.3618% | 0.3618% |
| 15+ cancellation | 56.4103% | 56.4103% |
| City 15+ cancellation | 76.9737% | 76.9737% |
| Lead ≤1 month cancellation | 18.7694% | 18.7694% |
| Lead 11–13 cancellation | 67.6199% | 67.6199% |
| Groups cancellation | 61.2095% | 61.2095% |
| Direct cancellation | 15.5033% | 15.5033% |
| Zero-request cancellation | 48.0250% | 48.0250% |
| Repeat-guest cancellation | 15.6947% | 15.6947% |
| Non Refund cancellation | 99.3624% | 99.3624% |
| Non Refund bookings | 14,587 | 14,587 |
| Peak month | July | July |
| Peak avg bookings | 5,852 | 5,852 |
| Trough month | March | March |
| Trough avg bookings | 2,935.5 | 2,935.5 |
| Peak/trough multiple | 1.9935× | 1.9935× |
| Peak cancellation month | August | August |
| Peak cancellation rate | 41.6123% | 41.6123% |
| Raw rows | 119,390 | 119,390 |
| Rows excluded | 826 | 826 |
| Duplicate rows | 33,282 | 33,282 |
| Source columns | 29 | 29 |

Independent oracle: `uv run python scripts/analysis/validate_metrics.py` → “All canonical metrics match the spec.”

## Model checks

- Tables: 12 (`Bookings`, `Month`, `Year`, `Hotel`, `Market Segment`, `Customer Type`, `Deposit Type`, `Stay Band`, `Lead Band`, `Data Quality`, `Missing Values`, `_Measures`).
- Measures: 46.
- Relationships: 8, all single-direction many-to-one.
- `Month[Month]` sorted by `Month Number`; `Year[Year Label]` sorted by `Year`.
- Technical keys hidden: `booking_id`, `arrival_year`, `arrival_month`? (arrival_month is visible as a fact attribute but not used in visuals), `is_canceled`, `room_revenue`, `stay_band_key`, `lead_band_key`.
- Auto date/time disabled (`__PBI_TimeIntelligenceEnabled = 0`); no `LocalDateTable_*` or `DateTableTemplate_*`.
- No day-level date table: the source contains 1,350 impossible calendar dates; month/year analysis is intentional.

## Contrast (WCAG 2.1)

| Foreground | Background | Ratio |
|---|---|---:|
| Ivory `#F4EDE4` | Card `#12303E` | 11.91 |
| Sea mist `#A8BDB8` | Card `#12303E` | 7.01 |
| Coral `#E76F51` | Canvas `#0B1F2A` | 5.46 |
| Teal `#2A9D8F` | Canvas `#0B1F2A` | 5.08 |
| Sand `#E9C46A` | Canvas `#0B1F2A` | 10.11 |
| Sky `#8ECAE6` | Canvas `#0B1F2A` | 9.44 |
| Rose `#EF476F` | Canvas `#0B1F2A` | 4.66 |
| Ink `#0B1F2A` | Coral button `#E76F51` | 5.46 |

All text/background pairs meet WCAG AA; coral and rose are used for large numerals and labels, not small body copy.

## Screenshots

| Page | File |
|---|---|
| Overview | `Assets/powerbi/01-overview.png` |
| Seasonality | `Assets/powerbi/02-seasonality.png` |
| Stay Duration | `Assets/powerbi/03-stay-duration.png` |
| Lead Time | `Assets/powerbi/04-lead-time.png` |
| Risk Segments | `Assets/powerbi/05-risk-segments.png` |
| Data & Method | `Assets/powerbi/06-data-method.png` |

All six captured from Desktop after the final reload; filter pane collapsed; the Desktop window frame cropped from the PNGs.

## Known caveats

- **Non Refund 99.4%** is shown and explicitly flagged as a policy/data artefact; it is not treated as causal evidence.
- **33,282 duplicate rows** are retained because the source has no booking ID. Deduplicating would change the 118,564 base.
- **Revenue** is `ADR × stay nights`; the source currency is unspecified. All revenue visuals use “Est.” or “room value” language.
- **2017/2019 are partial years.** Monthly averages divide by the years present; the coverage table and page subtitles state the month counts.
- **15+ night stays are only 429 bookings.** The insight panel and table expose the small sample.
- **Desktop screenshot artifacts:** the collapsed filter rail and window frame were cropped; the report itself is the source of truth.

## Manual checks still recommended

- Click one slicer per page and confirm the charts re-filter.
- Click the five Overview navigation buttons and the `← Overview` button on every page.
- Click `Reset filters` on Overview and confirm the hotel/year slicers clear.
- Hover a chart to confirm the tooltip and series names.

These are interaction checks in the Desktop Report view; the automated bridge captures pixels, not click state.
