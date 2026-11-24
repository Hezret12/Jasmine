"use client";

import { XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUiStrings } from "@/components/shared/UiStringsProvider";
import { Button } from "@/components/ui/button";

interface TableToolbarProps {
  /** Usually a <SearchInput />. */
  search: React.ReactNode;
  /** Filter controls such as <FilterSelect />. */
  filters?: React.ReactNode;
  hasActiveFilters?: boolean;
  onReset?: () => void;
  className?: string;
}

export function TableToolbar({ search, filters, hasActiveFilters, onReset, className }: TableToolbarProps) {
  const ui = useUiStrings();
  return (
    <div className={cn("flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center", className)}>
      <div className="w-full lg:max-w-xs">{search}</div>
      {filters && <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">{filters}</div>}
      {hasActiveFilters && onReset && (
        <Button variant="ghost" size="sm" onClick={onReset} className="w-fit text-muted-foreground lg:ml-auto">
          <XIcon />
          {ui.resetFilters}
        </Button>
      )}
    </div>
  );
}
