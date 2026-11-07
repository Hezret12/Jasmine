import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/site/SectionHeading";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  /** Mirrors the ambient colour blobs so neighbouring pages are not identical. */
  mirrored?: boolean;
}

/** Top of every inner page: clears the fixed header and introduces the page with its `<h1>`. */
export function PageHero({ eyebrow, title, description, mirrored = false }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden pt-28">
      {/* The mask fades the glow out before the section edge, so the clipped blobs never leave a hard line. */}
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div
          className={cn(
            "absolute top-0 size-96 animate-drift rounded-full blur-[120px]",
            mirrored ? "-right-40 bg-leaf/20" : "-left-40 bg-primary/20",
          )}
        />
        <div
          className={cn(
            "absolute bottom-0 size-96 animate-drift rounded-full blur-[120px] [animation-delay:-9s]",
            mirrored ? "-left-20 bg-primary/20" : "-right-20 bg-leaf/20",
          )}
        />
      </div>
      <div className="container-page py-12">
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
          className="animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6"
        />
      </div>
    </section>
  );
}
