import Image from "next/image";

import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";

interface FlavorCardProps {
  flavor: Flavor;
  locale: Locale;
  labels: Dictionary["catalog"];
  index?: number;
  /** Heading level — `h2` when the card sits directly under the page title. */
  headingLevel?: "h2" | "h3";
  /** Load the photo eagerly — set for cards visible without scrolling (they are the page's LCP). */
  priority?: boolean;
}

/** Catalog card for one flavour. Render inside a list. */
export function FlavorCard({ flavor, locale, labels, index = 0, headingLevel: Heading = "h3", priority = false }: FlavorCardProps) {
  return (
    <li
      id={flavor.slug}
      style={{ "--i": index % 3 } as React.CSSProperties}
      className="group reveal flex scroll-mt-28 flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[translate,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-2xl"
    >
      <div
        className="relative aspect-[3/4] overflow-hidden"
        style={{ background: `radial-gradient(circle at 50% 35%, ${flavor.accent}59, transparent 70%)` }}
      >
        <Image
          src={flavor.image}
          alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span
          className="absolute top-4 left-4 rounded-full px-3 py-1 text-[10px] font-semibold tracking-widest text-white uppercase backdrop-blur-md"
          style={{ backgroundColor: `${flavor.accent}cc` }}
        >
          {flavorCategoryLabels[flavor.category][locale]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <Heading className="font-heading text-2xl leading-tight font-semibold">{flavor.name}</Heading>
        <p className="mt-1 text-sm text-muted-foreground">{flavor.subtitle[locale]}</p>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/80">{flavor.description[locale]}</p>
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-xs">
          <div className="flex gap-2">
            <dt className="font-semibold tracking-wider text-muted-foreground uppercase">{labels.ingredients}:</dt>
            <dd className="text-foreground/80">{flavor.ingredients[locale]}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold tracking-wider text-muted-foreground uppercase">{labels.volume}:</dt>
            <dd className="text-foreground/80">{labels.volumeValue}</dd>
          </div>
        </dl>
      </div>
    </li>
  );
}
