import { headers } from "next/headers";
import MenuItemPageClient from "@/components/pages/MenuItemPageClient";
import type { MenuItem, MenuResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const getBaseUrl = async () => {
  const headerList = await headers();
  const host = headerList.get("host");
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  return `${protocol}://${host}`;
};

const MenuItemPage = async ({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { table?: string };
}) => {
  const tableId = searchParams.table ?? "";
  const itemId = params.id;

  if (!tableId) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-900">
          テーブル番号が指定されていません
        </h2>
        <p className="text-sm text-zinc-600">
          トップページに戻り、QRコードを読み取ってください。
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
        <h2 className="text-xl font-semibold text-red-600">メニュー取得に失敗しました</h2>
        <p className="text-sm text-zinc-600">
          状態コード: {response.status}。時間を置いて再度アクセスしてください。
        </p>
      </div>
    );
  }

  const data = (await response.json()) as MenuResponse;
  const category = data.categories.find((cat) =>
    cat.items.some((item) => item.id === itemId),
  );
  const item = category?.items.find((menuItem) => menuItem.id === itemId);

  if (!item) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-900">
          指定されたメニューが見つかりません
        </h2>
        <p className="text-sm text-zinc-600">
          メニュー一覧から再度商品を選択してください。
        </p>
      </div>
    );
  }

  return (
    <MenuItemPageClient
      key={item.id}
      tableId={tableId}
      item={item as MenuItem}
      categoryName={category?.name ?? ""}
    />
  );
};

export default MenuItemPage;
