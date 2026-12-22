"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Church, HeartHandshake, Landmark, LogOut, Menu, UserRound } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { switchContextAction } from "@/app/actions/context";
import { dictionaries, type SupportedLocale } from "@/i18n/dictionaries";

type Membership = {
  id: string;
  role: string;
  jumuiya: { id: string; name: string } | null;
  zone: { id: string; name: string } | null;
  outstation: { id: string; name: string } | null;
  parish: { id: string; name: string } | null;
};

type Meeting = {
  id: string;
  meetingDate: Date;
  hostName: string;
  gospelRef: string | null;
  announcements: Array<{ id: string; title: string; groupTag: string }>;
};

type DashboardProps = {
  userName: string;
  memberships: Membership[];
  activeMembershipId: string | null;
  season: "ORDINARY_TIME" | "ADVENT" | "LENT" | "CHRISTMAS" | "EASTER" | "PENTECOST";
  upcomingMeetings: Meeting[];
};

const seasonAccent: Record<DashboardProps["season"], string> = {
  ORDINARY_TIME: "#0F2942",
  ADVENT: "#5B21B6",
  LENT: "#5B21B6",
  CHRISTMAS: "#B45309",
  EASTER: "#B45309",
  PENTECOST: "#991B1B",
};

function roleLabel(role: string, locale: SupportedLocale) {
  const labels: Record<SupportedLocale, Record<string, string>> = {
    sw: { MEMBER: "Mwanachama", CHAIR: "Mwenyekiti", SECRETARY: "Katibu", TREASURER: "Mweka Hazina", PARISH_ADMIN: "Msimamizi wa Parokia", PARISH_ACCOUNTANT: "Mhifadhi Hesabu" },
    en: { MEMBER: "Member", CHAIR: "Chair", SECRETARY: "Secretary", TREASURER: "Treasurer", PARISH_ADMIN: "Parish Administrator", PARISH_ACCOUNTANT: "Parish Accountant" },
    fr: { MEMBER: "Membre", CHAIR: "Président", SECRETARY: "Secrétaire", TREASURER: "Trésorier", PARISH_ADMIN: "Administrateur paroissial", PARISH_ACCOUNTANT: "Comptable paroissial" },
    la: { MEMBER: "Sodalis", CHAIR: "Praeses", SECRETARY: "Secretarius", TREASURER: "Quaestor", PARISH_ADMIN: "Administrator Parochialis", PARISH_ACCOUNTANT: "Computista Parochialis" },
  };
  return labels[locale][role] ?? role;
}

function contextName(membership: Membership) {
  return membership.jumuiya?.name ?? membership.zone?.name ?? membership.outstation?.name ?? membership.parish?.name ?? "";
}

export function Dashboard({
  userName,
  memberships,
  activeMembershipId,
  season,
  upcomingMeetings,
}: DashboardProps) {
  const [locale, setLocale] = useState<SupportedLocale>("sw");
  const [menuOpen, setMenuOpen] = useState(false);
  const dictionary = dictionaries[locale];

  const navItems = [
    { label: dictionary.navigation.myArea, icon: UserRound, href: "/dashboard" },
    { label: dictionary.navigation.meetings, icon: CalendarDays, href: "/dashboard#meetings" },
    { label: dictionary.navigation.prayerBook, icon: Church, href: "/prayer-book" },
    { label: dictionary.navigation.finance, icon: HeartHandshake, href: "/finance" },
  ];

  const activeMembership = memberships.find((item) => item.id === activeMembershipId) ?? memberships[0];
  if (activeMembership?.role === "PARISH_ADMIN" || activeMembership?.role === "PARISH_ACCOUNTANT") {
    navItems.push({
      label: dictionary.navigation.parish,
      icon: Landmark,
      href: "/admin/parish",
    });
  }
  if (activeMembership?.role === "CHAIR") {
    navItems.push({
      label: locale === "sw" ? "Uongozi" : locale === "fr" ? "Direction" : locale === "la" ? "Cura" : "Leadership",
      icon: Landmark,
      href: "/leadership",
    });
  }

  return (
    <main className="dashboard-shell" style={{ "--primary": seasonAccent[season] } as React.CSSProperties}>
      <header className="dashboard-header">
        <button
          type="button"
          className="icon-button"
          aria-label={dictionary.common.actions}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <Menu size={22} />
        </button>
        <div className="header-title">
          <Church size={24} aria-hidden="true" />
          <div>
            <p className="eyebrow">{dictionary.appName}</p>
            <h1>{dictionary.navigation.dashboard}</h1>
          </div>
        </div>
        <div className="header-actions">
          <select
            className="locale-select"
            value={locale}
            onChange={(event) => setLocale(event.target.value as SupportedLocale)}
            aria-label="Language"
          >
            <option value="sw">Kiswahili</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="la">Latina</option>
          </select>
          <form action={logoutAction}>
            <button type="submit" className="icon-button" aria-label={locale === "sw" ? "Ondoka" : locale === "fr" ? "Déconnexion" : locale === "la" ? "Exi" : "Sign out"}>
              <LogOut size={20} />
            </button>
          </form>
        </div>
      </header>

      <nav className={menuOpen ? "dashboard-nav is-open" : "dashboard-nav"} aria-label={dictionary.navigation.dashboard}>
        {navItems.map((item, index) => (
          <Link className={index === 0 ? "nav-item active" : "nav-item"} key={item.label} href={item.href}>
            <item.icon size={18} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="dashboard-content">
        <section className="context-card">
          <div>
            <p className="dashboard-label">{dictionary.dashboard.activeContext}</p>
            <h2>{activeMembership ? contextName(activeMembership) : userName}</h2>
            {activeMembership ? <p>{roleLabel(activeMembership.role, locale)}</p> : null}
          </div>
          {memberships.length > 1 ? (
            <form action={switchContextAction} className="context-switcher">
              <label>
                <span>{dictionary.dashboard.context}</span>
                <select name="membershipId" defaultValue={activeMembership?.id}>
                  {memberships.map((membership) => (
                    <option key={membership.id} value={membership.id}>
                      {contextName(membership)} - {roleLabel(membership.role, locale)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="secondary-button">{dictionary.common.continue}</button>
            </form>
          ) : null}
        </section>

        <section className="dashboard-grid">
          <article className="dashboard-card" id="meetings">
            <div className="card-heading">
              <div>
                <p className="eyebrow">{dictionary.navigation.myArea}</p>
                <h2>{locale === "sw" ? `Karibu, ${userName}` : locale === "en" ? `Welcome, ${userName}` : locale === "fr" ? `Bienvenue, ${userName}` : `Salve, ${userName}`}</h2>
              </div>
              <Landmark size={24} />
            </div>
            {activeMembership ? (
              <dl className="summary-list">
                <div><dt>{dictionary.dashboard.activeContext}</dt><dd>{contextName(activeMembership)}</dd></div>
                <div><dt>{locale === "sw" ? "Wajibu" : locale === "en" ? "Role" : locale === "fr" ? "Fonction" : "Munus"}</dt><dd>{roleLabel(activeMembership.role, locale)}</dd></div>
              </dl>
            ) : (
              <p>{locale === "sw" ? "Hakuna nafasi ya uanachama iliyochaguliwa." : locale === "en" ? "No membership context is selected." : locale === "fr" ? "Aucun contexte d'adhésion sélectionné." : "Nullus contextus sodalitatis delectus est."}</p>
            )}
          </article>

          <article className="dashboard-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">{dictionary.navigation.meetings}</p>
                <h2>{locale === "sw" ? "Ratiba ijayo" : locale === "en" ? "Upcoming schedule" : locale === "fr" ? "Prochain calendrier" : "Hora agenda"}</h2>
              </div>
              <CalendarDays size={24} />
            </div>
            {upcomingMeetings.length ? (
              <div className="meeting-list">
                {upcomingMeetings.map((meeting) => (
                  <Link className="meeting-row" key={meeting.id} href={`/meetings/${meeting.id}`}>
                    <strong>{new Intl.DateTimeFormat(locale === "la" ? "la" : locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(meeting.meetingDate))}</strong>
                    <span>{meeting.hostName}</span>
                    {meeting.gospelRef ? <small>{meeting.gospelRef}</small> : null}
                  </Link>
                ))}
              </div>
            ) : (
              <p>{dictionary.empty.noResults}</p>
            )}
          </article>
        </section>
      </div>
    </main>
  );
}
