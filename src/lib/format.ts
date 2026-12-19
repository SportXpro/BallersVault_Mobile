import type { Category, MilestoneKind, RequestStatus } from "./types";

const SCALE = 10_000_000n; // USDC has 7 decimals on Stellar

export function formatUsdc(stroops: string): string {
  const v = BigInt(stroops);
  const cents = (v * 100n + SCALE / 2n) / SCALE;
  const dollars = (cents / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${dollars}.${(cents % 100n).toString().padStart(2, "0")}`;
}

export function percent(part: string, whole: string): number {
  const w = BigInt(whole);
  return w <= 0n ? 0 : Math.min(100, Number((BigInt(part) * 100n) / w));
}

export const shortAddress = (a: string) => (a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);

export const CATEGORY_LABELS: Record<Category, string> = {
  equipment: "Equipment",
  training: "Training",
  travel: "Travel",
  trial: "Trials",
  medical: "Medical",
  education: "Education",
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  awaiting_invoice: "Awaiting supplier invoice",
  awaiting_approval: "Awaiting verifier approval",
  approved: "Approved, in dispute window",
  disputed: "Disputed",
  released: "Paid to supplier",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const MILESTONE_LABELS: Record<MilestoneKind, string> = {
  training_block: "Completed a training block",
  tournament: "Played in a recognised tournament",
  professional_trial: "Attended a professional trial",
  scouting_assessment: "Received a scouting assessment",
};
