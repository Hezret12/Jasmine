import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { defaultLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { baseMetadata } from "@/lib/seo";
import { Logo } from "@/components/shared/Logo";
import { RootDocument } from "@/components/shared/RootDocument";

const t = getDictionary(defaultLocale).notFound;

export const metadata: Metadata = { ...baseMetadata, title: t.title };

/** 404 for any URL that matches no route. Served without a layout, so it brings its own document shell. */
export default function GlobalNotFound() {
  const homeHref = localizePath(defaultLocale);

  return (
    <RootDocument lang={defaultLocale}>
      <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5">
        <div aria-hidden className="absolute top-1/4 -left-40 -z-10 size-96 animate-drift rounded-full bg-primary/20 blur-[120px]" />
        <div aria-hidden className="absolute -right-20 bottom-0 -z-10 size-96 animate-drift rounded-full bg-leaf/20 blur-[120px]" />

        <div className="grid max-w-md animate-in justify-items-center gap-6 text-center duration-700 fade-in slide-in-from-bottom-6">
          <Logo href={homeHref} />
          <p className="font-heading text-8xl leading-none font-semibold text-primary">404</p>
          <div className="grid gap-2">
            <h1 className="text-h1">{t.title}</h1>
            <p className="text-muted-foreground">{t.description}</p>
          </div>
          <Link
            href={homeHref}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-shadow outline-none hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            {t.back}
          </Link>
        </div>
      </main>
    </RootDocument>
  );
}
