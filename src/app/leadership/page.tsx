import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { approveMemberAction, rejectMemberAction, assignRoleAction } from "@/app/actions/leadership";
import { LeadershipPortal } from "@/app/leadership/leadership-portal";

export default async function LeadershipPage() {
  const authenticated = await requireSession();
  if (!authenticated) redirect("/login");

  const chairMembership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      role: "CHAIR",
      isActive: true,
      approvalStatus: "APPROVED",
      endDate: null,
      jumuiyaId: { not: null },
    },
  });
  if (!chairMembership?.jumuiyaId) redirect("/dashboard");

  const [jumuiya, pending, members] = await Promise.all([
    prisma.jumuiya.findUnique({
      where: { id: chairMembership.jumuiyaId },
      select: { id: true, name: true },
    }),
    prisma.orgMembership.findMany({
      where: {
        jumuiyaId: chairMembership.jumuiyaId,
        approvalStatus: "PENDING",
      },
      include: { user: { select: { id: true, fullName: true, phone: true } } },
      orderBy: { startDate: "desc" },
    }),
    prisma.orgMembership.findMany({
      where: {
        jumuiyaId: chairMembership.jumuiyaId,
        isActive: true,
        approvalStatus: "APPROVED",
      },
      include: { user: { select: { id: true, fullName: true, phone: true } } },
      orderBy: { user: { fullName: "asc" } },
    }),
  ]);

  return (
    <main className="dashboard-shell">
      <header className="simple-header">
        <Link className="secondary-button" href="/dashboard">Rudi</Link>
        <h1>Uongozi wa Jumuiya</h1>
      </header>
      <LeadershipPortal
        jumuiyaName={jumuiya?.name ?? ""}
        pending={pending.map((item) => ({
          id: item.id,
          fullName: item.user.fullName,
          phone: item.user.phone,
        }))}
        members={members.map((item) => ({
          id: item.id,
          fullName: item.user.fullName,
          phone: item.user.phone,
          role: item.role,
        }))}
        approveAction={approveMemberAction}
        rejectAction={rejectMemberAction}
        assignRoleAction={assignRoleAction}
      />
    </main>
  );
}
