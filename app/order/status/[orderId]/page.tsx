"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import usePollOrderStatus from "@/hooks/usePollOrderStatus";
import { formatCurrency } from "@/lib/utils";

const STATUS_LABELS: Record<
  string,
  { title: string; description: string }
> = {
  pending: { title: "受付中", description: "注文を受け取りました。" },
  accepted: { title: "確認済み", description: "スタッフが注文内容を確認中です。" },
  preparing: { title: "調理中", description: "キッチンで調理が開始されました。" },
  ready: { title: "提供準備完了", description: "スタッフがテーブルへ向かいます。" },
  served: { title: "提供済み", description: "商品をお受け取りください。" },
  completed: { title: "完了", description: "ご利用ありがとうございました。" },
};

const statusOrder = ["pending", "accepted", "preparing", "ready", "served", "completed"];

const OrderStatusPage = ({
  params,
}: {
  params: { orderId: string };
}) => {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("table") ?? "";
  const { data, error, isLoading } = usePollOrderStatus(params.orderId);
  const currentStatus = data?.status ?? "pending";
  const statusInfo = STATUS_LABELS[currentStatus] ?? STATUS_LABELS.pending;
  const totalParam = Number(searchParams.get("total") ?? "0");
  const orderTotal = Number.isFinite(totalParam) ? totalParam : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-zinc-500">
          Order #{params.orderId}
        </p>
        <h1 className="text-2xl font-semibold text-zinc-900">{statusInfo.title}</h1>
        <p className="text-sm text-zinc-600">{statusInfo.description}</p>
        {data?.estimatedMinutes && (
          <p className="text-sm text-zinc-500">
            推定提供時間: 約{data.estimatedMinutes}分
          </p>
        )}
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {isLoading && !data && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-600">
          注文状況を取得しています...
        </p>
      )}

      <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">進捗</h2>
        <ol className="space-y-3">
          {statusOrder.map((status) => {
            const isCompleted =
              statusOrder.indexOf(status) <= statusOrder.indexOf(currentStatus);
            const info = STATUS_LABELS[status];
            return (
              <li
                key={status}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-zinc-200 text-zinc-500"
                }`}
                aria-current={currentStatus === status ? "step" : undefined}
              >
                <span className="mt-1 inline-flex h-3 w-3 flex-shrink-0 rounded-full bg-current" />
                <div>
                  <p className="font-medium">{info?.title ?? status}</p>
                  <p className="text-xs text-inherit">{info?.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">ご注文の概要</h2>
        <div className="mt-2 flex justify-between text-sm text-zinc-600">
          <span>合計金額</span>
          <span>{formatCurrency(orderTotal)}</span>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          ※ 表示金額は注文送信時のカート情報です。スタッフが内容を確認します。
        </p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="flex-1 rounded-full border border-zinc-900 px-4 py-3 text-center text-base font-semibold text-zinc-900 transition hover:bg-zinc-100"
        >
          トップに戻る
        </Link>
        <Link
          href={
            tableId ? `/order/menu?table=${encodeURIComponent(tableId)}` : "/order/cart"
          }
          className="flex-1 rounded-full bg-zinc-900 px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-zinc-700"
        >
          追加で注文する
        </Link>
      </div>
    </div>
  );
};

export default OrderStatusPage;
