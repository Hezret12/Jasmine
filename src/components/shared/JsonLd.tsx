import { serializeJsonLd } from "@/lib/seo";

/** Renders schema.org structured data. Build `data` with the helpers in `lib/seo.ts`. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
