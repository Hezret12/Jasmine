import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, align = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn("grid max-w-2xl gap-4", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="text-sm font-semibold tracking-wide text-primary">{eyebrow}</p>}
      <h2 className="text-h2 text-balance md:text-h1">{title}</h2>
      {description && <p className="text-base text-pretty text-muted-foreground md:text-lg">{description}</p>}
    </div>
  );
}
