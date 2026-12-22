"use client";

import { useEffect, useState } from "react";
import type { SupportedLocale } from "@/i18n/dictionaries";

type Entry = {
  id: string;
  category: "OPENING" | "CLOSING" | "LITANY" | "SPECIAL";
  title: string;
  contentSw: string;
  contentEn: string;
  contentFr: string;
  contentLa: string;
};

const labels: Record<SupportedLocale, Record<Entry["category"], string>> = {
  sw: { OPENING: "Sala za Kuanza", CLOSING: "Sala za Kumalizia", LITANY: "Litani", SPECIAL: "Sala Maalum" },
  en: { OPENING: "Opening Prayers", CLOSING: "Closing Prayers", LITANY: "Litany", SPECIAL: "Special Prayers" },
  fr: { OPENING: "Prières d'ouverture", CLOSING: "Prières de clôture", LITANY: "Litanies", SPECIAL: "Prières spéciales" },
  la: { OPENING: "Orationes Initiales", CLOSING: "Orationes Finales", LITANY: "Litaniæ", SPECIAL: "Orationes Speciales" },
};

export function PrayerBook({
  initialLocale,
  entries,
}: {
  initialLocale: SupportedLocale;
  entries: Entry[];
}) {
  const [locale, setLocale] = useState<SupportedLocale>(initialLocale);
  const [category, setCategory] = useState<Entry["category"] | "ALL">("ALL");

  useEffect(() => {
    localStorage.setItem("jumuiya_prayer_entries", JSON.stringify(entries));
  }, [entries]);

  const visible = category === "ALL" ? entries : entries.filter((entry) => entry.category === category);

  function content(entry: Entry) {
    if (locale === "en") return entry.contentEn;
    if (locale === "fr") return entry.contentFr;
    if (locale === "la") return entry.contentLa;
    return entry.contentSw;
  }

  return (
    <div className="prayer-layout">
      <aside className="prayer-controls">
        <label>
          <span>Lugha / Language / Langue / Lingua</span>
          <select value={locale} onChange={(event) => setLocale(event.target.value as SupportedLocale)}>
            <option value="sw">Kiswahili</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="la">Latina</option>
          </select>
        </label>
        <label>
          <span>{locale === "sw" ? "Aina" : locale === "en" ? "Category" : locale === "fr" ? "Catégorie" : "Categoria"}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as Entry["category"] | "ALL")}>
            <option value="ALL">{locale === "sw" ? "Zote" : locale === "en" ? "All" : locale === "fr" ? "Toutes" : "Omnes"}</option>
            {(["OPENING", "CLOSING", "LITANY", "SPECIAL"] as const).map((item) => (
              <option value={item} key={item}>{labels[locale][item]}</option>
            ))}
          </select>
        </label>
      </aside>
      <section className="prayer-reader">
        {visible.map((entry) => (
          <article className="prayer-entry" key={entry.id}>
            <span>{labels[locale][entry.category]}</span>
            <h2>{entry.title}</h2>
            <p>{content(entry)}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
