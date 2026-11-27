import { PAGE_GRID, alignRect, regionToRect } from "../lib/grid.mjs";
import { COLORS, insightPanel, kpiCard, pageTitle } from "../lib/page-kit.mjs";
import { button, col, meas, table } from "../lib/visuals.mjs";

const PAGE_ID = "f6c5d7a8b9e01212c304";
const REGIONS = {
  ...PAGE_GRID,
  missing: [1, 5, 7, 10],
  coverage: [7, 5, 13, 10],
  rules: [1, 10, 7, 13],
  definitions: [7, 10, 13, 13],
};

const FILTERS = regionToRect(REGIONS.filters);
const BACK_BUTTON = alignRect(FILTERS, {
  width: 140,
  height: 40,
  x: FILTERS.x,
  y: FILTERS.y + 52,
});

const vid = (n) => `f6${String(n).padStart(18, "0")}`;

export function buildDataMethod() {
  return {
    id: PAGE_ID,
    displayName: "Data & Method",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Appendix · cleaning ledger",
        title: "119,390 rows in, 118,564 bookings out — what we cleaned and why",
        subtitle:
          "Data & method · cleaning rules, missing values, coverage and metric definitions",
      }),
      button({
        id: vid(2),
        rect: BACK_BUTTON,
        label: "← Overview",
        action: "Back",
        primary: true,
        alt: "Return to the Overview page.",
      }),
      kpiCard({
        id: vid(3),
        slot: 1,
        measure: "Raw Rows",
        label: "RAW ROWS",
        color: COLORS.ink,
        accent: COLORS.rule,
        displayUnits: 1,
        precision: 0,
        alt: "The source has 119,390 rows.",
      }),
      kpiCard({
        id: vid(4),
        slot: 2,
        measure: "Clean Bookings",
        label: "CLEAN BOOKINGS",
        color: COLORS.teal,
        accent: COLORS.teal,
        displayUnits: 1,
        precision: 0,
        alt: "118,564 rows remain after cleaning.",
      }),
      kpiCard({
        id: vid(5),
        slot: 3,
        measure: "Rows Excluded",
        label: "ROWS EXCLUDED",
        color: COLORS.rose,
        accent: COLORS.rose,
        displayUnits: 1,
        precision: 0,
        alt: "826 rows are excluded.",
      }),
      kpiCard({
        id: vid(6),
        slot: 4,
        measure: "Duplicate Rows",
        label: "DUPLICATES RETAINED",
        color: COLORS.sand,
        accent: COLORS.sand,
        displayUnits: 1,
        precision: 0,
        alt: "33,282 exact duplicate rows are retained because the source has no booking ID.",
      }),
      kpiCard({
        id: vid(7),
        slot: 5,
        measure: "Source Columns",
        label: "SOURCE COLUMNS",
        color: COLORS.sky,
        accent: COLORS.sky,
        precision: 0,
        alt: "The source has 29 columns.",
      }),
      table({
        id: vid(8),
        rect: regionToRect(REGIONS.missing),
        fields: [
          col("Missing Values", "Issue"),
          col("Missing Values", "Rows"),
          col("Missing Values", "Percent"),
        ],
        title: "Missing values",
        subtitle: "Rows and share of the raw source",
        sortBy: col("Missing Values", "Rows"),
        sortDirection: "Descending",
        alt: "Table of missing values: company 112,593 rows (94.3 percent), agent 16,340 (13.7 percent), city 488 (0.4 percent), children 4 (0.003 percent).",
      }),
      table({
        id: vid(9),
        rect: regionToRect(REGIONS.coverage),
        fields: [
          col("Year", "Year"),
          meas("Months Covered"),
          meas("Bookings"),
          meas("Cancellation Rate"),
        ],
        title: "Year coverage",
        subtitle: "Months present and bookings contributed",
        sortBy: col("Year", "Year"),
        sortDirection: "Ascending",
        showTotal: false,
        alt: "Table of year coverage: 2017 has 6 months and 21,820 bookings; 2018 has 12 months and 56,235 bookings; 2019 has 8 months and 40,509 bookings.",
      }),
      insightPanel({
        id: vid(10),
        rect: regionToRect(REGIONS.rules),
        heading: "Cleaning ledger",
        bullets: [
          "Missing: company/agent → 0, children → 0, city → Kota Denpasar (mode).",
          "Undefined: meal → No Meal (1,169), segment → Groups (2), channel → TA/TO (5).",
          "Excluded 826: 180 no guests, 715 zero nights, 1 negative ADR (with overlap).",
          "33,282 exact duplicates retained — the source has no booking ID.",
          "1,350 impossible calendar dates: no day-level date table; month/year only.",
        ],
      }),
      insightPanel({
        id: vid(11),
        rect: regionToRect(REGIONS.definitions),
        heading: "Metric definitions",
        bullets: [
          "Cancellation Rate = canceled bookings ÷ all bookings.",
          "Revenue at Risk = ADR × stay nights for canceled bookings; Est. Room Revenue uses all bookings. Source currency is unspecified.",
          "Stay Duration = weekend nights + weekday nights.",
          "Lead Time = days between booking entry and arrival.",
          "Avg Bookings per Month = bookings ÷ distinct years with data for that month.",
        ],
      }),
    ],
  };
}

export const dataMethodPage = {
  id: PAGE_ID,
  displayName: "Data & Method",
  build: buildDataMethod,
};
