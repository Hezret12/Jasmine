import { features } from "@/features/landing/content";
import { Benefits } from "@/components/landing/Benefits";
import { CTA } from "@/components/landing/CTA";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { ProductPreview } from "@/components/landing/ProductPreview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features
        id="features"
        eyebrow="Features"
        title="Everything you need to run operations"
        description="From the first product listing to the thousandth delivered order — one fast, focused workspace."
        items={features}
      />
      <ProductPreview />
      <Benefits />
      <CTA />
    </>
  );
}
