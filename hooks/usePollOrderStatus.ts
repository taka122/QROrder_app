"use client";

import { useEffect, useRef, useState } from "react";
import type { OrderStatusResponse } from "@/lib/types";

type UsePollOrderStatusResult = {
  data: OrderStatusResponse | null;
  error: string | null;
  isLoading: boolean;
};

const usePollOrderStatus = (
  orderId: string,
  intervalMs = 5_000,
): UsePollOrderStatusResult => {
  const [data, setData] = useState<OrderStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!orderId) return undefined;

    let isCancelled = false;

    const poll = async () => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`ステータス取得に失敗しました (${response.status})`);
        }

        const result = (await response.json()) as OrderStatusResponse;
        if (isCancelled) return;
        setData(result);
        setError(null);
      } catch (err) {
        if (isCancelled || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "ステータス取得に失敗しました。");
      } finally {
        if (isCancelled) return;
        setIsLoading(false);
        timerRef.current = setTimeout(poll, intervalMs);
      }
    };

    setIsLoading(true);
    poll();

    return () => {
      isCancelled = true;
      controllerRef.current?.abort();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [orderId, intervalMs]);

  return { data, error, isLoading };
};

export default usePollOrderStatus;
