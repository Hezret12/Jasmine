import { BriefcaseIcon, ClockIcon, MapPinIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import type { Vacancy } from "@/features/careers/types";

interface VacancyFactsProps {
  vacancy: Vacancy;
  locale: Locale;
  labels: Dictionary["careers"];
  className?: string;
}

/** Department · location · employment type as small labelled chips. */
export function VacancyFacts({ vacancy, locale, labels, className }: VacancyFactsProps) {
  const facts = [
    { icon: BriefcaseIcon, label: labels.department, value: vacancy.department[locale] },
    { icon: MapPinIcon, label: labels.location, value: vacancy.location[locale] },
    { icon: ClockIcon, label: labels.employment, value: labels.types[vacancy.employmentType] },
  ];

  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {facts.map((fact) => (
        <li
          key={fact.label}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-semibold text-foreground/85"
        >
          <fact.icon aria-hidden className="size-3.5 text-primary" />
          <span className="sr-only">{fact.label}: </span>
          {fact.value}
        </li>
      ))}
    </ul>
  );
}
