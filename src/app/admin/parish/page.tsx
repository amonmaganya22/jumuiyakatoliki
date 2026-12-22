import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { confirmRemittanceAction, setLiturgicalSeasonAction } from "@/app/actions/parish";
import { ParishAdmin } from "@/app/admin/parish/parish-admin";

export default async function ParishAdminPage() {
  const authenticated = await requireSession();
  if (!authenticated) redirect("/login");

  const membership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      isActive: true,
      endDate: null,
      parishId: { not: null },
      role: { in: ["PARISH_ADMIN", "PARISH_ACCOUNTANT"] },
    },
  });
  if (!membership?.parishId) redirect("/dashboard");

  const [config, parish, remittances, auditLogs] = await Promise.all([
    prisma.liturgicalConfig.findFirst({ orderBy: { updatedAt: "desc" } }),
    prisma.parish.findUnique({
      where: { id: membership.parishId },
      include: {
        outstations: {
          include: {
            zones: {
              include: { jumuiya: { select: { id: true, name: true } } },
            },
          },
          orderBy: { name: "asc" },
        },
      },
    }),
    prisma.remittanceBatch.findMany({
      where: { parishId: membership.parishId },
      include: { jumuiya: { select: { name: true } } },
      orderBy: { id: "desc" },
      take: 30,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <main className="dashboard-shell">
      <header className="simple-header">
        <Link className="secondary-button" href="/dashboard">Rudi</Link>
        <h1>Usimamizi wa Parokia</h1>
      </header>
      <ParishAdmin
        parishName={parish?.name ?? ""}
        activeSeason={config?.activeSeason ?? "ORDINARY_TIME"}
        hierarchy={(parish?.outstations ?? []).map((outstation) => ({
          id: outstation.id,
          name: outstation.name,
          zones: outstation.zones.map((zone) => ({
            id: zone.id,
            name: zone.name,
            jumuiya: zone.jumuiya.map((community) => ({ id: community.id, name: community.name })),
          })),
        }))}
        remittances={remittances.map((record) => ({
          id: record.id,
          campaignName: record.campaignName,
          jumuiyaName: record.jumuiya.name,
          targetAmountTzs: record.targetAmountTzs,
          submittedAmountTzs: record.submittedAmountTzs,
          status: record.status,
        }))}
        auditLogs={auditLogs.map((log) => ({
          id: log.id,
          action: log.action,
          entityType: log.entityType,
          createdAt: log.createdAt,
        }))}
        canManageSeason={membership.role === "PARISH_ADMIN"}
        setSeasonAction={setLiturgicalSeasonAction}
        confirmRemittanceAction={confirmRemittanceAction}
      />
    </main>
  );
}
