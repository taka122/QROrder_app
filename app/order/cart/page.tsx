"use client";

import Link from "next/link";
import { useMemo } from "react";
import QuantityStepper from "@/components/QuantityStepper";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";

const CartPage = () => {
  const { items, subtotal, tableId, calculateItemTotal, updateQuantity, removeItem } =
    useCart();

  const isEmpty = items.length === 0;
  const vat = useMemo(() => Math.round(subtotal * 0.1), [subtotal]);
  const total = subtotal + vat;

  if (isEmpty) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-zinc-900">カート</h1>
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-zinc-600">
            カートは空です。メニューから注文したい商品を追加してください。
          </p>
          <Link
            href={tableId ? `/order/menu?table=${encodeURIComponent(tableId)}` : "/"}
            className="mt-4 inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            メニューに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">
          Table {tableId ?? "未設定"}
        </p>
        <h1 className="text-2xl font-semibold text-zinc-900">カート</h1>
      </div>
      <section className="space-y-4">
        {items.map((item) => (
          <article
            key={item.cartItemId}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">{item.name}</h2>
                {item.selectedOptions?.length ? (
                  <ul className="mt-1 space-y-1 text-xs text-zinc-500">
                    {item.selectedOptions.map((option) => (
                      <li key={`${option.optionId}-${option.valueId}`}>{option.label}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-zinc-500">
                    オプションは追加されていません。
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.cartItemId)}
                className="text-xs font-medium text-rose-500"
                aria-label={`${item.name}をカートから削除`}
              >
                削除
              </button>
            </div>
            <div className="flex items-center justify-between">
              <QuantityStepper
                value={item.quantity}
                onChange={(quantity) => updateQuantity(item.cartItemId, quantity)}
                aria-label={`${item.name}の数量`}
              />
              <div className="text-right">
                <p className="text-xs text-zinc-500">小計</p>
                <p className="text-base font-semibold text-zinc-900">
                  {formatCurrency(calculateItemTotal(item))}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex justify-between text-sm text-zinc-600">
          <span>商品小計</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-zinc-600">
          <span>消費税（10%）</span>
          <span>{formatCurrency(vat)}</span>
        </div>
        <div className="flex justify-between text-base font-semibold text-zinc-900">
          <span>お支払い合計</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/order/menu?table=${encodeURIComponent(tableId ?? "")}`}
          className="flex-1 rounded-full border border-zinc-900 px-4 py-3 text-center text-base font-semibold text-zinc-900 transition hover:bg-zinc-100"
        >
          メニューを続ける
        </Link>
        <Link
          href="/order/checkout"
          className="flex-1 rounded-full bg-zinc-900 px-4 py-3 text-center text-base font-semibold text-white transition hover:bg-zinc-700"
        >
          注文手続きへ
        </Link>
      </div>
    </div>
  );
};

export default CartPage;
