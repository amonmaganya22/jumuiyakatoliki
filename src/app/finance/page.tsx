import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { recordContributionAction, submitRemittanceAction } from "@/app/actions/finance";
import { FinanceDashboard } from "@/app/finance/finance-dashboard";

export default async function FinancePage() {
  const authenticated = await requireSession();
  if (!authenticated) redirect("/login");

  const activeMembership = authenticated.user.memberships.find(
    (membership) => membership.id === authenticated.session.activeMembershipId,
  ) ?? authenticated.user.memberships[0];
  const jumuiyaId = activeMembership?.jumuiya?.id;

  if (!jumuiyaId) {
    return (
      <main className="dashboard-shell">
        <header className="simple-header">
          <Link className="secondary-button" href="/dashboard">Rudi</Link>
          <h1>Fedha za Jumuiya</h1>
        </header>
        <section className="meeting-layout"><p>Fedha zinapatikana ndani ya muktadha wa Jumuiya.</p></section>
      </main>
    );
  }

  const leadershipMembership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      jumuiyaId,
      isActive: true,
      endDate: null,
      role: {
        in: ["CHAIR", "VICE_CHAIR", "TREASURER", "VICE_TREASURER", "SECRETARY", "VICE_SECRETARY"],
      },
    },
  });

  const personalContributions = await prisma.contributionRecord.findMany({
    where: { jumuiyaId, memberId: authenticated.user.id },
    orderBy: { paymentDate: "desc" },
  });

  let aggregated: {
    internalTzs: number;
    remittanceTzs: number;
  } = { internalTzs: 0, remittanceTzs: 0 };
  let members: Array<{ id: string; fullName: string }> = [];
  let expenses: Array<{ id: string; description: string; amountTzs: number; expenseDate: Date }> = [];
  let remittances: Array<{
    id: string;
    campaignName: string;
    targetAmountTzs: number;
    submittedAmountTzs: number;
    status: string;
  }> = [];

  if (leadershipMembership) {
    const [internal, remittance, expenseRows, memberRows, remittanceRows] = await Promise.all([
      prisma.contributionRecord.aggregate({
        where: { jumuiyaId, fundType: "JUMUIYA_INTERNAL" },
        _sum: { amountTzs: true },
      }),
      prisma.contributionRecord.aggregate({
        where: { jumuiyaId, fundType: "PARISH_REMITTANCE" },
        _sum: { amountTzs: true },
      }),
      prisma.internalExpense.findMany({
        where: { jumuiyaId },
        orderBy: { expenseDate: "desc" },
        take: 10,
      }),
      prisma.orgMembership.findMany({
        where: { jumuiyaId, isActive: true, endDate: null, role: "MEMBER" },
        include: { user: { select: { id: true, fullName: true } } },
        orderBy: { user: { fullName: "asc" } },
      }),
      prisma.remittanceBatch.findMany({
        where: { jumuiyaId },
        orderBy: { id: "desc" },
        take: 10,
      }),
    ]);

    aggregated = {
      internalTzs: internal._sum.amountTzs ?? 0,
      remittanceTzs: remittance._sum.amountTzs ?? 0,
    };
    expenses = expenseRows.map((row) => ({
      id: row.id,
      description: row.description,
      amountTzs: row.amountTzs,
      expenseDate: row.expenseDate,
    }));
    members = memberRows.map((row) => ({ id: row.user.id, fullName: row.user.fullName }));
    remittances = remittanceRows.map((row) => ({
      id: row.id,
      campaignName: row.campaignName,
      targetAmountTzs: row.targetAmountTzs,
      submittedAmountTzs: row.submittedAmountTzs,
      status: row.status,
    }));
  }

  return (
    <main className="dashboard-shell">
      <header className="simple-header">
        <Link className="secondary-button" href="/dashboard">Rudi</Link>
        <h1>Fedha za Jumuiya</h1>
      </header>
      <FinanceDashboard
        isLeadership={Boolean(leadershipMembership)}
        personalContributions={personalContributions.map((row) => ({
          id: row.id,
          campaignName: row.campaignName,
          amountTzs: row.amountTzs,
          paymentDate: row.paymentDate,
          fundType: row.fundType,
        }))}
        aggregated={aggregated}
        expenses={expenses}
        members={members}
        remittances={remittances}
        recordContributionAction={recordContributionAction}
        submitRemittanceAction={submitRemittanceAction}
      />
    </main>
  );
}
