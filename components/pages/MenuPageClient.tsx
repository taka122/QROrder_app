"use client";

import { useEffect } from "react";
import MenuCard from "@/components/MenuCard";
import type { MenuCategory } from "@/lib/types";
import { useCart } from "@/context/CartContext";

type MenuPageClientProps = {
  tableId: string;
  categories: MenuCategory[];
};

const MenuPageClient = ({ tableId, categories }: MenuPageClientProps) => {
  const { setTableId } = useCart();

  useEffect(() => {
    setTableId(tableId);
  }, [setTableId, tableId]);

  return (
    <div className="space-y-6 pb-24">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-zinc-500">
          Table {tableId}
        </p>
        <h1 className="text-2xl font-semibold text-zinc-900">メニューを選ぶ</h1>
        <p className="text-sm text-zinc-600">
          カテゴリから商品を選択してください。オプションは詳細画面で指定できます。
        </p>
      </header>
      {categories.map((category) => (
        <section key={category.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900">
              {category.name}
            </h2>
            <span className="text-xs text-zinc-500">
              {category.items.length} 件
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {category.items.map((item) => (
              <MenuCard key={item.id} item={item} tableId={tableId} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default MenuPageClient;
