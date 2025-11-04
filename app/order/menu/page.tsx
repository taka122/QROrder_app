import { headers } from "next/headers";
import MenuPageClient from "@/components/pages/MenuPageClient";
import type { MenuResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const getBaseUrl = async () => {
  const headerList = await headers();
  const host = headerList.get("host");
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  return `${protocol}://${host}`;
};

const MenuPage = async ({
  searchParams,
}: {
  searchParams: { table?: string };
}) => {
  const tableId = searchParams.table ?? "";

  if (!tableId) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-900">テーブルが未選択です</h2>
        <p className="text-sm text-zinc-600">
          QRコードを読み取るか、テーブル番号を入力してメニューにアクセスしてください。
        </p>
      </div>
    );
  }

  const baseUrl = await getBaseUrl();

  const response = await fetch(
    `${baseUrl}/api/menu?table=${encodeURIComponent(tableId)}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-red-600">メニューを取得できません</h2>
        <p className="text-sm text-zinc-600">
          接続状況を確認のうえ、再度お試しください。（ステータス:
          {response.status}）
        </p>
      </div>
    );
  }

  const data = (await response.json()) as MenuResponse;

  return <MenuPageClient tableId={tableId} categories={data.categories} />;
};

export default MenuPage;
