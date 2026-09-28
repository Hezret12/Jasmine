import { benefits, metrics } from "@/features/landing/content";
import { SectionHeading } from "@/components/landing/SectionHeading";

export function Benefits() {
  return (
    <section id="benefits" className="scroll-mt-20 py-20 md:py-28">
      <div className="container-page grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="grid gap-10">
          <SectionHeading
            align="left"
            eyebrow="Why teams switch"
            title="Less busywork. More momentum."
            description="Jasmine replaces a patchwork of spreadsheets and plugins with one dependable system your whole team can rely on."
          />
          <ul className="grid gap-7">
            {benefits.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="grid gap-1">
                  <h3 className="text-h4">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:sticky lg:top-24">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={
                index === 0
                  ? "col-span-2 grid gap-2 rounded-2xl bg-primary p-8 text-primary-foreground shadow-md"
                  : "grid gap-2 rounded-2xl border bg-card p-6 shadow-card"
              }
            >
              <span className={index === 0 ? "text-display tabular-nums" : "text-h1 tabular-nums"}>{metric.value}</span>
              <span className={index === 0 ? "text-primary-foreground/80" : "text-sm text-muted-foreground"}>{metric.label}</span>
            </div>
          ))}
          <p className="col-span-2 text-xs text-muted-foreground">Based on a 2026 survey of 312 Jasmine customers.</p>
        </div>
      </div>
    </section>
  );
}
