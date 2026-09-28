import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { companyValues, metrics } from "@/features/landing/content";
import { CTA } from "@/components/landing/CTA";
import { Features } from "@/components/landing/Features";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about the team building ${siteConfig.name}.`,
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b bg-canvas">
        <div className="container-page grid gap-6 py-20 md:py-28">
          <SectionHeading
            eyebrow="About us"
            title="We build tools for the people who keep commerce moving"
            description={`${siteConfig.name} started in 2021 when three former operations leads got tired of stitching together spreadsheets, plugins and inboxes. Today, thousands of teams use it every day.`}
          />
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="grid content-start gap-5">
            <h2 className="text-h2">Our mission</h2>
            <p className="text-lg text-muted-foreground">
              Make running an online business feel calm. We believe the best operations software gets out of the way: it
              shows you what matters, helps you act quickly and never makes you wonder whether the numbers are right.
            </p>
            <p className="text-muted-foreground">
              We&apos;re a remote-first team of 60 across 14 countries, backed by investors who care about building a
              durable company rather than a quick exit.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="grid gap-1 rounded-2xl border bg-card p-6 shadow-card">
                <dt className="order-2 text-sm text-muted-foreground">{metric.label}</dt>
                <dd className="order-1 text-h1 tabular-nums">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Features
        eyebrow="Our values"
        title="What guides how we work"
        items={companyValues}
        className="border-y bg-canvas"
      />

      <section id="careers" className="scroll-mt-20 py-20 md:py-24">
        <div className="container-page flex flex-col items-start justify-between gap-6 rounded-2xl border bg-card p-8 shadow-card md:flex-row md:items-center md:p-10">
          <div className="grid gap-2">
            <h2 className="text-h3">We&apos;re hiring</h2>
            <p className="text-muted-foreground">Join us in engineering, design and customer success.</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/contact">
              See open roles
              <ArrowRightIcon />
            </Link>
          </Button>
        </div>
      </section>

      <CTA />
    </>
  );
}
