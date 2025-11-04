"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";

const CheckoutPage = () => {
  const router = useRouter();
  const {
    items,
    subtotal,
    tableId,
    calculateItemTotal,
    clearCart,
    totalItems,
  } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const vat = useMemo(() => Math.round(subtotal * 0.1), [subtotal]);
  const total = subtotal + vat;

  if (!tableId) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-900">注文手続き</h1>
        <p className="text-sm text-zinc-600">
          テーブル番号が未設定です。トップページからQRコードを読み取ってください。
        </p>
        <Link
          href="/"
          className="inline-flex rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
        >
          トップに戻る
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-900">注文手続き</h1>
        <p className="text-sm text-zinc-600">
          カートが空です。メニューから商品を追加してください。
        </p>
        <Link
          href={`/order/menu?table=${encodeURIComponent(tableId)}`}
          className="inline-flex rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
        >
          メニューに戻る
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // ユーザ入力はバックエンドでのサニタイズ/検証が必要です。
        body: JSON.stringify({
          tableId,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: calculateItemTotal(item) / item.quantity,
            qty: item.quantity,
            options: item.selectedOptions,
          })),
          total,
          customer: {
            name: customerName || undefined,
            phone: customerPhone || undefined,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`注文送信に失敗しました (${response.status})`);
      }

      const data = (await response.json()) as { orderId: string };
      clearCart();
      router.push(
        `/order/status/${data.orderId}?table=${encodeURIComponent(
          tableId,
        )}&total=${total}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-zinc-500">
          Table {tableId}
        </p>
        <h1 className="text-2xl font-semibold text-zinc-900">注文手続き</h1>
        <p className="text-sm text-zinc-600">
          合計{totalItems}件の商品を注文します。内容を確認して送信してください。
        </p>
      </div>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">注文内容</h2>
        <ul className="space-y-3 text-sm text-zinc-600">
          {items.map((item) => (
            <li key={item.cartItemId} className="flex justify-between">
              <div>
                <span className="font-medium text-zinc-800">{item.name}</span>
                <span className="ml-2 text-xs text-zinc-500">
                  ×{item.quantity}
                </span>
                {item.selectedOptions?.length ? (
                  <ul className="mt-1 space-y-1 text-xs text-zinc-500">
                    {item.selectedOptions.map((option) => (
                      <li key={`${option.optionId}-${option.valueId}`}>
                        {option.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <span className="font-semibold text-zinc-900">
                {formatCurrency(calculateItemTotal(item))}
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-dashed border-zinc-200 pt-3 text-sm text-zinc-600">
          <div className="flex justify-between">
            <span>商品小計</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>消費税（10%）</span>
            <span>{formatCurrency(vat)}</span>
          </div>
          <div className="mt-2 flex justify-between text-base font-semibold text-zinc-900">
            <span>合計</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">ご連絡先（任意）</h2>
        <div className="space-y-2">
          <label className="flex flex-col text-sm text-zinc-700">
            お名前
            <input
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="mt-1 rounded-lg border border-zinc-200 px-3 py-2 focus:border-zinc-900 focus:outline-none"
              placeholder="例: 山田 太郎"
            />
          </label>
          <label className="flex flex-col text-sm text-zinc-700">
            電話番号
            <input
              type="tel"
              inputMode="tel"
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              className="mt-1 rounded-lg border border-zinc-200 px-3 py-2 focus:border-zinc-900 focus:outline-none"
              placeholder="連絡が必要な場合のみ"
            />
          </label>
        </div>
        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-emerald-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {isSubmitting ? "送信中..." : "注文を送信"}
        </button>
      </form>
    </div>
  );
};

export default CheckoutPage;
