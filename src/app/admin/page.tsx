import { redirect } from "next/navigation";
import { requireStaffPage } from "@/server/auth";

export default async function AdminIndexPage() {
  await requireStaffPage("/admin/dashboard");
  redirect("/admin/dashboard");
}
