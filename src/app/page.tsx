import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";

export default async function HomePage() {
  const authenticated = await requireSession();
  redirect(authenticated ? "/dashboard" : "/login");
}
