"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Users } from "lucide-react";

type AgendaItem = {
  id: string;
  itemType: "OPENING_PRAYER" | "GOSPEL_READING" | "REFLECTION" | "ATTENDANCE" | "CLOSING_PRAYER" | "ANNOUNCEMENTS";
  sortOrder: number;
};

type Props = {
  meeting: {
    id: string;
    meetingDate: Date;
    hostName: string;
    openingPrayerText: string | null;
    gospelRef: string | null;
    reflectionNotes: string | null;
    closingPrayerText: string | null;
  };
  agenda: AgendaItem[];
  announcements: Array<{ id: string; title: string; details: string; groupTag: string; status: string }>;
  attendance: Array<{ userId: string; fullName: string; status: string }>;
  canEdit: boolean;
  carryOverAction: (formData: FormData) => void | Promise<void>;
};

const agendaLabels: Record<AgendaItem["itemType"], string> = {
  OPENING_PRAYER: "Sala ya Mwanzo",
  GOSPEL_READING: "Injili",
  REFLECTION: "Tafakari",
  ATTENDANCE: "Mahudhurio",
  CLOSING_PRAYER: "Sala ya Mwisho",
  ANNOUNCEMENTS: "Matangazo",
};

export function MeetingRunner({ meeting, agenda, announcements, attendance, canEdit, carryOverAction }: Props) {
  const [step, setStep] = useState(0);
  const activeItem = agenda[step];

  return (
    <div className="meeting-layout">
      <aside className="step-list" aria-label="Mpangilio wa kikao">
        {agenda.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={index === step ? "step-item active" : "step-item"}
            onClick={() => setStep(index)}
          >
            <span>{index + 1}</span>
            {agendaLabels[item.itemType]}
            {index < step ? <Check size={16} /> : null}
          </button>
        ))}
      </aside>

      <section className="meeting-panel">
        {activeItem ? (
          <>
            <p className="eyebrow">
              {new Intl.DateTimeFormat("sw-TZ", { dateStyle: "full", timeStyle: "short" }).format(new Date(meeting.meetingDate))}
            </p>
            <h2>{agendaLabels[activeItem.itemType]}</h2>

            {activeItem.itemType === "OPENING_PRAYER" ? (
              <p className="long-copy">{meeting.openingPrayerText ?? "Sala ya mwanzo inataarifiwa na mwanajumuiya."}</p>
            ) : null}
            {activeItem.itemType === "GOSPEL_READING" ? (
              <div className="gospel-card"><strong>{meeting.gospelRef ?? "Soma Injili ya siku."}</strong></div>
            ) : null}
            {activeItem.itemType === "REFLECTION" ? (
              <p className="long-copy">{meeting.reflectionNotes ?? "Hakuna tafakari iliyowekwa."}</p>
            ) : null}
            {activeItem.itemType === "CLOSING_PRAYER" ? (
              <p className="long-copy">{meeting.closingPrayerText ?? "Sala ya mwisho inataarifiwa na mwanajumuiya."}</p>
            ) : null}
            {activeItem.itemType === "ATTENDANCE" ? (
              <div className="attendance-list">
                {canEdit ? attendance.map((member) => (
                  <div className="attendance-row" key={member.userId}>
                    <Users size={18} />
                    <span>{member.fullName}</span>
                    <strong>{member.status}</strong>
                  </div>
                )) : <p>Mahudhurio yanaweza kuonekana na uongozi wa Jumuiya tu.</p>}
              </div>
            ) : null}
            {activeItem.itemType === "ANNOUNCEMENTS" ? (
              <div className="announcement-list">
                {announcements.map((announcement) => (
                  <article className="announcement-card" key={announcement.id}>
                    <span className="status-badge">{announcement.groupTag}</span>
                    <h3>{announcement.title}</h3>
                    <p>{announcement.details}</p>
                  </article>
                ))}
                {canEdit ? (
                  <form action={carryOverAction}>
                    <input type="hidden" name="meetingId" value={meeting.id} />
                    <button className="secondary-button" type="submit">Hamisha Matangazo Yasiyotatuliwa</button>
                  </form>
                ) : null}
              </div>
            ) : null}

            <div className="step-actions">
              <button type="button" className="secondary-button" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
                <ChevronLeft size={18} /> Rudi
              </button>
              <button type="button" className="primary-button" disabled={step >= agenda.length - 1} onClick={() => setStep((value) => value + 1)}>
                Endelea <ChevronRight size={18} />
              </button>
            </div>
          </>
        ) : (
          <p className="empty-state">Hakuna hatua za kikao zilizopangwa.</p>
        )}
      </section>
    </div>
  );
}
