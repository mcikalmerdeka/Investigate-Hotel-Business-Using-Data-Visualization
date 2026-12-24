# Midnight Resort — Hotel Business Performance

![Hotel Business Performance](Assets/Project%20Header.jpg)

A six-page Power BI dashboard that turns a bootcamp hotel-booking analysis into a decision-oriented story about demand seasonality and the cancellation leak.

![Overview](Assets/powerbi/01-overview.png)

## At a glance

| Metric | Value |
|---|---:|
| Clean bookings | 118,564 |
| Canceled bookings | 44,176 |
| Cancellation rate | 37.3% |
| Estimated room revenue | 42.7M |
| Revenue at risk | 16.7M (39.2%) |
| City Hotel cancellation | 41.9% |
| Resort Hotel cancellation | 28.0% |
| Average daily rate | 102.52 |
| Average stay | 3.4 nights |
| Average lead time | 104.5 days |

> Revenue is an estimate: `ADR × stay nights`. The source currency is not stated, so no currency symbol is used. Cancellation is `is_canceled = 1`.

## The six pages

### 1. Overview — the leak in one screen
**37% of bookings never arrive — 16.7M in room value at risk.**

Five KPI cards frame the problem; the monthly demand combo shows the seasonal rhythm; the lead-time chart previews the strongest driver; the segment chart ranks the risk; the navigation rail opens the five deeper pages.

![Overview](Assets/powerbi/01-overview.png)

### 2. Seasonality — demand is not flat
**July demand runs double March — and August is the cancellation peak.**

- July averages **5,852** bookings; March only **2,936** — a **2.0×** swing.
- Cancellations peak in **August (41.6%)** and bottom in **March (30.7%)**.
- ADR peaks in **October (140.75)** after the demand peak — pricing and occupancy do not align.
- 2017 contributes 6 months, 2018 all 12, 2019 8; the monthly average divides by the years present.

![Seasonality](Assets/powerbi/02-seasonality.png)

### 3. Stay Duration — longer stays are riskier, but rare
**Stays of 15+ nights cancel 56% of the time — City Hotel reaches 77%.**

- Only **429** bookings stay 15+ nights (0.4%), but they cancel at **56.4%**.
- City Hotel: **41.7%** at ≤1 week → **72.4%** at 15–21 nights → **87.2%** at 22+ nights.
- Resort Hotel: **27.8%** at ≤1 week → **45.1%** at 15+ nights combined.
- The 15+ sample is small; the chart and table show the counts so the tail is not overread.

![Stay Duration](Assets/powerbi/03-stay-duration.png)

### 4. Lead Time — the strongest controllable driver
**Book 11–13 months ahead and 68% of bookings cancel.**

- 32.1% of bookings are made within 30 days; they cancel at **18.8%**.
- The 11–13 month band cancels at **67.6%** overall; City Hotel **77.6%**.
- The risk curve is monotonic to 13 months, then flattens at **70.9%** for 14+ months.
- Long-lead bookings are a small share of volume but a large share of preventable loss.

![Lead Time](Assets/powerbi/04-lead-time.png)

### 5. Risk Segments — who cancels
**Groups cancel 61% of the time; direct bookings just 16%.**

- Groups: **61.2%** on 16.7% of bookings — the highest-volume risk segment.
- Direct: **15.5%**; repeat guests: **15.7%** — loyalty and direct relationships are protective.
- Zero special requests: **48.0%** cancellation vs **22.1%** with one or more.
- Personal: **41.0%**; Contract: 31.1%; Family: 25.5%; Business: 10.2%.
- **Non Refund** deposits show **99.4%** cancellation on 14,587 bookings — flagged as a policy/data artefact, not treated as causal.

![Risk Segments](Assets/powerbi/05-risk-segments.png)

### 6. Data & Method — what was cleaned and why
**119,390 rows in, 118,564 bookings out.**

- 826 rows excluded: 180 with no guests, 715 with zero nights, 1 negative ADR (with overlap).
- 33,282 exact duplicate rows retained: the source has no booking ID; excluding them would change the base.
- Missing values: company 94.31%, agent 13.69%, city 0.41%, children 0.003%.
- 1,350 impossible calendar dates (e.g. 30 February): the model uses **Month** and **Year** dimensions, not a day-level date table.
- `en-US` parsing fixes ADR: without it, `92.43` reads as `9243` and revenue inflates to 1.44B.

![Data & Method](Assets/powerbi/06-data-method.png)

## What the pages add up to

1. **The leak is structural.** 37.3% of bookings cancel, and 39.2% of estimated room value is at risk. This is not a rounding error; it is a revenue-management problem.
2. **City Hotel is the epicentre.** 41.9% vs 28.0% at Resort. The gap holds across stay lengths and lead times.
3. **Lead time is the clearest lever.** Short-notice bookings cancel at 18.8%; 11–13 month bookings at 67.6%. A deposit or cancellation tier tied to the booking window is the most direct intervention.
4. **Long stays are high-risk but rare.** 429 bookings of 15+ nights; City Hotel reaches 77.0%. Small sample, strong signal, separate treatment.
5. **Segment and behaviour matter.** Groups, zero-request bookings and personal bookings carry the risk; direct bookings and repeat guests are safer.
6. **Seasonality sets the operating rhythm.** July is the demand peak; August is the cancellation peak; March is the trough. Staffing, pricing and campaign timing should follow that shape.

## Recommendations

- **Move demand into the troughs.** Target January–March and September–October with weekend packages, local partnerships and corporate rates; protect capacity and service in July–August and November–December.
- **Price the booking horizon, not just the room.** Require a deposit or offer a non-refundable tier for 8+ month lead times; keep short-notice bookings frictionless.
- **Audit the Non Refund policy.** 99.4% cancellation on 14,587 bookings is not a normal customer behaviour pattern; investigate whether the policy, the data encoding or both are mislabelled.
- **Treat Groups as a contract segment.** Stricter cancellation terms, milestone payments and group-specific forecasting.
- **Grow Direct and repeat.** They cancel at roughly half the portfolio rate; loyalty and direct-booking incentives reduce both acquisition cost and cancellation risk.
- **Incentivise long stays with safeguards.** The 15+ night segment is tiny but risky; use milestone deposits and proactive check-ins rather than blanket discounts.
- **Align October pricing with demand.** ADR peaks after the July demand peak; test whether shoulder-season pricing can lift occupancy without giving away rate.

## Semantic model

Star schema with one booking-grain fact and seven business dimensions. `Month` and `Year` are explicit dimensions because the analysis is month-grain and the source contains impossible calendar dates.

```mermaid
erDiagram
    Bookings }o--|| Month : arrival_month
    Bookings }o--|| Year : arrival_year
    Bookings }o--|| Hotel : hotel
    Bookings }o--|| MarketSegment : market_segment
    Bookings }o--|| CustomerType : customer_type
    Bookings }o--|| DepositType : deposit_type
    Bookings }o--|| StayBand : stay_band_key
    Bookings }o--|| LeadBand : lead_band_key
    Bookings {
        int booking_id
        int is_canceled
        int lead_time
        int stay_duration
        double adr
        double room_revenue
    }
    Month {
        int MonthNumber
        string Month
    }
    Year {
        int Year
        string YearLabel
    }
```

- **Fact:** `Bookings` — 21 columns, 118,564 rows.
- **Dimensions:** `Month`, `Year`, `Hotel`, `Market Segment`, `Customer Type`, `Deposit Type`, `Stay Band`, `Lead Band`.
- **Appendix tables:** `Data Quality`, `Missing Values`.
- **Measures:** 46 in `_Measures`, covering core, seasonality, stay, lead, segments and data quality.
- **Relationships:** 8, all single-direction many-to-one.
- **No auto date/time**; no `LocalDateTable_*` or `DateTableTemplate_*`.

## Validation

| Check | Expected | Result |
|---|---:|---|
| Bookings | 118,564 | ✅ |
| Canceled | 44,176 | ✅ |
| Cancellation rate | 37.2592% | ✅ |
| Est. room revenue | 42,714,213.15 | ✅ |
| Revenue at risk | 16,727,237.12 | ✅ |
| ADR | 102.5247 | ✅ |
| Average stay | 3.4448 | ✅ |
| Average lead time | 104.5051 | ✅ |
| 15+ night cancellation | 56.4103% | ✅ |
| City 15+ cancellation | 76.9737% | ✅ |
| Lead ≤1 month cancellation | 18.7694% | ✅ |
| Lead 11–13 month cancellation | 67.6199% | ✅ |
| Groups cancellation | 61.2095% | ✅ |
| Direct cancellation | 15.5033% | ✅ |
| Zero-request cancellation | 48.0250% | ✅ |
| Repeat-guest cancellation | 15.6947% | ✅ |
| Non Refund cancellation | 99.3624% | ✅ |

- `powerbi-report-author validate` → 0 errors, 0 warnings.
- 6 pages, 86 visuals, all with alt text.
- Independent pandas oracle: `uv run python scripts/analysis/validate_metrics.py`.

## Repository layout

```
hotel_business_pbi.pbip                 # Power BI project
hotel_business_pbi.SemanticModel/       # TMDL star schema
hotel_business_pbi.Report/              # PBIR pages, visuals, theme
data/hotel_bookings_data.csv            # source data
scripts/analysis/validate_metrics.py    # independent pandas oracle
scripts/pbip/                           # deterministic PBIR generator
Assets/powerbi/                         # six dashboard screenshots
_brief/report-spec.md                   # locked design contract
docs/superpowers/plans/                 # implementation plan
```

## Reproduce

```powershell
# 1. Open the project in Power BI Desktop
Start-Process "hotel_business_pbi.pbip"

# 2. Regenerate all pages from the design contract
node scripts/pbip/build_report.mjs

# 3. Validate the PBIR
powerbi-report-author validate "hotel_business_pbi.Report"

# 4. Reload the open Desktop report
powerbi-report-author preview "hotel_business_pbi.Report" --host desktop --reload

# 5. Re-run the independent data check
uv run python scripts/analysis/validate_metrics.py
```

The report is a local PBIP; no Fabric publish is required.

## Original bootcamp context

This project began as a data-science bootcamp assignment with four tasks:

1. Data cleansing and preprocessing.
2. Monthly hotel booking analysis by hotel type.
3. Impact of stay duration on cancellation rates.
4. Impact of lead time on cancellation rates.

The original notebooks and presentation files remain under `tasks/`. This dashboard rebuilds those analyses on a proper semantic model and adds the business framing, data-quality appendix and visual system the original deliverables did not have.
