import { OrderPayload } from "./types";

type OrderRecord = {
  orderId: string;
  payload: OrderPayload;
  createdAt: number;
};

const ordersStore = new Map<string, OrderRecord>();

const statusTimeline = [
  { threshold: 0, status: "pending" as const, eta: 12 },
  { threshold: 20 * 1000, status: "accepted" as const, eta: 10 },
  { threshold: 60 * 1000, status: "preparing" as const, eta: 6 },
  { threshold: 120 * 1000, status: "ready" as const, eta: 2 },
  { threshold: 180 * 1000, status: "served" as const, eta: 0 },
  { threshold: 240 * 1000, status: "completed" as const, eta: 0 },
];

export const createOrderRecord = (payload: OrderPayload) => {
  const orderId = `ORD-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const record: OrderRecord = {
    orderId,
    payload,
    createdAt: Date.now(),
  };

  ordersStore.set(orderId, record);
  return record;
};

export const getOrderRecord = (orderId: string) => ordersStore.get(orderId);

export const computeOrderStatus = (record: OrderRecord) => {
  const elapsed = Date.now() - record.createdAt;
  const current =
    [...statusTimeline]
      .reverse()
      .find((entry) => elapsed >= entry.threshold) ?? statusTimeline[0];

  return {
    orderId: record.orderId,
    status: current.status,
    estimatedMinutes: current.eta,
  };
};
