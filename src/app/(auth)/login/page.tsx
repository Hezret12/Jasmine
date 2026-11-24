import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAuthContext } from "@/features/auth/locale";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { homeForRole, safeNextPath } from "@/lib/auth-routes";
import { getCurrentUser } from "@/server/auth";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAuthContext();
  return { title: t.auth.login.metaTitle };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { locale, t } = await getAuthContext();
  const user = await getCurrentUser();
  if (user) redirect(homeForRole(user.role, locale));

  const { next } = await searchParams;
  return <LoginForm labels={t.auth} locale={locale} next={safeNextPath(next)} />;
}
