"use server";

import { revalidatePath } from "next/cache";
import { OrgRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const contributionSchema = z.object({
  memberId: z.string().min(1),
  fundType: z.enum(["JUMUIYA_INTERNAL", "PARISH_REMITTANCE"]),
  campaignName: z.string().trim().min(2).max(120),
  amountTzs: z.coerce.number().int().positive(),
  paymentDate: z.coerce.date(),
  receiptRef: z.string().trim().max(100).optional(),
});

const remittanceSchema = z.object({
  campaignName: z.string().trim().min(2).max(120),
  targetAmountTzs: z.coerce.number().int().positive(),
  submittedAmountTzs: z.coerce.number().int().nonnegative(),
  paymentRef: z.string().trim().max(100).optional(),
});

const leadershipRoles: OrgRole[] = [
  "CHAIR",
  "VICE_CHAIR",
  "TREASURER",
  "VICE_TREASURER",
  "SECRETARY",
  "VICE_SECRETARY",
];

async function activeJumuiyaMembership(userId: string) {
  return prisma.orgMembership.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: null,
      jumuiyaId: { not: null },
      role: { in: leadershipRoles },
    },
  });
}

export async function recordContributionAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;

  const parsed = contributionSchema.safeParse({
    memberId: formData.get("memberId"),
    fundType: formData.get("fundType"),
    campaignName: formData.get("campaignName"),
    amountTzs: formData.get("amountTzs"),
    paymentDate: formData.get("paymentDate"),
    receiptRef: formData.get("receiptRef") || undefined,
  });
  if (!parsed.success) return;

  const leadership = await activeJumuiyaMembership(authenticated.user.id);
  if (!leadership?.jumuiyaId) return;

  const member = await prisma.orgMembership.findFirst({
    where: {
      userId: parsed.data.memberId,
      jumuiyaId: leadership.jumuiyaId,
      isActive: true,
      endDate: null,
    },
  });
  if (!member) return;

  const contribution = await prisma.contributionRecord.create({
    data: {
      jumuiyaId: leadership.jumuiyaId,
      memberId: parsed.data.memberId,
      fundType: parsed.data.fundType,
      campaignName: parsed.data.campaignName,
      amountTzs: parsed.data.amountTzs,
      paymentDate: parsed.data.paymentDate,
      receiptRef: parsed.data.receiptRef,
      recordedById: authenticated.user.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: leadership.role,
      action: "RECORD_CONTRIBUTION",
      entityType: "ContributionRecord",
      entityId: contribution.id,
      details: {
        jumuiyaId: leadership.jumuiyaId,
        fundType: parsed.data.fundType,
        amountTzs: parsed.data.amountTzs,
      },
    },
  });

  revalidatePath("/finance");
}

export async function submitRemittanceAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;

  const parsed = remittanceSchema.safeParse({
    campaignName: formData.get("campaignName"),
    targetAmountTzs: formData.get("targetAmountTzs"),
    submittedAmountTzs: formData.get("submittedAmountTzs"),
    paymentRef: formData.get("paymentRef") || undefined,
  });
  if (!parsed.success) return;
  if (parsed.data.submittedAmountTzs > parsed.data.targetAmountTzs) return;

  const membership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      isActive: true,
      endDate: null,
      jumuiyaId: { not: null },
      role: { in: leadershipRoles },
    },
  });
  if (!membership?.jumuiyaId) return;

  const jumuiya = await prisma.jumuiya.findUnique({
    where: { id: membership.jumuiyaId },
    include: { zone: { include: { outstation: true } } },
  });
  if (!jumuiya) return;

  const zone = jumuiya.zone;
  const outstation = zone.outstation;
  const remittance = await prisma.remittanceBatch.create({
    data: {
      jumuiyaId: membership.jumuiyaId!,
      zoneId: zone.id,
      outstationId: outstation.id,
      parishId: outstation.parishId,
      campaignName: parsed.data.campaignName,
      targetAmountTzs: parsed.data.targetAmountTzs,
      submittedAmountTzs: parsed.data.submittedAmountTzs,
      status: "SUBMITTED_TO_PARISH",
      paymentRef: parsed.data.paymentRef,
      submittedById: authenticated.user.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: membership.role,
      action: "SUBMIT_REMITTANCE",
      entityType: "RemittanceBatch",
      entityId: remittance.id,
      details: {
        jumuiyaId: membership.jumuiyaId,
        submittedAmountTzs: parsed.data.submittedAmountTzs,
      },
    },
  });

  revalidatePath("/finance");
  revalidatePath("/admin/parish");
}
