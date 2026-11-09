import type { Metadata } from "next";

import { sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import { getAuthContext } from "@/features/auth/locale";
import { LoginForm } from "@/features/auth/components/LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAuthContext();
  return { title: t.auth.login.metaTitle };
}

export default async function LoginPage() {
  const { locale, t } = await getAuthContext();
  return <LoginForm labels={t.auth} contactHref={localizePath(locale, sitePaths.contacts)} homeHref={localizePath(locale)} />;
}
