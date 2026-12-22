"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const seasonSchema = z.enum([
  "ORDINARY_TIME",
  "ADVENT",
  "LENT",
  "CHRISTMAS",
  "EASTER",
  "PENTECOST",
]);

const remittanceSchema = z.object({
  remittanceId: z.string().min(1),
});

async function getParishAdminMembership(userId: string) {
  return prisma.orgMembership.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: null,
      role: { in: ["PARISH_ADMIN", "PARISH_ACCOUNTANT"] },
      parishId: { not: null },
    },
  });
}

export async function setLiturgicalSeasonAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;

  const membership = await getParishAdminMembership(authenticated.user.id);
  if (!membership || membership.role !== "PARISH_ADMIN") return;

  const parsed = seasonSchema.safeParse(formData.get("season"));
  if (!parsed.success) return;

  const existing = await prisma.liturgicalConfig.findFirst({
    orderBy: { updatedAt: "desc" },
  });
  const config = existing
    ? await prisma.liturgicalConfig.update({
        where: { id: existing.id },
        data: { activeSeason: parsed.data },
      })
    : await prisma.liturgicalConfig.create({ data: { activeSeason: parsed.data } });

  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: membership.role,
      action: "SET_LITURGICAL_SEASON",
      entityType: "LiturgicalConfig",
      entityId: config.id,
      details: { activeSeason: parsed.data },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin/parish");
}

export async function confirmRemittanceAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;

  const membership = await getParishAdminMembership(authenticated.user.id);
  if (!membership || membership.role !== "PARISH_ADMIN") return;

  const parsed = remittanceSchema.safeParse({
    remittanceId: formData.get("remittanceId"),
  });
  if (!parsed.success) return;

  const remittance = await prisma.remittanceBatch.findFirst({
    where: {
      id: parsed.data.remittanceId,
      parishId: membership.parishId!,
      status: "SUBMITTED_TO_PARISH",
    },
  });
  if (!remittance) return;

  await prisma.remittanceBatch.update({
    where: { id: remittance.id },
    data: {
      status: "CONFIRMED",
      confirmedById: authenticated.user.id,
      confirmedAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: membership.role,
      action: "CONFIRM_REMITTANCE",
      entityType: "RemittanceBatch",
      entityId: remittance.id,
      details: { submittedAmountTzs: remittance.submittedAmountTzs },
    },
  });

  revalidatePath("/admin/parish");
  revalidatePath("/finance");
}
