import { PAGE_GRID, regionToRect } from "./grid.mjs";
import { button, card, textbox } from "./visuals.mjs";

export const COLORS = {
  ink: "#F4EDE4",
  muted: "#A8BDB8",
  rule: "#244855",
  paper: "#0B1F2A",
  card: "#12303E",
  cardAlt: "#0F2834",
  coral: "#E76F51",
  teal: "#2A9D8F",
  sand: "#E9C46A",
  sky: "#8ECAE6",
  rose: "#EF476F",
  neutral: "#6C8A8A",
};

export function pageTitle({ id, kicker, title, subtitle }) {
  const blocks = [];
  if (kicker) {
    blocks.push({
      text: kicker.toUpperCase(),
      fontFamily: "Segoe UI Semibold",
      size: 9,
      color: COLORS.muted,
    });
    blocks.push({ text: " ", size: 4, color: COLORS.muted });
  }
  blocks.push({
    text: title,
    fontFamily: "Georgia",
    size: 30,
    color: COLORS.ink,
  });
  if (subtitle) {
    blocks.push({ text: " ", size: 4, color: COLORS.muted });
    blocks.push({
      text: subtitle,
      fontFamily: "Segoe UI",
      size: 12,
      color: COLORS.muted,
    });
  }
  return textbox({
    id,
    rect: regionToRect(PAGE_GRID.header),
    blocks,
    alt: `${title}. ${subtitle ?? ""}`,
  });
}

export function kpiCard({
  id,
  slot,
  measure,
  label,
  color = COLORS.ink,
  displayUnits = null,
  precision = null,
  accent = null,
  alt,
}) {
  return card({
    id,
    rect: regionToRect(PAGE_GRID.kpis, { slot, of: 5 }),
    measure,
    label,
    valueColor: color,
    displayUnits,
    precision,
    accent,
    alt,
  });
}

export function navRail({ idBase, rect, items }) {
  const gap = 9;
  const height = 40;
  return items.map((item, index) =>
    button({
      id: `${idBase}${String(index + 1).padStart(18, "0")}`,
      rect: {
        x: rect.x,
        y: rect.y + index * (height + gap),
        width: rect.width,
        height,
      },
      label: item.label,
      action: "PageNavigation",
      target: item.target,
      primary: item.primary ?? false,
      alt: item.alt,
    }),
  );
}

export function insightPanel({ id, rect, heading, bullets, alt }) {
  const blocks = [
    {
      text: heading,
      fontFamily: "Georgia",
      size: 15,
      color: COLORS.ink,
    },
    { text: " ", size: 5, color: COLORS.ink },
    ...bullets.flatMap((bullet) => [
      { text: `• ${bullet}`, size: 11, color: COLORS.ink },
      { text: " ", size: 3, color: COLORS.ink },
    ]),
  ];
  return textbox({
    id,
    rect,
    blocks,
    card: true,
    alt: alt ?? `${heading}. ${bullets.join(" ")}`,
  });
}
