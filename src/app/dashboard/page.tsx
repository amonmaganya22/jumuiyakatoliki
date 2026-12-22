import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { Dashboard } from "@/app/dashboard/dashboard";

export default async function DashboardPage() {
  const authenticated = await requireSession();
  if (!authenticated) {
    redirect("/login");
  }

  const { user } = authenticated;
  const activeMembership = user.memberships.find(
    (membership) => membership.id === authenticated.session.activeMembershipId,
  ) ?? user.memberships[0];

  const liturgicalConfig = await prisma.liturgicalConfig.findFirst({
    orderBy: { updatedAt: "desc" },
  });

  const jumuiyaId = activeMembership?.jumuiya?.id;
  const upcomingMeetings = jumuiyaId
    ? await prisma.jumuiyaMeeting.findMany({
        where: {
          jumuiyaId,
          meetingDate: { gte: new Date() },
        },
        include: {
          announcements: {
            where: { status: { in: ["ACTIVE", "CARRIED_OVER"] } },
            select: { id: true, title: true, groupTag: true },
          },
        },
        orderBy: { meetingDate: "asc" },
        take: 5,
      })
    : [];

  return (
    <Dashboard
      userName={user.fullName}
      memberships={user.memberships}
      activeMembershipId={activeMembership?.id ?? null}
      season={liturgicalConfig?.activeSeason ?? "ORDINARY_TIME"}
      upcomingMeetings={upcomingMeetings}
    />
  );
}
