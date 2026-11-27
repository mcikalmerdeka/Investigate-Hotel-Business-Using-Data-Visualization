import { PAGE_GRID, alignRect, regionToRect } from "../lib/grid.mjs";
import { COLORS, insightPanel, kpiCard, pageTitle } from "../lib/page-kit.mjs";
import {
  barChart,
  button,
  columnChart,
  col,
  meas,
  scatterChart,
  slicer,
  table,
} from "../lib/visuals.mjs";

const PAGE_ID = "e5b4c6f7a8d90101b293";
const REGIONS = {
  ...PAGE_GRID,
  scatter: [1, 5, 8, 10],
  table: [8, 5, 13, 10],
  special: [1, 10, 5, 13],
  customer: [5, 10, 9, 13],
  insights: [9, 10, 13, 13],
};

const FILTERS = regionToRect(REGIONS.filters);
const BACK_BUTTON = alignRect(FILTERS, {
  width: 120,
  height: 40,
  x: FILTERS.x,
  y: FILTERS.y + 52,
});
const HOTEL_SLICER = alignRect(FILTERS, {
  width: 150,
  height: 78,
  x: FILTERS.x + 136,
  y: FILTERS.y + 12,
});
const YEAR_SLICER = alignRect(FILTERS, {
  width: 116,
  height: 78,
  x: FILTERS.x + 136 + 150 + 12,
  y: FILTERS.y + 12,
});
const SEGMENT_SLICER = alignRect(FILTERS, {
  width: 150,
  height: 78,
  x: FILTERS.x + 136 + 150 + 12 + 116 + 12,
  y: FILTERS.y + 12,
});

const vid = (n) => `e5${String(n).padStart(18, "0")}`;

export function buildRiskSegments() {
  return {
    id: PAGE_ID,
    displayName: "Risk Segments",
    visuals: [
      pageTitle({
        id: vid(1),
        kicker: "Who cancels · all bookings",
        title: "Groups cancel 61% of the time; direct bookings just 16%",
        subtitle:
          "Market, customer and behavioural risk · bubble size shows revenue at risk",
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
      slicer({
        id: vid(5),
        rect: SEGMENT_SLICER,
        table: "Market Segment",
        column: "Market Segment",
        header: "Segment",
        alt: "Filter the page by market segment.",
      }),
      kpiCard({
        id: vid(6),
        slot: 1,
        measure: "Groups Cancellation Rate",
        label: "GROUPS CANCEL RATE",
        color: COLORS.coral,
        accent: COLORS.coral,
        precision: 1,
        alt: "Groups cancel 61.2 percent of the time.",
      }),
      kpiCard({
        id: vid(7),
        slot: 2,
        measure: "Direct Cancellation Rate",
        label: "DIRECT CANCEL RATE",
        color: COLORS.teal,
        accent: COLORS.teal,
        precision: 1,
        alt: "Direct bookings cancel 15.5 percent of the time.",
      }),
      kpiCard({
        id: vid(8),
        slot: 3,
        measure: "Zero Request Cancellation Rate",
        label: "ZERO SPECIAL REQUESTS",
        color: COLORS.rose,
        accent: COLORS.rose,
        precision: 1,
        alt: "Bookings with no special requests cancel 48.0 percent of the time.",
      }),
      kpiCard({
        id: vid(9),
        slot: 4,
        measure: "Repeat Guest Cancellation Rate",
        label: "REPEAT GUESTS",
        color: COLORS.teal,
        accent: COLORS.teal,
        precision: 1,
        alt: "Repeat guests cancel 15.7 percent of the time.",
      }),
      kpiCard({
        id: vid(10),
        slot: 5,
        measure: "Non Refund Cancellation Rate",
        label: "NON REFUND · DATA FLAG",
        color: COLORS.rose,
        accent: COLORS.rose,
        precision: 1,
        alt: "Non Refund deposits show a 99.4 percent cancellation rate, flagged as a policy or data artefact.",
      }),
      scatterChart({
        id: vid(11),
        rect: regionToRect(REGIONS.scatter),
        category: col("Market Segment", "Market Segment"),
        xMeasure: "Bookings",
        yMeasure: "Cancellation Rate",
        sizeMeasure: "Revenue at Risk",
        title: "High volume, high risk: Groups",
        subtitle: "Top 5 segments by bookings · bubble size = revenue at risk",
        pointColor: COLORS.coral,
        topN: {
          entityTable: "Market Segment",
          entityColumn: "Market Segment",
          aggregateTable: "Bookings",
          aggregateColumn: "booking_count",
          aggregateFunction: 0,
          n: 5,
        },
        alt: "Scatter chart of the five largest market segments. Groups is high on cancellation rate and mid-sized on bookings; Online TA is the largest bubble; Direct sits low on risk.",
      }),
      table({
        id: vid(12),
        rect: regionToRect(REGIONS.table),
        fields: [
          col("Market Segment", "Market Segment"),
          meas("Bookings"),
          meas("Segment Share of Bookings"),
          meas("Cancellation Rate"),
          meas("Revenue at Risk"),
          meas("Segment Revenue at Risk Share"),
        ],
        title: "Segment evidence",
        subtitle: "Volume, share and revenue at risk",
        sortBy: meas("Bookings"),
        sortDirection: "Descending",
        alt: "Table of market segments with bookings, share of bookings, cancellation rate, revenue at risk and share of revenue at risk. Online TA is the largest; Groups has the highest rate.",
      }),
      columnChart({
        id: vid(13),
        rect: regionToRect(REGIONS.special),
        category: col("Bookings", "Special Requests Band"),
        measure: "Cancellation Rate",
        title: "Fewer requests, higher risk",
        subtitle: "Cancellation rate · by special-request count",
        color: COLORS.coral,
        sort: "natural",
        labelPrecision: 1,
        alt: "Column chart of cancellation rate by special-request count. Bookings with zero requests cancel at 48.0 percent; one or more requests drop to about 22 percent.",
      }),
      barChart({
        id: vid(14),
        rect: regionToRect(REGIONS.customer),
        category: col("Customer Type", "Customer Type"),
        measure: "Cancellation Rate",
        title: "Personal bookings cancel most",
        subtitle: "Cancellation rate · by customer type",
        color: COLORS.coral,
        sort: "value_desc",
        labelPrecision: 1,
        alt: "Horizontal bar chart of cancellation rate by customer type. Personal leads at 41.0 percent; Business is lowest at 10.2 percent.",
      }),
      insightPanel({
        id: vid(15),
        rect: regionToRect(REGIONS.insights),
        heading: "What the data says",
        bullets: [
          "Groups cancel 61.2% on 16.7% of bookings — the highest-volume risk segment.",
          "Direct bookings cancel 15.5%; repeat guests 15.7% — loyalty is protective.",
          "Non Refund deposits cancel 99.4% (14,587 bookings) — investigate the policy/data artefact.",
          "Zero special requests: 48.0% cancellation vs 22.1% with one or more.",
        ],
      }),
    ],
  };
}

export const riskSegmentsPage = {
  id: PAGE_ID,
  displayName: "Risk Segments",
  build: buildRiskSegments,
};
