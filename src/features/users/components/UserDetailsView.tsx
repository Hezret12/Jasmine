"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BanIcon,
  CalendarIcon,
  ClockIcon,
  KeyRoundIcon,
  MailIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PhoneIcon,
  ShoppingBagIcon,
  Trash2Icon,
} from "lucide-react";

import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OrderDetailsSheet } from "@/features/orders/components/OrderDetailsSheet";
import { getOrderColumns } from "@/features/orders/components/orderColumns";
import { useOrders } from "@/features/orders/hooks";
import type { Order } from "@/features/orders/types";
import { NotFoundError } from "@/features/users/api";
import { USER_ROLE_DESCRIPTIONS, getUserRoleLabel } from "@/features/users/constants";
import { DeleteUserDialog } from "@/features/users/components/DeleteUserDialog";
import { UserRoleBadge, UserStatusBadge } from "@/features/users/components/UserBadges";
import { UserNotFound } from "@/features/users/components/UserEditView";
import { useUser } from "@/features/users/hooks";
import { mockUserActivity } from "@/features/users/mockData";
import type { User } from "@/features/users/types";

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="grid min-w-0 gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm">{value}</dd>
      </div>
    </div>
  );
}

function ProfileCard({ user }: { user: User }) {
  const name = `${user.firstName} ${user.lastName}`;
  return (
    <Card>
      <CardContent className="grid gap-6">
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <UserAvatar name={name} className="size-20 text-xl" />
          <div className="grid gap-1">
            <p className="text-h3">{name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <UserRoleBadge role={user.role} />
            <UserStatusBadge status={user.status} />
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x rounded-lg border">
          <div className="grid gap-0.5 p-3 text-center">
            <span className="text-xs text-muted-foreground">Orders</span>
            <span className="font-semibold tabular-nums">{formatNumber(user.ordersCount)}</span>
          </div>
          <div className="grid gap-0.5 p-3 text-center">
            <span className="text-xs text-muted-foreground">Total spent</span>
            <span className="font-semibold tabular-nums">{formatCurrency(user.totalSpent)}</span>
          </div>
        </div>
        <dl className="grid gap-4">
          <DetailItem icon={MailIcon} label="Email" value={user.email} />
          <DetailItem icon={PhoneIcon} label="Phone" value={user.phone || "—"} />
          <DetailItem icon={MapPinIcon} label="Location" value={user.location} />
          <DetailItem icon={CalendarIcon} label="Joined" value={formatDate(user.createdAt, "long")} />
          <DetailItem
            icon={ClockIcon}
            label="Last active"
            value={user.lastActiveAt ? formatDate(user.lastActiveAt, "dateTime") : "Never signed in"}
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function UserOrders({ user }: { user: User }) {
  const [selected, setSelected] = useState<Order | null>(null);
  const { data, isLoading } = useOrders({
    page: 1,
    pageSize: 8,
    filters: { status: "all", paymentStatus: "all", customerId: user.id },
  });
  const columns = useMemo(() => getOrderColumns({ onView: setSelected, compact: true }), []);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b">
        <CardTitle>Recent orders</CardTitle>
        <CardDescription>Latest purchases made by this customer.</CardDescription>
      </CardHeader>
      <DataTable
        columns={columns}
        data={data?.items}
        getRowId={(order) => order.id}
        isLoading={isLoading}
        loadingRows={4}
        emptyState={
          <EmptyState
            icon={ShoppingBagIcon}
            title="No orders"
            description={user.role === "customer" ? "This customer hasn't placed an order yet." : "Team accounts don't place orders."}
          />
        }
      />
      <OrderDetailsSheet order={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </Card>
  );
}

function UserActivity() {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Activity</CardTitle>
        <CardDescription>Recent actions performed by this account.</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="relative grid gap-6 border-l pl-6">
          {mockUserActivity.map((item) => (
            <li key={item.id} className="relative">
              <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full border-2 border-background bg-primary ring-1 ring-border" />
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{formatDate(item.date, "dateTime")}</p>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

function AccessOverview({ user }: { user: User }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Access</CardTitle>
        <CardDescription>What this account can do in the workspace.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Role</p>
          <p className="mt-1 font-medium">{getUserRoleLabel(user.role)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{USER_ROLE_DESCRIPTIONS[user.role]}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Two-factor authentication</p>
          <p className="mt-1 font-medium">{user.role === "customer" ? "Not required" : "Enabled"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.role === "customer" ? "Optional for storefront accounts." : "Enforced for all team members."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function UserDetailsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Skeleton className="h-[520px] rounded-xl" />
      <div className="grid content-start gap-4 lg:col-span-2">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}

export function UserDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: user, isLoading, error, refetch } = useUser(id);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) {
    return (
      <div className="grid gap-6">
        <PageHeader backHref="/admin/users" backLabel="Users" title={<Skeleton className="h-8 w-56" />} />
        <UserDetailsSkeleton />
      </div>
    );
  }

  if (error instanceof NotFoundError) return <UserNotFound />;
  if (error || !user) return <ErrorState onRetry={refetch} />;

  const name = `${user.firstName} ${user.lastName}`;

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref="/admin/users"
        backLabel="Users"
        title={name}
        meta={<UserStatusBadge status={user.status} />}
        description={`${getUserRoleLabel(user.role)} · Member since ${formatDate(user.createdAt, "monthYear")}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/admin/users/${user.id}/edit`}>
                <PencilIcon />
                Edit
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onSelect={() => toast.success("Reset link sent", { description: `Sent to ${user.email}` })}>
                  <KeyRoundIcon />
                  Send password reset
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => toast.success(`${name} suspended`, { description: "They can no longer sign in." })}>
                  <BanIcon />
                  Suspend account
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}>
                  <Trash2Icon />
                  Delete user
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <ProfileCard user={user} />

        <Tabs defaultValue="overview" className="lg:col-span-2">
          <TabsList variant="underline">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="grid gap-6">
            <AccessOverview user={user} />
            <UserOrders user={user} />
          </TabsContent>
          <TabsContent value="orders">
            <UserOrders user={user} />
          </TabsContent>
          <TabsContent value="activity">
            <UserActivity />
          </TabsContent>
        </Tabs>
      </div>

      <DeleteUserDialog
        user={confirmDelete ? user : null}
        onOpenChange={setConfirmDelete}
        onDeleted={() => router.push("/admin/users")}
      />
    </div>
  );
}
