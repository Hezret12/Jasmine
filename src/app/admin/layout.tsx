import type { Metadata, Viewport } from "next";

import { baseMetadata, baseViewport } from "@/lib/seo";

import { Header } from "@/components/admin/Header";
import { MobileSidebar, Sidebar } from "@/components/admin/Sidebar";
import { SidebarProvider } from "@/components/admin/SidebarProvider";
import { RootDocument } from "@/components/shared/RootDocument";

export const metadata: Metadata = {
  ...baseMetadata,
  title: { default: "Admin", template: "%s · Mizemez Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = baseViewport;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="en">
      <SidebarProvider>
        <div className="flex min-h-dvh bg-canvas">
          <Sidebar />
          <MobileSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <main
              id="main"
              className="mx-auto w-full max-w-[1400px] flex-1 animate-in px-4 py-6 duration-500 fade-in slide-in-from-bottom-2 sm:px-6 lg:px-8 lg:py-8"
            >
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </RootDocument>
  );
}
