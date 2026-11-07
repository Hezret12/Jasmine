import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { CheckCircle2Icon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { baseMetadata, baseViewport } from "@/lib/seo";
import { Logo } from "@/components/shared/Logo";
import { RootDocument } from "@/components/shared/RootDocument";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export const metadata: Metadata = { ...baseMetadata, robots: { index: false, follow: false } };

export const viewport: Viewport = baseViewport;

const HIGHLIGHTS = [
  "Manage the JASMÍN catalog shown on the website",
  "Publish news in Russian, Turkmen and English",
  "Edit every text on the site without a developer",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="en">
      <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col px-4 py-6 sm:px-10">
          <div className="flex items-center justify-between">
            <Logo />
            <ThemeToggle />
          </div>
          <main className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-sm animate-in duration-500 fade-in slide-in-from-bottom-4">{children}</div>
          </main>
          <p className="text-center text-xs text-muted-foreground lg:text-left">
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
        </div>

        <aside className="relative isolate hidden overflow-hidden lg:flex lg:flex-col lg:justify-end lg:p-14 xl:p-20">
          <Image src="/images/brand/refresh.jpg" alt="" fill priority sizes="55vw" className="-z-10 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          <div className="grid max-w-lg animate-in gap-5 text-white delay-150 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
            <p className="text-xs font-semibold tracking-widest text-white/80 uppercase">{siteConfig.brand} · Admin</p>
            <h2 className="text-4xl leading-tight font-semibold">Everything on the JASMÍN website, in one calm workspace.</h2>
            <ul className="grid gap-3">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-white/85">
                  <CheckCircle2Icon aria-hidden className="size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </RootDocument>
  );
}
