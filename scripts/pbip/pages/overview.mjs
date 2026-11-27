import { PAGE_GRID, alignRect, regionToRect } from "../lib/grid.mjs";
import { COLORS, insightPanel, kpiCard, navRail, pageTitle } from "../lib/page-kit.mjs";
import {
  barChart,
  button,
  clusteredBarChart,
  col,
  comboChart,
  slicer,
} from "../lib/visuals.mjs";

const PAGE_ID = "a1f0e2d3c4b5a6978879";
const REGIONS = {
  ...PAGE_GRID,
  trend: [1, 5, 8, 10],
  leadrisk: [8, 5, 13, 10],
  segments: [1, 10, 6, 13],
  insights: [6, 10, 10, 13],
  nav: [10, 10, 13, 13],
};

const FILTERS = regionToRect(REGIONS.filters);
const HOTEL_SLICER = alignRect(FILTERS, {
  width: 176,
  height: 78,
  x: FILTERS.x,
  y: FILTERS.y + 12,
});
const YEAR_SLICER = alignRect(FILTERS, {
  width: 144,
  height: 78,
  x: FILTERS.x + 176 + 16,
  y: FILTERS.y + 12,
});
const RESET_BUTTON = alignRect(FILTERS, {
  width: 150,
  height: 40,
  x: FILTERS.x + 176 + 16 + 144 + 16,
  y: FILTERS.y + 52,
});
const NAV = regionToRect(REGIONS.nav);

const vid = (n) => `a1${String(n).padStart(18, "0")}`;

export function buildOverview() {
  return {
    id: PAGE_ID,
    displayName: "Overview",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Hotel performance · 2017–2019",
        title: "37% of bookings never arrive — 16.7M in room value at risk",
        subtitle:
          "118,564 bookings · estimated room revenue = ADR × nights · source currency unspecified",
      }),
      slicer({
        id: vid(2),
        rect: HOTEL_SLICER,
        table: "Hotel",
        column: "Hotel",
        header: "Hotel",
        alt: "Filter the page by hotel type.",
      }),
      slicer({
        id: vid(3),
        rect: YEAR_SLICER,
        table: "Year",
        column: "Year",
        header: "Year",
        alt: "Filter the page by arrival year.",
      }),
      button({
        id: vid(4),
        rect: RESET_BUTTON,
        label: "Reset filters",
        action: "ClearAllSlicers",
        primary: true,
        alt: "Clear the hotel and year filters and return to the full-period view.",
      }),
      kpiCard({
        id: vid(5),
        slot: 1,
        measure: "Bookings",
        label: "TOTAL BOOKINGS",
        color: COLORS.teal,
        accent: COLORS.teal,
        displayUnits: 1,
        precision: 0,
        alt: "The analysis base contains 118,564 bookings.",
      }),
      kpiCard({
        id: vid(6),
        slot: 2,
        measure: "Cancellation Rate",
        label: "CANCELLATION RATE",
        color: COLORS.coral,
        accent: COLORS.coral,
        displayUnits: 1,
        precision: 1,
        alt: "37.3 percent of bookings are canceled.",
      }),
      kpiCard({
        id: vid(7),
        slot: 3,
        measure: "Canceled Bookings",
        label: "CANCELED BOOKINGS",
        color: COLORS.rose,
        accent: COLORS.rose,
        displayUnits: 1,
        precision: 0,
        alt: "44,176 bookings are canceled.",
      }),
      kpiCard({
        id: vid(8),
        slot: 4,
        measure: "Revenue at Risk",
        label: "REVENUE AT RISK · 39.2%",
        color: COLORS.sand,
        accent: COLORS.sand,
        displayUnits: 1000000,
        precision: 1,
        alt: "16.7 million in estimated room value is at risk, 39.2 percent of the total.",
      }),
      kpiCard({
        id: vid(9),
        slot: 5,
        measure: "ADR",
        label: "AVERAGE DAILY RATE",
        color: COLORS.sky,
        accent: COLORS.sky,
        displayUnits: 1,
        precision: 2,
        alt: "The average daily rate is 102.52.",
      }),
      comboChart({
        id: vid(10),
        rect: regionToRect(REGIONS.trend),
        category: col("Month", "Month"),
        columns: ["City Avg Bookings per Month", "Resort Avg Bookings per Month"],
        lines: ["Avg Bookings per Month"],
        columnColors: [COLORS.coral, COLORS.teal],
        lineColors: [COLORS.sand],
        lineDashed: true,
        title: "Monthly demand — July peaks at 5,852 average bookings",
        subtitle: "Average bookings per month · city, resort and total",
        categoryFontSize: 9,
        alt: "Combo chart of average bookings per month by hotel type with a total line. Demand peaks in July at 5,852 and troughs in March at 2,936; City Hotel is consistently higher.",
      }),
      clusteredBarChart({
        id: vid(11),
        rect: regionToRect(REGIONS.leadrisk),
        category: col("Lead Band", "Lead Band"),
        series: col("Hotel", "Hotel"),
        measure: "Cancellation Rate",
        title: "Cancellation risk rises with lead time",
        subtitle: "Cancellation rate · by lead band and hotel type",
        seriesColors: { "City Hotel": COLORS.coral, "Resort Hotel": COLORS.teal },
        labelPrecision: 1,
        alt: "Clustered bar chart of cancellation rate by lead-time band and hotel type. Risk rises from under 20 percent at one month to 68 percent at 11 to 13 months.",
      }),
      barChart({
        id: vid(12),
        rect: regionToRect(REGIONS.segments),
        category: col("Market Segment", "Market Segment"),
        measure: "Cancellation Rate",
        title: "Groups are the riskiest segment",
        subtitle: "Cancellation rate · all bookings",
        color: COLORS.coral,
        sort: "value_desc",
        labelPrecision: 1,
        topN: {
          entityTable: "Market Segment",
          entityColumn: "Market Segment",
          aggregateTable: "Bookings",
          aggregateColumn: "booking_count",
          aggregateFunction: 0,
          n: 5,
        },
        alt: "Horizontal bar chart of cancellation rate for the five largest market segments. Groups leads at 61.2 percent; Direct is lowest at 15.5 percent.",
      }),
      insightPanel({
        id: vid(13),
        rect: regionToRect(REGIONS.insights),
        heading: "What the data says",
        bullets: [
          "37.3% of bookings cancel; 16.7M of 42.7M estimated room value is at risk.",
          "City Hotel cancels at 41.9% vs 28.0% at Resort Hotel.",
          "Bookings made 11–13 months ahead cancel at 67.6%.",
        ],
      }),
      ...navRail({
        idBase: "a9",
        rect: NAV,
        items: [
          {
            label: "Seasonality →",
            target: "b2e1f3c4d5a697887960",
            alt: "Go to the Seasonality page.",
            primary: true,
          },
          {
            label: "Stay Duration →",
            target: "c3f2a4d5e6b798809071",
            alt: "Go to the Stay Duration page.",
          },
          {
            label: "Lead Time →",
            target: "d4a3b5e6f7c80990a182",
            alt: "Go to the Lead Time page.",
          },
          {
            label: "Risk Segments →",
            target: "e5b4c6f7a8d90101b293",
            alt: "Go to the Risk Segments page.",
          },
          {
            label: "Data & Method →",
            target: "f6c5d7a8b9e01212c304",
            alt: "Go to the Data and Method page.",
          },
        ],
      }),
    ],
  };
}

export const overviewPage = {
  id: PAGE_ID,
  displayName: "Overview",
  build: buildOverview,
};
