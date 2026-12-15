export const ROLES = ["Batsman", "Bowler", "All-rounder", "Wicketkeeper", "None"];
export const ROLE_ICON = { Batsman: "🏏", Bowler: "🎯", "All-rounder": "⚡", Wicketkeeper: "🧤", None: "👤" };
export const CURRENCY = "pts"; // change to "₹" if you auction in rupees
export const fmt = (n) => `${Number(n || 0).toLocaleString("en-IN")} ${CURRENCY}`;
export const fmtBase = (n) => (Number(n) > 0 ? fmt(n) : "No base price");

export const THEMES = [
  { id: "dark", label: "Dark", icon: "🌙" },
  { id: "light", label: "Light", icon: "☀️" },
];
