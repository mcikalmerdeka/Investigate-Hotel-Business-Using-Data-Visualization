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

const PAGE_ID = "c3f2a4d5e6b798809071";
const REGIONS = {
  ...PAGE_GRID,
  stayrisk: [1, 5, 8, 9],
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

const vid = (n) => `c3${String(n).padStart(18, "0")}`;

export function buildStayDuration() {
  return {
    id: PAGE_ID,
    displayName: "Stay Duration",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Length of stay · all bookings",
        title: "Stays of 15+ nights cancel 56% of the time — City Hotel reaches 77%",
        subtitle:
          "Cancellation rate by length of stay · 96% of bookings are one week or shorter",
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
        measure: "Avg Stay",
        label: "AVERAGE STAY · NIGHTS",
        color: COLORS.sky,
        accent: COLORS.sky,
        precision: 1,
        alt: "The average stay is 3.4 nights.",
      }),
      kpiCard({
        id: vid(6),
        slot: 2,
        measure: "Median Stay",
        label: "MEDIAN STAY · NIGHTS",
        color: COLORS.ink,
        accent: COLORS.rule,
        precision: 0,
        alt: "The median stay is 3 nights.",
      }),
      kpiCard({
        id: vid(7),
        slot: 3,
        measure: "Share Stays 15+ Nights",
        label: "SHARE OF 15+ NIGHT STAYS",
        color: COLORS.muted,
        accent: COLORS.rule,
        precision: 1,
        alt: "0.4 percent of bookings stay 15 nights or more.",
      }),
      kpiCard({
        id: vid(8),
        slot: 4,
        measure: "Long Stay Cancellation Rate",
        label: "15+ NIGHT CANCEL RATE",
        color: COLORS.coral,
        accent: COLORS.coral,
        precision: 1,
        alt: "56.4 percent of 15-plus night stays are canceled.",
      }),
      kpiCard({
        id: vid(9),
        slot: 5,
        measure: "City Long Stay Cancellation Rate",
        label: "CITY HOTEL · 15+ NIGHTS",
        color: COLORS.rose,
        accent: COLORS.rose,
        precision: 1,
        alt: "77.0 percent of 15-plus night City Hotel stays are canceled.",
      }),
      clusteredBarChart({
        id: vid(10),
        rect: regionToRect(REGIONS.stayrisk),
        category: col("Stay Band", "Stay Band"),
        series: col("Hotel", "Hotel"),
        measure: "Cancellation Rate",
        title: "Risk rises with stay length — sharply for City Hotel",
        subtitle: "Cancellation rate · by stay band and hotel type · 15+ nights combined: City 77.0%",
        seriesColors: { "City Hotel": COLORS.coral, "Resort Hotel": COLORS.teal },
        labelPrecision: 1,
        alt: "Clustered bar chart of cancellation rate by stay band. City Hotel rises from 41.7 percent at seven nights or less to 77.0 percent at 15-plus nights; Resort rises from 27.8 to 45.1 percent.",
      }),
      clusteredColumnChart({
        id: vid(11),
        rect: regionToRect(REGIONS.volume),
        category: col("Stay Band", "Stay Band"),
        series: col("Hotel", "Hotel"),
        measure: "Bookings",
        title: "The long-stay tail is tiny",
        subtitle: "Bookings · by stay band and hotel type",
        seriesColors: { "City Hotel": COLORS.coral, "Resort Hotel": COLORS.teal },
        showLabels: true,
        labelPrecision: 0,
        labelUnits: 1,
        alt: "Clustered column chart of bookings by stay band. More than 113,000 of 118,564 bookings are one week or shorter; only 429 are 15 nights or longer.",
      }),
      table({
        id: vid(12),
        rect: regionToRect(REGIONS.table),
        fields: [
          col("Stay Band", "Stay Band"),
          meas("Bookings"),
          meas("Canceled Bookings"),
          meas("Cancellation Rate"),
          meas("Revenue at Risk"),
        ],
        title: "Stay-length evidence",
        subtitle: "Bookings, cancellations and revenue at risk",
        sortBy: col("Stay Band", "Stay Band"),
        sortDirection: "Ascending",
        alt: "Table of stay bands with bookings, canceled bookings, cancellation rate and revenue at risk. The 15-plus night bands carry high rates but small volume.",
      }),
      barChart({
        id: vid(13),
        rect: regionToRect(REGIONS.revenue),
        category: col("Stay Band", "Stay Band"),
        measure: "Revenue at Risk",
        title: "Where the money is at risk",
        subtitle: "Revenue at risk · by stay band",
        color: COLORS.sand,
        sort: "value_desc",
        labelUnits: 1000000,
        labelPrecision: 1,
        alt: "Horizontal bar chart of revenue at risk by stay band. The one-week-or-shorter band carries almost all of the 16.7 million at risk.",
      }),
      insightPanel({
        id: vid(14),
        rect: regionToRect(REGIONS.insights),
        heading: "What the data says",
        bullets: [
          "Only 429 bookings stay 15+ nights; the sample is small but the risk is large.",
          "City Hotel: 41.7% cancellation at ≤1 week, 77.0% at 15+ nights.",
          "Resort: 27.8% at ≤1 week, 45.1% at 15+ nights — the effect is smaller.",
        ],
      }),
    ],
  };
}

export const stayDurationPage = {
  id: PAGE_ID,
  displayName: "Stay Duration",
  build: buildStayDuration,
};
