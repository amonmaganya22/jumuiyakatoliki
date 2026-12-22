import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PrayerBook } from "@/app/prayer-book/prayer-book";

export default async function PrayerBookPage({
  searchParams,
}: {
  searchParams: Promise<{ locale?: string }>;
}) {
  const authenticated = await requireSession();
  if (!authenticated) redirect("/login");

  const { locale } = await searchParams;
  const entries = await prisma.prayerBookEntry.findMany({
    orderBy: { category: "asc" },
  });

  return (
    <main className="dashboard-shell">
      <header className="simple-header">
        <Link className="secondary-button" href="/dashboard">Rudi</Link>
        <h1>Kitabu cha Sala</h1>
      </header>
      <PrayerBook
        initialLocale={locale === "en" || locale === "fr" || locale === "la" ? locale : "sw"}
        entries={entries.map((entry) => ({
          id: entry.id,
          category: entry.category,
          title: entry.title,
          contentSw: entry.contentSw,
          contentEn: entry.contentEn,
          contentFr: entry.contentFr,
          contentLa: entry.contentLa,
        }))}
      />
    </main>
  );
}
