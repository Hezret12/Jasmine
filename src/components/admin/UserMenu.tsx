"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDownIcon, ExternalLinkIcon, LogOutIcon, SettingsIcon } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useAdminUser } from "@/components/admin/AdminUserProvider";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu() {
  const user = useAdminUser();
  const { t } = useAdminI18n();
  const a = t.shell.account;
  const router = useRouter();
  const name = user?.name ?? a.menu;

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 gap-2 rounded-full border bg-muted/40 py-1 pr-1 pl-1 hover:bg-accent data-[state=open]:bg-accent lg:pr-3"
          aria-label={a.menu}
        >
          <UserAvatar name={name} className="size-8" />
          <span className="hidden text-left leading-tight lg:grid">
            <span className="text-sm font-medium">{name}</span>
            {user && <span className="text-xs font-normal text-muted-foreground">{a.roles[user.role]}</span>}
          </span>
          <ChevronDownIcon className="hidden size-4 text-muted-foreground lg:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {user && (
          <>
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.username ? `@${user.username} · ${user.email}` : user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/admin/settings">
              <SettingsIcon />
              {a.settings}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/" target="_blank">
              <ExternalLinkIcon />
              {a.openWebsite}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void signOut()}>
          <LogOutIcon />
          {a.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
