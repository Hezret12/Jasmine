import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface IconCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Position in its grid — staggers the reveal and, with `numbered`, shows a step number. */
  index?: number;
  numbered?: boolean;
  size?: "default" | "lg";
}

/** Card with a tinted icon tile, used for features, process steps and values. Render inside a list. */
export function IconCard({ icon: Icon, title, description, index = 0, numbered = false, size = "default" }: IconCardProps) {
  return (
    <li
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "group reveal relative rounded-3xl border border-border bg-card transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl",
        size === "lg" ? "p-8" : "p-7",
      )}
    >
      {numbered && (
        <span aria-hidden className="absolute top-5 right-5 font-heading text-5xl font-semibold text-primary/10">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon aria-hidden className="size-6" />
      </span>
      <h3 className={cn("mt-5 font-semibold", size === "lg" ? "text-2xl" : "text-xl")}>{title}</h3>
      <p className={cn("mt-2 leading-relaxed text-muted-foreground", size !== "lg" && "text-sm")}>{description}</p>
    </li>
  );
}
