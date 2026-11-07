import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  /** Section number shown before the eyebrow (`01 —— PRODUCER`). */
  number?: number;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** `h1` for page heroes, `h2` (default) for sections. */
  as?: "h1" | "h2";
  /** Use the `.hero-panel` ink colours (for headings on photo hero panels). */
  inverted?: boolean;
  className?: string;
}

/** Eyebrow line + title + lead paragraph used at the top of every section. */
export function SectionHeading({
  eyebrow,
  number,
  title,
  description,
  as: Heading = "h2",
  inverted = false,
  className,
}: SectionHeadingProps) {
  const isPageTitle = Heading === "h1";

  return (
    <div className={cn(isPageTitle ? "max-w-3xl" : "reveal max-w-2xl", className)}>
      {eyebrow && (
        <p
          className={cn(
            "flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase",
            inverted ? "text-[var(--hero-accent)]" : "text-primary",
          )}
        >
          {number !== undefined && (
            <>
              <span className="tabular-nums">{String(number).padStart(2, "0")}</span>
              <span aria-hidden className="h-px w-10 bg-current opacity-60" />
            </>
          )}
          {eyebrow}
        </p>
      )}
      <Heading
        className={cn(
          "mt-4 font-bold tracking-tight text-balance",
          isPageTitle ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]",
          inverted && "text-[var(--hero-ink)]",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            "text-pretty",
            inverted ? "text-[var(--hero-soft)]" : "text-muted-foreground",
            isPageTitle ? "mt-5 text-lg leading-relaxed sm:text-xl" : "mt-4 text-base leading-relaxed sm:text-lg",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
