"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";

const Header = () => {
  const { subtotal, totalItems, tableId } = useCart();
  const pathname = usePathname();
  const isOrderRoute = pathname.startsWith("/order");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <div className="flex flex-col">
          <Link
            href="/"
            className="text-lg font-semibold text-zinc-900"
            aria-label="Return to QR order home"
          >
            QROrder Mobile
          </Link>
          {tableId && (
            <span className="text-xs text-zinc-500" aria-live="polite">
              Table&nbsp;
              <span className="font-medium text-zinc-700">{tableId}</span>
            </span>
          )}
        </div>
        {isOrderRoute && (
          <Link
            href="/order/cart"
            className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
            aria-label={`Open cart (${totalItems} items)`}
          >
            <span>Cart</span>
            <span className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-zinc-50 px-2 text-xs font-semibold text-zinc-900">
              {totalItems}
            </span>
            {totalItems > 0 && (
              <span className="hidden text-xs font-semibold sm:inline">
                {formatCurrency(subtotal)}
              </span>
            )}
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
