import { NextRequest, NextResponse } from "next/server";
import { computeOrderStatus, getOrderRecord } from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;

  const order = getOrderRecord(orderId);
  if (!order) {
    return NextResponse.json(
      { message: "注文が見つかりません。", orderId },
      { status: 404 },
    );
  }

  const statusPayload = computeOrderStatus(order);
  return NextResponse.json(statusPayload);
}
