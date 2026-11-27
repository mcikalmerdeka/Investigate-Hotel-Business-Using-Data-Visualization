import { PAGE_GRID, alignRect, regionToRect } from "../lib/grid.mjs";
import { COLORS, insightPanel, kpiCard, pageTitle } from "../lib/page-kit.mjs";
import {
  button,
  col,
  comboChart,
  lineChart,
  meas,
  slicer,
  table,
} from "../lib/visuals.mjs";

const PAGE_ID = "b2e1f3c4d5a697887960";
const REGIONS = {
  ...PAGE_GRID,
  season: [1, 5, 8, 10],
  cancel: [8, 5, 13, 10],
  adr: [1, 10, 5, 13],
  coverage: [5, 10, 9, 13],
  insights: [9, 10, 13, 13],
};

const FILTERS = regionToRect(REGIONS.filters);
const BACK_BUTTON = alignRect(FILTERS, {
  width: 140,
  height: 40,
  x: FILTERS.x,
  y: FILTERS.y + 52,
});
const HOTEL_SLICER = alignRect(FILTERS, {
  width: 176,
  height: 78,
  x: FILTERS.x + 156,
  y: FILTERS.y + 12,
});
const YEAR_SLICER = alignRect(FILTERS, {
  width: 144,
  height: 78,
  x: FILTERS.x + 156 + 176 + 16,
  y: FILTERS.y + 12,
});

const vid = (n) => `b2${String(n).padStart(18, "0")}`;

export function buildSeasonality() {
  return {
    id: PAGE_ID,
    displayName: "Seasonality",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Demand rhythm · 2017–2019",
        title: "July demand runs double March — and August is the cancellation peak",
        subtitle:
          "Average bookings per month, normalized by the number of years present · 2017 has 6 months, 2019 has 8",
      }),
      button({
        id: vid(2),
        rect: BACK_BUTTON,
        label: "← Overview",
        action: "Back",
        primary: true,
        alt: "Return to the Overview page.",
      }),
      slicer({
        id: vid(3),
        rect: HOTEL_SLICER,
        table: "Hotel",
        column: "Hotel",
        header: "Hotel",
        alt: "Filter the page by hotel type.",
      }),
      slicer({
        id: vid(4),
        rect: YEAR_SLICER,
        table: "Year",
        column: "Year",
        header: "Year",
        alt: "Filter the page by arrival year.",
      }),
      kpiCard({
        id: vid(5),
        slot: 1,
        measure: "Peak Month",
        label: "PEAK MONTH",
        color: COLORS.coral,
        accent: COLORS.coral,
        alt: "The peak month is July.",
      }),
      kpiCard({
        id: vid(6),
        slot: 2,
        measure: "Peak Avg Bookings",
        label: "PEAK AVG BOOKINGS",
        color: COLORS.teal,
        accent: COLORS.teal,
        displayUnits: 1,
        precision: 0,
        alt: "July averages 5,852 bookings.",
      }),
      kpiCard({
        id: vid(7),
        slot: 3,
        measure: "Trough Month",
        label: "TROUGH MONTH",
        color: COLORS.sky,
        accent: COLORS.sky,
        alt: "The trough month is March.",
      }),
      kpiCard({
        id: vid(8),
        slot: 4,
        measure: "Peak to Trough Multiple",
        label: "PEAK / TROUGH",
        color: COLORS.sand,
        accent: COLORS.sand,
        precision: 1,
        alt: "July demand is 2.0 times March demand.",
      }),
      kpiCard({
        id: vid(9),
        slot: 5,
        measure: "Peak Cancellation Rate",
        label: "PEAK CANCEL RATE",
        color: COLORS.rose,
        accent: COLORS.rose,
        precision: 1,
        alt: "August has the highest cancellation rate at 41.6 percent.",
      }),
      comboChart({
        id: vid(10),
        rect: regionToRect(REGIONS.season),
        category: col("Month", "Month"),
        columns: ["City Avg Bookings per Month", "Resort Avg Bookings per Month"],
        lines: ["Avg Bookings per Month"],
        columnColors: [COLORS.coral, COLORS.teal],
        lineColors: [COLORS.sand],
        lineDashed: true,
        title: "Demand peaks in July and troughs in March",
        subtitle: "Average bookings per month · city, resort and total",
        categoryFontSize: 9,
        alt: "Combo chart of average bookings per month. City and Resort columns rise to a July peak; the total line peaks at 5,852 and bottoms at 2,936 in March.",
      }),
      lineChart({
        id: vid(11),
        rect: regionToRect(REGIONS.cancel),
        category: col("Month", "Month"),
        measures: ["Cancellation Rate", "City Cancellation Rate", "Resort Cancellation Rate"],
        seriesColors: [
          { measure: "Cancellation Rate", color: COLORS.sand, dashed: true },
          { measure: "City Cancellation Rate", color: COLORS.coral },
          { measure: "Resort Cancellation Rate", color: COLORS.teal },
        ],
        title: "Cancellations peak in August, not with demand",
        subtitle: "Cancellation rate · by month and hotel type",
        categoryFontSize: 9,
        alt: "Line chart of cancellation rate by month. The overall rate peaks at 41.6 percent in August and bottoms at 30.7 percent in March; City Hotel stays above Resort Hotel all year.",
      }),
      lineChart({
        id: vid(12),
        rect: regionToRect(REGIONS.adr),
        category: col("Month", "Month"),
        measures: ["ADR"],
        seriesColors: [{ measure: "ADR", color: COLORS.sky }],
        title: "ADR peaks in October after the demand peak",
        subtitle: "Average daily rate · all bookings",
        categoryFontSize: 8,
        alt: "Line chart of average daily rate by month. ADR rises through the year and peaks in October at 140.75, after the July demand peak.",
      }),
      table({
        id: vid(13),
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
        id: vid(14),
        rect: regionToRect(REGIONS.insights),
        heading: "What the data says",
        bullets: [
          "July averages 5,852 bookings; March only 2,936 — a 2.0× swing.",
          "Cancellations peak in August (41.6%) and bottom in March (30.7%).",
          "ADR peaks in October (140.75) after the demand peak — pricing and occupancy do not align.",
        ],
      }),
    ],
  };
}

export const seasonalityPage = {
  id: PAGE_ID,
  displayName: "Seasonality",
  build: buildSeasonality,
};
