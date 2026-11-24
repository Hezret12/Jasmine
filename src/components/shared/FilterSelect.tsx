"use client";

import { cn } from "@/lib/utils";
import type { Option } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUiStrings } from "@/components/shared/UiStringsProvider";

interface FilterSelectProps<TValue extends string> {
  label: string;
  value: TValue | "all";
  onChange: (value: TValue | "all") => void;
  options: readonly Option<TValue>[];
  /** Label of the "no filter" option, e.g. "All roles". */
  allLabel?: string;
  className?: string;
}

/** Compact select used in table toolbars. Shows "Label: value" when a filter is active. */
export function FilterSelect<TValue extends string>({
  label,
  value,
  onChange,
  options,
  allLabel,
  className,
}: FilterSelectProps<TValue>) {
  const ui = useUiStrings();
  const all = allLabel ?? ui.all;
  const active = value !== "all";
  const selected = options.find((option) => option.value === value);

  return (
    <Select value={value} onValueChange={(next) => onChange(next as TValue | "all")}>
      <SelectTrigger
        size="default"
        aria-label={label}
        className={cn("w-full sm:w-auto sm:min-w-36", active && "border-primary/40 bg-primary/5", className)}
      >
        <SelectValue>
          <span className="text-muted-foreground">{label}:</span>
          <span className="font-medium">{selected?.label ?? all}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        <SelectItem value="all">{all}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
