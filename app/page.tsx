"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import QrScanner from "@/components/QrScanner";
import { useCart } from "@/context/CartContext";

const HomePage = () => {
  const router = useRouter();
  const { setTableId } = useCart();
  const [lastDetected, setLastDetected] = useState<string | null>(null);

  const handleDetected = (table: string) => {
    setTableId(table, { clearOnChange: true });
    setLastDetected(table);
    router.push(`/order/menu?table=${encodeURIComponent(table)}`);
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-900">
          QRコードでカフェ注文
        </h1>
        <p className="text-sm leading-6 text-zinc-600">
          テーブルのQRコードを読み取るか、テーブル番号を入力してください。メニュー選択から注文ステータス確認まで、スマートフォン一つで完結します。
        </p>
      </section>
      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <QrScanner onDetected={handleDetected} />
        {lastDetected && (
          <p
            className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
            role="status"
          >
            テーブル<strong className="ml-1 font-semibold">{lastDetected}</strong>
            を読み取りました。メニューへ移動します。
          </p>
        )}
        <ul className="list-disc space-y-1 pl-5 text-xs text-zinc-500">
          <li>ブラウザがカメラを使用するため、HTTPS環境でアクセスしてください。</li>
          <li>カメラ権限を拒否した場合は、手入力フォームをご利用ください。</li>
        </ul>
      </section>
    </div>
  );
};

export default HomePage;
