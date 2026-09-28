import type { Metadata } from "next";
import { BuildingIcon, LifeBuoyIcon, MailIcon, PhoneIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { ContactForm } from "@/features/landing/components/ContactForm";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${siteConfig.name} team.`,
};

const CHANNELS = [
  { icon: MailIcon, title: "Sales", description: "Pricing, demos and custom plans.", value: siteConfig.contact.salesEmail, href: `mailto:${siteConfig.contact.salesEmail}` },
  { icon: LifeBuoyIcon, title: "Support", description: "Help with your workspace.", value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
  { icon: PhoneIcon, title: "Phone", description: "Mon–Fri, 9am–6pm PT.", value: siteConfig.contact.phone, href: `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}` },
  { icon: BuildingIcon, title: "Office", description: "Come say hello.", value: siteConfig.contact.address },
];

export default function ContactPage() {
  return (
    <section className="py-20 md:py-28">
      <div className="container-page grid gap-14">
        <SectionHeading
          eyebrow="Contact"
          title="Let's talk about your operations"
          description="Whether you're evaluating Jasmine or already a customer, we'd love to hear from you."
        />

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.4fr]">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {CHANNELS.map(({ icon: Icon, title, description, value, href }) => (
              <li key={title}>
                <Card className="h-full">
                  <CardContent className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div className="grid min-w-0 gap-1">
                      <h3 className="text-h4">{title}</h3>
                      <p className="text-sm text-muted-foreground">{description}</p>
                      {href ? (
                        <a href={href} className="truncate text-sm font-medium text-primary hover:underline">
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium">{value}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>

          <Card>
            <CardContent className="p-6 sm:p-8">
              <ContactForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
