/**
 * Database schema (PostgreSQL, Drizzle ORM). Column names are written in camelCase
 * here and stored in snake_case (`casing: "snake_case"` in the client and drizzle.config.ts).
 *
 * Texts shown on the site are `jsonb` objects with one value per language (`Localized`),
 * so adding a language never needs a migration.
 *
 * Imports are relative on purpose: drizzle-kit loads this file outside Next.js.
 *
 * Multi-column keys are a `uuid` id plus a `uniqueIndex`, never a composite
 * primary key or `unique()`: with `casing` on, drizzle-kit 0.31 does not recognise
 * those in the database and rebuilds them on every push.
 */
import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import type { Localized } from "../../i18n/config";

/* ----------------------------------------------------------------------------
   Enums
   ---------------------------------------------------------------------------- */

export const siteLocale = pgEnum("site_locale", ["ru", "tk", "en"]);
/** `customer`: a visitor who signed up. `editor` / `admin`: staff, created only by an admin. */
export const userRole = pgEnum("user_role", ["customer", "editor", "admin"]);
export const publishStatus = pgEnum("publish_status", ["draft", "published"]);
export const employmentType = pgEnum("employment_type", ["full_time", "part_time", "shift", "internship"]);
export const applicationStatus = pgEnum("application_status", ["new", "reviewing", "interview", "hired", "rejected"]);
export const contactStatus = pgEnum("contact_status", ["new", "read", "archived"]);
/**
 * Where a media file lives: `public` = shipped in /public (seeded site photos),
 * `uploads` = uploaded and served to everyone, `private` = uploaded and only for staff (CVs).
 */
export const mediaStorage = pgEnum("media_storage", ["public", "uploads", "private"]);
/** Content whose URL contains a slug, so renaming it leaves a redirect behind. */
export const sluggedEntity = pgEnum("slugged_entity", ["product", "news", "vacancy"]);

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

const localized = () => jsonb().$type<Localized>().notNull();
const localizedList = () => jsonb().$type<Localized<string[]>>().notNull();
/** Kilograms with two decimals, read back as a JS number. */
const kilograms = () => numeric({ precision: 8, scale: 2, mode: "number" }).notNull();

/* ----------------------------------------------------------------------------
   Accounts (Better Auth). Property names are the ones Better Auth uses; the
   columns are snake_case like every other table.
   ---------------------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  /** Sign-in name for staff (e.g. `mizemez`), stored lowercase; customers sign in with their email. */
  username: text().unique(),
  /** The username as typed, with its original casing. */
  displayUsername: text(),
  role: userRole().notNull().default("customer"),
  /** A banned account cannot sign in ("Suspended" in the admin). */
  banned: boolean().notNull().default(false),
  banReason: text(),
  banExpires: timestamp({ withTimezone: true }),
  ...timestamps,
});

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    token: text().notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text(),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
);

/** Sign-in methods of a user. Email/password sign-in is the `credential` provider and holds the password hash. */
export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
);

/** Short-lived tokens (email verification, password reset). */
export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.identifier)],
);

/* ----------------------------------------------------------------------------
   Media
   ---------------------------------------------------------------------------- */

export const media = pgTable(
  "media",
  {
    id: uuid().primaryKey().defaultRandom(),
    storage: mediaStorage().notNull(),
    /** `public`: the URL path (`/images/…`). Otherwise the key inside that storage. */
    path: text().notNull(),
    originalName: text().notNull(),
    mimeType: text().notNull(),
    sizeBytes: integer().notNull(),
    width: integer(),
    height: integer(),
    createdBy: text().references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("media_storage_path_unique").on(table.storage, table.path),
    check("media_size_positive", sql`${table.sizeBytes} >= 0`),
  ],
);

/* ----------------------------------------------------------------------------
   Catalog
   ---------------------------------------------------------------------------- */

/** Product categories (catalog filter and the chip on each card), managed in the admin. */
export const productCategory = pgTable(
  "product_category",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    name: localized(),
    /** Order of the filter on the catalog page. */
    sortOrder: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [check("product_category_slug_format", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`)],
);

export const product = pgTable(
  "product",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    status: publishStatus().notNull().default("draft"),
    /** As printed on the label, identical in every language. */
    name: text().notNull(),
    /** A category that still has products cannot be deleted. */
    categoryId: uuid()
      .notNull()
      .references(() => productCategory.id, { onDelete: "restrict" }),
    imageId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    /** Flavour colour, `#RRGGBB`. */
    accent: text().notNull(),
    subtitle: localized(),
    description: localized(),
    ingredients: localized(),
    /** Per 100 ml. */
    energyKcal: numeric({ precision: 7, scale: 2, mode: "number" }).notNull(),
    carbsG: numeric({ precision: 7, scale: 2, mode: "number" }).notNull(),
    /** Per litre; `null` when the label has none. */
    caffeineMgL: numeric({ precision: 7, scale: 2, mode: "number" }),
    /** Order on the catalog page. */
    sortOrder: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.sortOrder),
    index().on(table.categoryId),
    check("product_accent_hex", sql`${table.accent} ~ '^#[0-9A-Fa-f]{6}$'`),
    check("product_slug_format", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

/** One bottle size of a product and how it ships. Dimensions in millimetres. */
export const productSize = pgTable(
  "product_size",
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid()
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    volumeMl: integer().notNull(),
    unitsPerPack: integer().notNull(),
    packLengthMm: integer().notNull(),
    packWidthMm: integer().notNull(),
    packHeightMm: integer().notNull(),
    packWeightKg: kilograms(),
    packsPerPallet: integer().notNull(),
    palletLengthMm: integer().notNull(),
    palletWidthMm: integer().notNull(),
    palletHeightMm: integer().notNull(),
    palletWeightKg: kilograms(),
  },
  (table) => [
    uniqueIndex("product_size_product_volume_unique").on(table.productId, table.volumeMl),
    check("product_size_positive", sql`${table.volumeMl} > 0 AND ${table.unitsPerPack} > 0 AND ${table.packsPerPallet} > 0`),
  ],
);

/* ----------------------------------------------------------------------------
   News
   ---------------------------------------------------------------------------- */

export const news = pgTable(
  "news",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    status: publishStatus().notNull().default("draft"),
    publishedAt: date({ mode: "string" }).notNull(),
    title: localized(),
    excerpt: localized(),
    /** One entry per paragraph. */
    body: localizedList(),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.publishedAt),
    check("news_slug_format", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

/** Photos of an article in order; position 0 is the cover. */
export const newsImage = pgTable(
  "news_image",
  {
    id: uuid().primaryKey().defaultRandom(),
    newsId: uuid()
      .notNull()
      .references(() => news.id, { onDelete: "cascade" }),
    mediaId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    position: integer().notNull(),
  },
  (table) => [
    uniqueIndex("news_image_news_position_unique").on(table.newsId, table.position),
    uniqueIndex("news_image_news_media_unique").on(table.newsId, table.mediaId),
    index().on(table.mediaId),
    check("news_image_position", sql`${table.position} >= 0`),
  ],
);

/* ----------------------------------------------------------------------------
   Careers
   ---------------------------------------------------------------------------- */

export const vacancy = pgTable(
  "vacancy",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    status: publishStatus().notNull().default("draft"),
    publishedAt: date({ mode: "string" }).notNull(),
    employmentType: employmentType().notNull(),
    title: localized(),
    department: localized(),
    location: localized(),
    summary: localized(),
    responsibilities: localizedList(),
    requirements: localizedList(),
    benefits: localizedList(),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.publishedAt),
    check("vacancy_slug_format", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

/**
 * A job application. Linked to an account only when the candidate was signed in
 * while sending it; guests can apply too.
 */
export const application = pgTable(
  "application",
  {
    id: uuid().primaryKey().defaultRandom(),
    vacancyId: uuid().references(() => vacancy.id, { onDelete: "set null" }),
    /** Vacancy title (Russian) when the application was sent; `null` for a general application. */
    vacancyTitle: text(),
    userId: text().references(() => user.id, { onDelete: "set null" }),
    name: text().notNull(),
    phone: text().notNull(),
    email: text(),
    message: text().notNull().default(""),
    cvMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    locale: siteLocale().notNull(),
    status: applicationStatus().notNull().default("new"),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.status, table.createdAt), index().on(table.vacancyId), index().on(table.userId)],
);

/* ----------------------------------------------------------------------------
   Certificates, distributors, contact
   ---------------------------------------------------------------------------- */

export const certificate = pgTable(
  "certificate",
  {
    id: uuid().primaryKey().defaultRandom(),
    status: publishStatus().notNull().default("draft"),
    /** Standard, e.g. `ISO 22000:2018`. */
    code: text().notNull(),
    number: text().notNull(),
    issuer: text().notNull(),
    issuedAt: date({ mode: "string" }).notNull(),
    /** `null` when the certificate never expires. */
    expiresAt: date({ mode: "string" }),
    name: localized(),
    description: localized(),
    fileId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    /** First page of a PDF as an image. */
    previewId: uuid().references(() => media.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index().on(table.status, table.expiresAt),
    check("certificate_dates", sql`${table.expiresAt} IS NULL OR ${table.expiresAt} > ${table.issuedAt}`),
  ],
);

export const distributor = pgTable(
  "distributor",
  {
    id: uuid().primaryKey().defaultRandom(),
    status: publishStatus().notNull().default("draft"),
    name: text().notNull(),
    region: localized(),
    city: localized(),
    address: localized(),
    phone: text().notNull(),
    sortOrder: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [index().on(table.status, table.sortOrder)],
);

export const contactMessage = pgTable(
  "contact_message",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().references(() => user.id, { onDelete: "set null" }),
    name: text().notNull(),
    email: text().notNull(),
    phone: text(),
    message: text().notNull(),
    locale: siteLocale().notNull(),
    status: contactStatus().notNull().default("new"),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.status, table.createdAt), index().on(table.userId)],
);

/* ----------------------------------------------------------------------------
   Site texts and settings
   ---------------------------------------------------------------------------- */

/**
 * Texts an editor changed. Only overrides are stored: everything else comes from
 * the dictionaries in the code, so new keys never need a data migration.
 */
export const siteContent = pgTable(
  "site_content",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Dictionary block, e.g. `hero`. */
    block: text().notNull(),
    /** Dot path inside the block, e.g. `stats.0.label`. */
    path: text().notNull(),
    locale: siteLocale().notNull(),
    value: text().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    updatedBy: text().references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [uniqueIndex("site_content_block_path_locale_unique").on(table.block, table.path, table.locale)],
);

/**
 * Photos of the site's fixed places (page heroes, factory gallery, share image) an
 * editor replaced. Only replaced places have a row; the others keep the photo in the code.
 */
export const siteImage = pgTable("site_image", {
  /** Place on the site, e.g. `homeHero` (see `features/site-images/slots.ts`). */
  slot: text().primaryKey(),
  mediaId: uuid()
    .notNull()
    .references(() => media.id, { onDelete: "restrict" }),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  updatedBy: text().references(() => user.id, { onDelete: "set null" }),
});

/** Company contact details. Exactly one row (`id = 1`). */
export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer().primaryKey().default(1),
    email: text().notNull(),
    phone: text().notNull(),
    factoryPhone: text().notNull(),
    address: localized(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    updatedBy: text().references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [check("site_settings_single_row", sql`${table.id} = 1`)],
);

/** Old URL → current URL, answered with a 301 so renamed pages keep their search ranking. */
export const slugRedirect = pgTable(
  "slug_redirect",
  {
    id: uuid().primaryKey().defaultRandom(),
    entity: sluggedEntity().notNull(),
    fromSlug: text().notNull(),
    toSlug: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("slug_redirect_entity_from_unique").on(table.entity, table.fromSlug),
    check("slug_redirect_not_self", sql`${table.fromSlug} <> ${table.toSlug}`),
  ],
);

/** Who changed what in the admin. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: text().references(() => user.id, { onDelete: "set null" }),
    /** E.g. `news.publish`, `user.create`. */
    action: text().notNull(),
    entity: text().notNull(),
    entityId: text(),
    details: jsonb().$type<Record<string, unknown>>(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.createdAt), index().on(table.entity, table.entityId)],
);

/* ----------------------------------------------------------------------------
   Relations (for `db.query.*`)
   ---------------------------------------------------------------------------- */

export const productCategoryRelations = relations(productCategory, ({ many }) => ({
  products: many(product),
}));

export const productRelations = relations(product, ({ one, many }) => ({
  category: one(productCategory, { fields: [product.categoryId], references: [productCategory.id] }),
  image: one(media, { fields: [product.imageId], references: [media.id] }),
  sizes: many(productSize),
}));

export const productSizeRelations = relations(productSize, ({ one }) => ({
  product: one(product, { fields: [productSize.productId], references: [product.id] }),
}));

export const newsRelations = relations(news, ({ many }) => ({
  images: many(newsImage),
}));

export const newsImageRelations = relations(newsImage, ({ one }) => ({
  news: one(news, { fields: [newsImage.newsId], references: [news.id] }),
  media: one(media, { fields: [newsImage.mediaId], references: [media.id] }),
}));

export const vacancyRelations = relations(vacancy, ({ many }) => ({
  applications: many(application),
}));

export const applicationRelations = relations(application, ({ one }) => ({
  vacancy: one(vacancy, { fields: [application.vacancyId], references: [vacancy.id] }),
  user: one(user, { fields: [application.userId], references: [user.id] }),
  cv: one(media, { fields: [application.cvMediaId], references: [media.id] }),
}));

export const certificateRelations = relations(certificate, ({ one }) => ({
  file: one(media, { fields: [certificate.fileId], references: [media.id], relationName: "certificateFile" }),
  preview: one(media, { fields: [certificate.previewId], references: [media.id], relationName: "certificatePreview" }),
}));

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  applications: many(application),
  contactMessages: many(contactMessage),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const contactMessageRelations = relations(contactMessage, ({ one }) => ({
  user: one(user, { fields: [contactMessage.userId], references: [user.id] }),
}));
