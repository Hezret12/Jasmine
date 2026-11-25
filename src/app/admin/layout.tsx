import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";

import { baseMetadata, baseViewport } from "@/lib/seo";

import { getAdminI18n } from "@/i18n/admin/server";
import { requireStaffPage } from "@/server/auth";
import { ADMIN_PATH_HEADER, safeAdminPath } from "@/server/auth/paths";
import { AdminI18nProvider } from "@/components/admin/AdminI18nProvider";
import { AdminUserProvider } from "@/components/admin/AdminUserProvider";
import { AdminMain } from "@/components/admin/AdminMain";
import { Header } from "@/components/admin/Header";
import { MobileSidebar, Sidebar } from "@/components/admin/Sidebar";
import { SidebarProvider } from "@/components/admin/SidebarProvider";
import { RootDocument } from "@/components/shared/RootDocument";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { ...baseMetadata, title: { default: t.shell.adminTitle, template: t.shell.titleTemplate }, robots: { index: false, follow: false } };
}

export const viewport: Viewport = baseViewport;

/**
 * Admin shell. Checking here sends non-staff away before anything renders (a real
 * redirect, not an empty shell). It is not the only check: a layout does not
 * re-render on client navigation, so every page and action checks again.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaffPage(safeAdminPath((await headers()).get(ADMIN_PATH_HEADER)));
  const staff = { name: user.name, email: user.email, username: user.username, role: user.role };
  const { locale, intl, t } = await getAdminI18n();

  return (
    <RootDocument lang={locale}>
      <AdminI18nProvider value={{ locale, intl, t }}>
      <AdminUserProvider user={staff}>
        <SidebarProvider>
          <div className="relative flex min-h-dvh bg-canvas md:h-dvh md:overflow-hidden">
            <Sidebar />
            <MobileSidebar />
            <div className="flex min-w-0 flex-1 flex-col md:min-h-0">
              <Header />
              <AdminMain className="relative flex w-full min-w-0 flex-1 animate-in flex-col px-4 py-6 duration-500 fade-in slide-in-from-bottom-2 sm:px-6 md:min-h-0 md:overflow-y-auto lg:px-8 lg:py-8">
                {children}
              </AdminMain>
            </div>
          </div>
        </SidebarProvider>
      </AdminUserProvider>
      </AdminI18nProvider>
    </RootDocument>
  );
}
