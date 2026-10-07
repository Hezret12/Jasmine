import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** `h1` for page heroes, `h2` (default) for sections. */
  as?: "h1" | "h2";
  className?: string;
}

/** Eyebrow + serif title + lead paragraph used at the top of every section. */
export function SectionHeading({ eyebrow, title, description, as: Heading = "h2", className }: SectionHeadingProps) {
  const isPageTitle = Heading === "h1";

  return (
    <div className={cn(isPageTitle ? "max-w-3xl" : "reveal max-w-2xl", className)}>
      {eyebrow && <p className="text-xs font-semibold tracking-widest text-primary uppercase">{eyebrow}</p>}
      <Heading
        className={cn(
          "mt-3 font-semibold tracking-tight text-balance",
          isPageTitle ? "text-5xl sm:text-6xl" : "text-4xl sm:text-5xl",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p className={cn("text-pretty text-muted-foreground", isPageTitle ? "mt-5 text-xl leading-relaxed" : "mt-4 text-lg")}>
          {description}
        </p>
      )}
    </div>
  );
}
