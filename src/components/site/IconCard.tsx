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

/**
 * Card with a tinted icon tile, used for features, process steps and values.
 * Render inside a list. On hover the card lifts, a warm glow fades in behind
 * the icon, the icon tile fills and tilts, and an accent line draws along the
 * bottom edge.
 */
export function IconCard({ icon: Icon, title, description, index = 0, numbered = false, size = "default" }: IconCardProps) {
  return (
    <li
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "group reveal relative isolate overflow-hidden rounded-3xl border border-border bg-card",
        "transition-[translate,box-shadow,border-color] duration-500 ease-out",
        "hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_24px_48px_-20px] hover:shadow-primary/35",
        size === "lg" ? "p-8" : "p-7",
      )}
    >
      {/* Glow behind the icon */}
      <span
        aria-hidden
        className="absolute -top-20 -left-20 -z-10 size-56 rounded-full bg-primary/20 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
      />
      {/* Accent line that draws in from the left */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-primary to-leaf transition-transform duration-500 ease-out group-hover:scale-x-100"
      />

      {numbered && (
        <span
          aria-hidden
          className="absolute top-5 right-5 font-heading text-5xl font-semibold text-primary/10 transition-[color,translate] duration-500 group-hover:-translate-y-1 group-hover:text-primary/25"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      )}

      <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-[background-color,color,scale,rotate,box-shadow] duration-500 ease-out group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/40">
        <Icon aria-hidden className="size-6 transition-transform duration-500 ease-out group-hover:rotate-6" />
      </span>
      <h3 className={cn("mt-5 font-semibold transition-colors duration-300 group-hover:text-primary", size === "lg" ? "text-2xl" : "text-xl")}>
        {title}
      </h3>
      <p className={cn("mt-2 leading-relaxed text-muted-foreground", size !== "lg" && "text-sm")}>{description}</p>
    </li>
  );
}
