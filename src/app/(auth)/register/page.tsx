import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAuthContext } from "@/features/auth/locale";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { homeForRole } from "@/lib/auth-routes";
import { getCurrentUser } from "@/server/auth";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAuthContext();
  return { title: t.auth.register.metaTitle };
}

export default async function RegisterPage() {
  const { locale, t } = await getAuthContext();
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role, locale));

  return <RegisterForm labels={t.auth} locale={locale} />;
}
