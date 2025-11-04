import { NextRequest, NextResponse } from "next/server";
import { createOrderRecord } from "@/lib/orderStore";
import type { OrderPayload } from "@/lib/types";

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as OrderPayload;

  if (!payload.tableId || !Array.isArray(payload.items) || payload.items.length === 0) {
    return NextResponse.json(
      { message: "注文情報が不足しています。" },
      { status: 400 },
    );
  }

  const order = createOrderRecord(payload);

  return NextResponse.json(
    {
      orderId: order.orderId,
      status: "pending",
    },
    { status: 201 },
  );
}
