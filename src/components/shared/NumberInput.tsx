"use client";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface NumberInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  /** Text shown inside the field on the left, e.g. "$". */
  prefix?: string;
  suffix?: string;
}

/** Numeric input that stores `number | undefined` (empty) — plays nicely with zod `z.number()`. */
export function NumberInput({ value, onChange, prefix, suffix, className, ...props }: NumberInputProps) {
  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
          {prefix}
        </span>
      )}
      <Input
        type="number"
        inputMode="decimal"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : event.target.valueAsNumber)}
        className={cn("tabular-nums", prefix && "pl-7", suffix && "pr-12", className)}
        {...props}
      />
      {suffix && (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  );
}
