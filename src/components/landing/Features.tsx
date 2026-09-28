import { cn } from "@/lib/utils";
import type { Feature } from "@/features/landing/content";
import { SectionHeading } from "@/components/landing/SectionHeading";

interface FeaturesProps {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  items: Feature[];
  columns?: 2 | 3;
  className?: string;
}

/** Reusable icon + title + description grid. */
export function Features({ id, eyebrow, title, description, items, columns = 3, className }: FeaturesProps) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-20 md:py-28", className)}>
      <div className="container-page grid gap-12 md:gap-16">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        <div className={cn("grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")}>
          {items.map(({ icon: Icon, title: itemTitle, description: itemDescription }) => (
            <div key={itemTitle} className="group grid content-start gap-4 bg-card p-6 transition-colors hover:bg-muted/30 md:p-8">
              <span className="grid size-10 place-items-center rounded-lg border bg-background text-primary shadow-xs transition-colors group-hover:border-primary/30 group-hover:bg-primary/5">
                <Icon className="size-5" />
              </span>
              <div className="grid gap-2">
                <h3 className="text-h4">{itemTitle}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{itemDescription}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
