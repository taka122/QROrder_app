"use client";

type QuantityStepperProps = {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  "aria-label"?: string;
};

const QuantityStepper = ({
  value,
  min = 1,
  max = 99,
  onChange,
  "aria-label": ariaLabel,
}: QuantityStepperProps) => {
  const label = ariaLabel ?? "数量";
  const handleDecrease = () => {
    const next = value - 1;
    if (next >= min) onChange(next);
  };

  const handleIncrease = () => {
    const next = value + 1;
    if (next <= max) onChange(next);
  };

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-zinc-300 bg-white px-3 py-2">
      <button
        type="button"
        onClick={handleDecrease}
        className="h-8 w-8 rounded-full bg-zinc-100 text-lg leading-none text-zinc-700 transition hover:bg-zinc-200"
        aria-label={`${label}を1減らす`}
      >
        −
      </button>
      <span className="min-w-[1.5rem] text-center text-base font-semibold text-zinc-900">
        {value}
      </span>
      <button
        type="button"
        onClick={handleIncrease}
        className="h-8 w-8 rounded-full bg-zinc-900 text-lg leading-none text-white transition hover:bg-zinc-700"
        aria-label={`${label}を1増やす`}
      >
        ＋
      </button>
    </div>
  );
};

export default QuantityStepper;
