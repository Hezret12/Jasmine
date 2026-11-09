import type { Metadata } from "next";

import { getAuthContext } from "@/features/auth/locale";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAuthContext();
  return { title: t.auth.reset.metaTitle };
}

export default async function ForgotPasswordPage() {
  const { t } = await getAuthContext();
  return <ForgotPasswordForm labels={t.auth} />;
}
