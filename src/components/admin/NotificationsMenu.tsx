"use client";

import { useState } from "react";
import { BellIcon, CheckCheckIcon, PackageIcon, SettingsIcon, ShoppingBagIcon, UserPlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { mockNotifications, type NotificationKind } from "@/features/notifications/mockData";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const KIND_ICONS: Record<NotificationKind, React.ElementType> = {
  order: ShoppingBagIcon,
  user: UserPlusIcon,
  inventory: PackageIcon,
  system: SettingsIcon,
};

export function NotificationsMenu() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const unread = notifications.filter((notification) => !notification.read).length;

  const markAllRead = () => setNotifications((items) => items.map((item) => ({ ...item, read: true })));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unread} unread)`}>
          <BellIcon />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground ring-2 ring-background">
              {unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <Button variant="link" size="sm" className="h-auto text-xs" onClick={markAllRead} disabled={unread === 0}>
            <CheckCheckIcon className="size-3.5" />
            All read
          </Button>
        </div>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <div className="max-h-80 overflow-y-auto p-1">
          {notifications.map((notification) => {
            const Icon = KIND_ICONS[notification.kind];
            return (
              <DropdownMenuItem key={notification.id} className="items-start gap-3 px-3 py-2.5">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-muted">
                  <Icon className="size-4" />
                </span>
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className={cn("truncate text-sm", !notification.read && "font-medium")}>{notification.title}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{notification.description}</p>
                  <p className="text-[11px] text-muted-foreground/80">{formatDate(notification.createdAt, "dateTime")}</p>
                </div>
                {!notification.read && <span aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-primary" />}
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
