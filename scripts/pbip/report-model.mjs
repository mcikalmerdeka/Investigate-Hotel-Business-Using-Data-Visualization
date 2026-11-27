import { dataMethodPage } from "./pages/data-method.mjs";
import { leadTimePage } from "./pages/lead-time.mjs";
import { overviewPage } from "./pages/overview.mjs";
import { riskSegmentsPage } from "./pages/risk-segments.mjs";
import { seasonalityPage } from "./pages/seasonality.mjs";
import { stayDurationPage } from "./pages/stay-duration.mjs";

export const pageOrder = [
  overviewPage,
  seasonalityPage,
  stayDurationPage,
  leadTimePage,
  riskSegmentsPage,
  dataMethodPage,
];

export const activePageId = overviewPage.id;
