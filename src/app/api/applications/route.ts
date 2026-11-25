import { NextResponse } from "next/server";

import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getCurrentUser } from "@/server/auth";
import { db } from "@/server/db";
import { application } from "@/server/db/schema";
import { allow, clientAddress } from "@/server/rate-limit";
import { deleteUnusedMedia, saveUpload, UploadError } from "@/server/media";
import { inLocale } from "@/lib/localized";
import { findOpenVacancy } from "@/features/careers/data";
import { createApplicationSchema } from "@/features/careers/schemas";

/** 5 applications per address every 10 minutes. */
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

/**
 * An application from the careers pages (multipart: fields + optional CV). The CV is
 * stored privately; only staff can open it. Guests may apply; a signed-in visitor's
 * application is linked to their account ("My applications").
 */
export async function POST(request: Request) {
  if (!allow(`apply:${await clientAddress()}`, LIMIT, WINDOW_MS)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const localeValue = String(form.get("locale") ?? "");
  const locale = isLocale(localeValue) ? localeValue : "ru";
  const cv = form.get("cv");
  const parsed = createApplicationSchema(getDictionary(locale).careers.form.errors).safeParse({
    name: String(form.get("name") ?? ""),
    phone: String(form.get("phone") ?? ""),
    email: String(form.get("email") ?? ""),
    message: String(form.get("message") ?? ""),
    cv: cv instanceof File && cv.size > 0 ? cv : null,
    consent: form.get("consent") === "true",
  });
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.issues.map((issue) => issue.path.join(".")) }, { status: 400 });
  const values = parsed.data;

  const slug = form.get("vacancy");
  const vacancy = typeof slug === "string" && slug ? await findOpenVacancy(slug) : undefined;
  if (slug && !vacancy) return NextResponse.json({ error: "vacancy_closed" }, { status: 404 });

  const user = await getCurrentUser();
  let cvId: string | null = null;
  try {
    if (values.cv) cvId = (await saveUpload(values.cv, "cv", user?.id ?? null)).id;
    const [row] = await db
      .insert(application)
      .values({
        vacancyId: vacancy?.id ?? null,
        vacancyTitle: vacancy ? inLocale(vacancy.title, "ru") : null,
        userId: user?.id ?? null,
        name: values.name,
        phone: values.phone,
        email: values.email || null,
        message: values.message,
        cvMediaId: cvId,
        locale,
      })
      .returning({ id: application.id });
    return NextResponse.json({ id: row.id }, { status: 201 });
  } catch (error) {
    await deleteUnusedMedia([cvId]);
    if (error instanceof UploadError) return NextResponse.json({ error: "cv" }, { status: 400 });
    console.error("[applications]", error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
