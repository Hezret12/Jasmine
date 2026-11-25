import { notFound } from "next/navigation";

/** Any admin URL with no page of its own: show the admin 404 inside the admin shell. */
export default function AdminMissingPage() {
  notFound();
}
