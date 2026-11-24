"use client";

import Link from "next/link";
import { MoreHorizontalIcon, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface RowAction {
  label: string;
  icon?: LucideIcon;
  href?: string;
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  /** Draw a separator above this item. */
  separated?: boolean;
}

/** "⋯" menu for table rows, driven by a list of actions. */
export function RowActions({ actions, label }: { actions: RowAction[]; label?: string }) {
  const { t } = useAdminI18n();
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label ?? t.shell.actions.rowActions} onClick={(event) => event.stopPropagation()}>
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44" onClick={(event) => event.stopPropagation()}>
        {actions.map((action) => {
          const Icon = action.icon;
          const content = (
            <>
              {Icon && <Icon />}
              {action.label}
            </>
          );
          return (
            <div key={action.label}>
              {action.separated && <DropdownMenuSeparator />}
              <DropdownMenuItem
                asChild={!!action.href}
                disabled={action.disabled}
                variant={action.destructive ? "destructive" : "default"}
                onSelect={action.onSelect}
              >
                {action.href ? <Link href={action.href}>{content}</Link> : content}
              </DropdownMenuItem>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
