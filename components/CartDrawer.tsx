"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";

const hiddenRoutes = ["/order/cart", "/order/checkout"];

const CartDrawer = () => {
  const { subtotal, totalItems } = useCart();
  const pathname = usePathname();

  if (
    totalItems === 0 ||
    hiddenRoutes.includes(pathname) ||
    pathname.startsWith("/order/status")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-0 right-0 z-40 flex justify-center px-4 sm:hidden">
      <div className="flex w-full max-w-sm items-center justify-between rounded-full bg-zinc-900 px-5 py-3 text-white shadow-lg">
        <div className="flex flex-col">
          <span className="text-sm font-medium">カートに{totalItems}件</span>
          <span className="text-xs text-zinc-200">{formatCurrency(subtotal)}</span>
        </div>
        <Link
          href="/order/cart"
          className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
          aria-label="カートの中身を確認"
        >
          カートを見る
        </Link>
      </div>
    </div>
  );
};

export default CartDrawer;
