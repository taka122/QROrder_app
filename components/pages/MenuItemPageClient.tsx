"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import QuantityStepper from "@/components/QuantityStepper";
import { useCart } from "@/context/CartContext";
import type { MenuItem, MenuOption, SelectedOption } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type MenuItemPageClientProps = {
  tableId: string;
  item: MenuItem;
  categoryName: string;
};

type SelectionState = Record<string, Set<string>>;

const initializeSelections = (options?: MenuOption[]): SelectionState => {
  if (!options) return {};
  return options.reduce<SelectionState>((acc, option) => {
    acc[option.id] = new Set();
    if (option.required && option.values.length > 0) {
      acc[option.id].add(option.values[0].id);
    }
    return acc;
  }, {});
};

const buildSelectedOptions = (
  item: MenuItem,
  selections: SelectionState,
): SelectedOption[] => {
  if (!item.options) return [];
  const result: SelectedOption[] = [];

  item.options.forEach((option) => {
    const selectedIds = Array.from(selections[option.id] ?? []);
    selectedIds.forEach((valueId) => {
      const value = option.values.find((v) => v.id === valueId);
      if (!value) return;
      result.push({
        optionId: option.id,
        valueId,
        label: `${option.name}: ${value.label}`,
        priceModifier: value.priceModifier,
      });
    });
  });

  return result;
};

const MenuItemPageClient = ({
  item,
  tableId,
  categoryName,
}: MenuItemPageClientProps) => {
  const router = useRouter();
  const { addItem, setTableId } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState<SelectionState>(() =>
    initializeSelections(item.options),
  );
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    setTableId(tableId);
  }, [setTableId, tableId]);

  const selectedOptions = useMemo(
    () => buildSelectedOptions(item, selections),
    [item, selections],
  );

  const optionPriceTotal = selectedOptions.reduce(
    (sum, option) => sum + (option.priceModifier ?? 0),
    0,
  );

  const unitPrice = item.price + optionPriceTotal;
  const totalPrice = unitPrice * quantity;

  const updateRadioSelection = (optionId: string, valueId: string) => {
    setSelections((prev) => {
      const next = { ...prev, [optionId]: new Set<string>() };
      next[optionId].add(valueId);
      return next;
    });
  };

  const toggleCheckboxSelection = (optionId: string, valueId: string) => {
    setSelections((prev) => {
      const current = new Set(prev[optionId] ?? []);
      if (current.has(valueId)) {
        current.delete(valueId);
      } else {
        current.add(valueId);
      }
      return { ...prev, [optionId]: current };
    });
  };

  const isOptionSelected = (optionId: string, valueId: string) =>
    selections[optionId]?.has(valueId) ?? false;

  const hasAllRequiredOptions = useMemo(() => {
    if (!item.options) return true;
    return item.options.every((option) => {
      if (!option.required) return true;
      return (selections[option.id]?.size ?? 0) > 0;
    });
  }, [item.options, selections]);

  const handleAddToCart = () => {
    if (!hasAllRequiredOptions) {
      setConfirmation("必須オプションを選択してください。");
      return false;
    }

    addItem({
      id: item.id,
      name: item.name,
      basePrice: item.price,
      image: item.image,
      description: item.description,
      selectedOptions,
      quantity,
    });
    setConfirmation("カートに追加しました。");
    return true;
  };

  const handleGoToCart = () => {
    const didAdd = handleAddToCart();
    if (didAdd) {
      router.push("/order/cart");
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <Link
        href={`/order/menu?table=${encodeURIComponent(tableId)}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
        aria-label="メニュー一覧に戻る"
      >
        ← メニュー一覧へ戻る
      </Link>

      <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="relative h-52 w-full bg-zinc-100">
          <Image
            src={item.image}
            alt={`${item.name}の写真`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="space-y-5 px-5 py-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              {categoryName}
            </p>
            <h1 className="text-2xl font-semibold text-zinc-900">{item.name}</h1>
            <p className="text-sm text-zinc-600">{item.description}</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 px-4 py-3">
            <p className="text-sm font-medium text-zinc-800">
              単価: {formatCurrency(unitPrice)}
            </p>
            {selectedOptions.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-zinc-500">
                {selectedOptions.map((option) => (
                  <li key={`${option.optionId}-${option.valueId}`}>
                    {option.label}
                    {option.priceModifier
                      ? ` (+${formatCurrency(option.priceModifier)})`
                      : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {item.options && (
        <section className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">オプションを選択</h2>
          <div className="space-y-5">
            {item.options.map((option) => (
              <fieldset key={option.id} className="space-y-3">
                <legend className="flex items-center justify-between text-sm font-medium text-zinc-800">
                  <span>{option.name}</span>
                  {option.required && (
                    <span className="text-xs text-rose-600">必須</span>
                  )}
                </legend>
                <div className="space-y-2">
                  {option.values.map((value) => {
                    const labelSuffix = value.priceModifier
                      ? ` (+${formatCurrency(value.priceModifier)})`
                      : "";
                    if (option.type === "checkbox") {
                      return (
                        <label
                          key={value.id}
                          className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3 text-sm text-zinc-700"
                        >
                          <span>
                            {value.label}
                            {labelSuffix}
                          </span>
                          <input
                            type="checkbox"
                            className="h-5 w-5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                            checked={isOptionSelected(option.id, value.id)}
                            onChange={() =>
                              toggleCheckboxSelection(option.id, value.id)
                            }
                          />
                        </label>
                      );
                    }

                    return (
                      <label
                        key={value.id}
                        className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3 text-sm text-zinc-700"
                      >
                        <span>
                          {value.label}
                          {labelSuffix}
                        </span>
                        <input
                          type="radio"
                          name={option.id}
                          value={value.id}
                          className="h-5 w-5 border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                          checked={isOptionSelected(option.id, value.id)}
                          onChange={() => updateRadioSelection(option.id, value.id)}
                          required={option.required}
                        />
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            aria-label={`${item.name}の数量`}
          />
          <div className="text-right">
            <p className="text-xs text-zinc-500">合計</p>
            <p className="text-xl font-semibold text-zinc-900">
              {formatCurrency(totalPrice)}
            </p>
          </div>
        </div>
        {confirmation && (
          <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {confirmation}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 rounded-full bg-zinc-900 px-4 py-3 text-base font-semibold text-white transition hover:bg-zinc-700"
          >
            カートに追加
          </button>
          <button
            type="button"
            onClick={handleGoToCart}
            className="flex-1 rounded-full border border-zinc-900 px-4 py-3 text-base font-semibold text-zinc-900 transition hover:bg-zinc-100"
          >
            追加してカートへ
          </button>
        </div>
      </section>
    </div>
  );
};

export default MenuItemPageClient;
