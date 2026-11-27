import { PAGE_GRID, alignRect, regionToRect } from "../lib/grid.mjs";
import { COLORS, insightPanel, kpiCard, pageTitle } from "../lib/page-kit.mjs";
import {
  barChart,
  button,
  clusteredBarChart,
  clusteredColumnChart,
  col,
  meas,
  slicer,
  table,
} from "../lib/visuals.mjs";

const PAGE_ID = "d4a3b5e6f7c80990a182";
const REGIONS = {
  ...PAGE_GRID,
  leadrisk: [1, 5, 8, 9],
  volume: [8, 5, 13, 9],
  table: [1, 9, 7, 13],
  revenue: [7, 9, 10, 13],
  insights: [10, 9, 13, 13],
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

const vid = (n) => `d4${String(n).padStart(18, "0")}`;

export function buildLeadTime() {
  return {
    id: PAGE_ID,
    displayName: "Lead Time",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Booking horizon · all bookings",
        title: "Book 11–13 months ahead and 68% of bookings cancel",
        subtitle:
          "Days between booking entry and arrival · City Hotel reaches 77.6% in the 11–13 month band",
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
        measure: "Avg Lead Time",
        label: "AVERAGE LEAD · DAYS",
        color: COLORS.sky,
        accent: COLORS.sky,
        precision: 1,
        alt: "The average lead time is 104.5 days.",
      }),
      kpiCard({
        id: vid(6),
        slot: 2,
        measure: "Median Lead Time",
        label: "MEDIAN LEAD · DAYS",
        color: COLORS.ink,
        accent: COLORS.rule,
        precision: 0,
        alt: "The median lead time is 70 days.",
      }),
      kpiCard({
        id: vid(7),
        slot: 3,
        measure: "Share Booked Within 30 Days",
        label: "BOOKED WITHIN 30 DAYS",
        color: COLORS.muted,
        accent: COLORS.rule,
        precision: 1,
        alt: "32.1 percent of bookings are made within 30 days.",
      }),
      kpiCard({
        id: vid(8),
        slot: 4,
        measure: "Lead <=1 Month Cancellation Rate",
        label: "≤1 MONTH CANCEL RATE",
        color: COLORS.teal,
        accent: COLORS.teal,
        precision: 1,
        alt: "18.8 percent of bookings made within one month are canceled.",
      }),
      kpiCard({
        id: vid(9),
        slot: 5,
        measure: "Lead 11-13 Cancellation Rate",
        label: "11–13 MONTH CANCEL RATE",
        color: COLORS.coral,
        accent: COLORS.coral,
        precision: 1,
        alt: "67.6 percent of bookings made 11 to 13 months ahead are canceled.",
      }),
      clusteredBarChart({
        id: vid(10),
        rect: regionToRect(REGIONS.leadrisk),
        category: col("Lead Band", "Lead Band"),
        series: col("Hotel", "Hotel"),
        measure: "Cancellation Rate",
        title: "The risk curve is monotonic to 13 months",
        subtitle: "Cancellation rate · by lead band and hotel type",
        seriesColors: { "City Hotel": COLORS.coral, "Resort Hotel": COLORS.teal },
        labelPrecision: 1,
        alt: "Clustered bar chart of cancellation rate by lead band. City Hotel rises from 22.5 percent at one month to 77.6 percent at 11 to 13 months; Resort rises from 13.1 to 41.1 percent.",
      }),
      clusteredColumnChart({
        id: vid(11),
        rect: regionToRect(REGIONS.volume),
        category: col("Lead Band", "Lead Band"),
        series: col("Hotel", "Hotel"),
        measure: "Bookings",
        title: "Most bookings are made close in",
        subtitle: "Bookings · by lead band and hotel type",
        seriesColors: { "City Hotel": COLORS.coral, "Resort Hotel": COLORS.teal },
        showLabels: true,
        labelPrecision: 0,
        labelUnits: 1,
        alt: "Clustered column chart of bookings by lead band. More than 38,000 bookings are made within one month; the 11 to 13 month band holds 5,420.",
      }),
      table({
        id: vid(12),
        rect: regionToRect(REGIONS.table),
        fields: [
          col("Lead Band", "Lead Band"),
          meas("Bookings"),
          meas("Canceled Bookings"),
          meas("Cancellation Rate"),
          meas("Revenue at Risk"),
        ],
        title: "Lead-time evidence",
        subtitle: "Bookings, cancellations and revenue at risk",
        sortBy: col("Lead Band", "Lead Band"),
        sortDirection: "Ascending",
        showTotal: false,
        alt: "Table of lead bands with bookings, canceled bookings, cancellation rate and revenue at risk. Risk rises with lead time while volume concentrates in the short-lead bands.",
      }),
      barChart({
        id: vid(13),
        rect: regionToRect(REGIONS.revenue),
        category: col("Lead Band", "Lead Band"),
        measure: "Revenue at Risk",
        title: "Where the money is at risk",
        subtitle: "Revenue at risk · by lead band",
        color: COLORS.sand,
        sort: "value_desc",
        labelUnits: 1000000,
        labelPrecision: 1,
        alt: "Horizontal bar chart of revenue at risk by lead band. The 2 to 4 month and 5 to 7 month bands carry the largest absolute values; the long-lead bands are smaller but riskier.",
      }),
      insightPanel({
        id: vid(14),
        rect: regionToRect(REGIONS.insights),
        heading: "What the data says",
        bullets: [
          "32% of bookings are made within 30 days; they cancel at 18.8%.",
          "Bookings 11–13 months out cancel at 67.6% overall; City Hotel 77.6%.",
          "The curve is monotonic to 13 months, then flattens at 70.9% for 14+ months.",
        ],
      }),
    ],
  };
}

export const leadTimePage = {
  id: PAGE_ID,
  displayName: "Lead Time",
  build: buildLeadTime,
};
