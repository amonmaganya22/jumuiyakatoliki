import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { carryOverAnnouncementAction } from "@/app/actions/meeting";
import { MeetingRunner } from "@/app/meetings/[id]/meeting-runner";

export default async function MeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const authenticated = await requireSession();
  if (!authenticated) redirect("/login");

  const { id } = await params;
  const meeting = await prisma.jumuiyaMeeting.findUnique({
    where: { id },
    include: {
      jumuiya: true,
      agendaItems: { orderBy: { sortOrder: "asc" } },
      announcements: { orderBy: { id: "asc" } },
      attendanceRecords: {
        include: { user: { select: { id: true, fullName: true } } },
        orderBy: { user: { fullName: "asc" } },
      },
    },
  });

  if (!meeting) redirect("/dashboard");

  const membership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      isActive: true,
      endDate: null,
      jumuiyaId: meeting.jumuiyaId,
    },
  });
  if (!membership) redirect("/dashboard");

  const canEdit = [
    "CHAIR",
    "VICE_CHAIR",
    "SECRETARY",
    "VICE_SECRETARY",
    "ZONE_LEADER",
    "OUTSTATION_ADMIN",
    "PARISH_ADMIN",
  ].includes(membership.role);

  const agenda = meeting.agendaItems.length
    ? meeting.agendaItems
    : await prisma.meetingAgendaItem.findMany({
        where: { jumuiyaId: meeting.jumuiyaId, meetingId: null },
        orderBy: { sortOrder: "asc" },
      });

  return (
    <main className="dashboard-shell">
      <header className="simple-header">
        <Link className="secondary-button" href="/dashboard">Rudi</Link>
        <h1>{meeting.jumuiya.name}</h1>
      </header>
      <MeetingRunner
        meeting={{
          id: meeting.id,
          meetingDate: meeting.meetingDate,
          hostName: meeting.hostName,
          openingPrayerText: meeting.openingPrayerText,
          gospelRef: meeting.gospelRef,
          reflectionNotes: meeting.reflectionNotes,
          closingPrayerText: meeting.closingPrayerText,
        }}
        agenda={agenda.map((item) => ({ id: item.id, itemType: item.itemType, sortOrder: item.sortOrder }))}
        announcements={meeting.announcements.map((item) => ({
          id: item.id,
          title: item.title,
          details: item.details,
          groupTag: item.groupTag,
          status: item.status,
        }))}
        attendance={canEdit
          ? meeting.attendanceRecords.map((item) => ({
              userId: item.userId,
              fullName: item.user.fullName,
              status: item.status,
            }))
          : []}
        canEdit={canEdit}
        carryOverAction={carryOverAnnouncementAction}
      />
    </main>
  );
}
