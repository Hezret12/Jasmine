/**
 * Local development only: fills an empty database with the demo content the site
 * used to read from `mockData.ts`. Real content is entered in the admin.
 *
 * Also creates the default staff account `mizemez` (role admin). It has no password
 * until authentication is added; sign-in is not possible before that.
 *
 * Photos stay in /public; each one gets a `media` row pointing at its URL path.
 */
import { randomUUID } from "node:crypto";
import { statSync } from "node:fs";
import path from "node:path";

import { count } from "drizzle-orm";

import { siteConfig } from "../../src/config/site";
import { locales, type Localized } from "../../src/i18n/config";
import { getDictionary } from "../../src/i18n";
import { mockApplications, mockVacancies } from "../../src/features/careers/mockData";
import { mockFlavors } from "../../src/features/catalog/mockData";
import { mockCertificates } from "../../src/features/certificates/mockData";
import { mockDistributors } from "../../src/features/distributors/mockData";
import { mockNews } from "../../src/features/news/mockData";
import { assertLocalDatabase, connect, run, schema } from "./lib";

type Transaction = Parameters<Parameters<ReturnType<typeof connect>["db"]["transaction"]>[0]>[0];

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

/** One `media` row per file in /public, created on first use. */
function publicMediaStore(tx: Transaction) {
  const ids = new Map<string, string>();

  return async (urlPath: string, originalName = path.basename(urlPath)) => {
    const known = ids.get(urlPath);
    if (known) return known;

    const mimeType = MIME_TYPES[path.extname(urlPath).toLowerCase()];
    if (!mimeType) throw new Error(`Unknown file type: ${urlPath}`);
    const { size } = statSync(path.join(process.cwd(), "public", urlPath));

    const [row] = await tx
      .insert(schema.media)
      .values({ storage: "public", path: urlPath, originalName, mimeType, sizeBytes: size })
      .returning({ id: schema.media.id });
    ids.set(urlPath, row.id);
    return row.id;
  };
}

const localizedFromDictionaries = (pick: (t: ReturnType<typeof getDictionary>) => string) =>
  Object.fromEntries(locales.map((locale) => [locale, pick(getDictionary(locale))])) as Localized;

run(async () => {
  assertLocalDatabase("seed demo data");
  const { db, close } = connect();

  try {
    const [{ products }] = await db.select({ products: count() }).from(schema.product);
    if (products > 0) throw new Error("The database already has content. Run `npm run db:reset` first to start over.");

    await db.transaction(async (tx) => {
      const mediaId = publicMediaStore(tx);

      await tx.insert(schema.user).values({
        id: randomUUID(),
        name: "Mizemez",
        username: "mizemez",
        email: "admin@mizemez.com",
        emailVerified: true,
        role: "admin",
      });

      await tx.insert(schema.siteSettings).values({
        email: siteConfig.contact.email,
        phone: siteConfig.contact.phone,
        factoryPhone: siteConfig.contact.factoryPhone,
        address: localizedFromDictionaries((t) => t.contacts.address),
      });

      for (const [index, flavor] of mockFlavors.entries()) {
        const [row] = await tx
          .insert(schema.product)
          .values({
            slug: flavor.slug,
            status: flavor.status,
            name: flavor.name,
            category: flavor.category,
            imageId: await mediaId(flavor.image),
            accent: flavor.accent,
            subtitle: flavor.subtitle,
            description: flavor.description,
            ingredients: flavor.ingredients,
            energyKcal: flavor.nutrition.energyKcal,
            carbsG: flavor.nutrition.carbsG,
            caffeineMgL: flavor.nutrition.caffeineMgL,
            sortOrder: index,
          })
          .returning({ id: schema.product.id });

        await tx.insert(schema.productSize).values(
          flavor.sizes.map((size) => ({
            productId: row.id,
            volumeMl: size.volumeMl,
            unitsPerPack: size.unitsPerPack,
            packLengthMm: size.pack.size.length,
            packWidthMm: size.pack.size.width,
            packHeightMm: size.pack.size.height,
            packWeightKg: size.pack.weightKg,
            packsPerPallet: size.packsPerPallet,
            palletLengthMm: size.pallet.size.length,
            palletWidthMm: size.pallet.size.width,
            palletHeightMm: size.pallet.size.height,
            palletWeightKg: size.pallet.weightKg,
          })),
        );
      }

      for (const article of mockNews) {
        const [row] = await tx
          .insert(schema.news)
          .values({
            slug: article.slug,
            status: article.status,
            publishedAt: article.publishedAt,
            title: article.title,
            excerpt: article.excerpt,
            body: article.body,
          })
          .returning({ id: schema.news.id });

        const images = [];
        for (const [position, image] of article.images.entries()) {
          images.push({ newsId: row.id, mediaId: await mediaId(image), position });
        }
        await tx.insert(schema.newsImage).values(images);
      }

      const vacancyIds = new Map<string, string>();
      for (const vacancy of mockVacancies) {
        const [row] = await tx
          .insert(schema.vacancy)
          .values({
            slug: vacancy.slug,
            status: vacancy.status,
            publishedAt: vacancy.publishedAt,
            employmentType: vacancy.employmentType,
            title: vacancy.title,
            department: vacancy.department,
            location: vacancy.location,
            summary: vacancy.summary,
            responsibilities: vacancy.responsibilities,
            requirements: vacancy.requirements,
            benefits: vacancy.benefits,
          })
          .returning({ id: schema.vacancy.id });
        vacancyIds.set(vacancy.slug, row.id);
      }

      // The demo applications have no CV files, only names, so they are seeded without one.
      await tx.insert(schema.application).values(
        mockApplications.map((application) => ({
          vacancyId: application.vacancySlug ? (vacancyIds.get(application.vacancySlug) ?? null) : null,
          vacancyTitle: application.vacancyTitle,
          name: application.name,
          phone: application.phone,
          email: application.email || null,
          message: application.message,
          locale: application.locale,
          status: application.status,
          createdAt: new Date(application.createdAt),
        })),
      );

      for (const certificate of mockCertificates) {
        await tx.insert(schema.certificate).values({
          status: certificate.status,
          code: certificate.code,
          number: certificate.number,
          issuer: certificate.issuer,
          issuedAt: certificate.issuedAt,
          expiresAt: certificate.expiresAt,
          name: certificate.name,
          description: certificate.description,
          fileId: await mediaId(certificate.file.url, certificate.file.name),
          previewId: certificate.file.previewUrl ? await mediaId(certificate.file.previewUrl) : null,
        });
      }

      await tx.insert(schema.distributor).values(
        mockDistributors.map((distributor, index) => ({
          status: "published" as const,
          name: distributor.name,
          region: distributor.region,
          city: distributor.city,
          address: distributor.address,
          phone: distributor.phone,
          sortOrder: index,
        })),
      );
    });

    const totals = await Promise.all(
      (
        [
          ["products", schema.product],
          ["product sizes", schema.productSize],
          ["news", schema.news],
          ["vacancies", schema.vacancy],
          ["applications", schema.application],
          ["certificates", schema.certificate],
          ["distributors", schema.distributor],
          ["media files", schema.media],
          ["users", schema.user],
        ] as const
      ).map(async ([label, table]) => `${(await db.select({ n: count() }).from(table))[0].n} ${label}`),
    );
    console.log(`✔ Demo data seeded: ${totals.join(", ")}`);
  } finally {
    await close();
  }
});
