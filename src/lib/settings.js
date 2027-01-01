import { createContext, useContext } from "react";

export const photoLimitMB = 5;
export const Platform = createContext({ photoLimitMB });
export const usePlatform = () => useContext(Platform);

export const windows = {
  Proposed: "proposalHours", Accepted: "depositHours",
  EscrowFunded: "shippingHours", InInspection: "inspectionHours",
};

export function startStage(deal, settings) {
  const hours = settings[windows[deal.state]];
  if (hours == null) return deal;
  const start = deal.history?.at(-1)?.at ?? deal.created;
  const cutoff = new Date(Date.parse(start) + hours * 3600000).toISOString();
  return { ...deal, deadlines: { ...deal.deadlines, [deal.state]: cutoff } };
}
