import Image from "next/image";
import Link from "next/link";
import { MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type MenuCardProps = {
  item: MenuItem;
  tableId: string;
};

const MenuCard = ({ item, tableId }: MenuCardProps) => {
  return (
    <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="relative h-40 w-full overflow-hidden rounded-t-2xl bg-zinc-100">
        <Image
          src={item.image}
          alt={`${item.name}の写真`}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <div>
          <h3 className="text-lg font-semibold text-zinc-900">{item.name}</h3>
          <p className="mt-1 text-sm text-zinc-500">{item.description}</p>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-base font-semibold text-zinc-900">
            {formatCurrency(item.price)}
          </span>
          <Link
            href={`/order/menu/${item.id}?table=${encodeURIComponent(tableId)}`}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
            aria-label={`${item.name}の詳細を開く`}
          >
            詳細を見る
          </Link>
        </div>
      </div>
    </article>
  );
};

export default MenuCard;
