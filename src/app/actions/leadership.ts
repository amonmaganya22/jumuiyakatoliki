"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { OrgRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const membershipActionSchema = z.object({
  membershipId: z.string().min(1),
});

const roleSchema = z.object({
  membershipId: z.string().min(1),
  role: z.enum([
    "MEMBER",
    "VICE_CHAIR",
    "SECRETARY",
    "VICE_SECRETARY",
    "TREASURER",
    "VICE_TREASURER",
    "YOUTH_REP",
    "WOMEN_REP",
    "COMMITTEE_MEMBER",
  ]),
});

async function requireChair(userId: string) {
  return prisma.orgMembership.findFirst({
    where: {
      userId,
      role: "CHAIR",
      isActive: true,
      approvalStatus: "APPROVED",
      endDate: null,
      jumuiyaId: { not: null },
    },
  });
}

export async function approveMemberAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;
  const chair = await requireChair(authenticated.user.id);
  if (!chair?.jumuiyaId) return;

  const parsed = membershipActionSchema.safeParse({ membershipId: formData.get("membershipId") });
  if (!parsed.success) return;

  const membership = await prisma.orgMembership.findFirst({
    where: {
      id: parsed.data.membershipId,
      jumuiyaId: chair.jumuiyaId,
      role: "MEMBER",
      approvalStatus: "PENDING",
    },
  });
  if (!membership) return;

  await prisma.orgMembership.update({
    where: { id: membership.id },
    data: {
      isActive: true,
      approvalStatus: "APPROVED",
      approvedById: authenticated.user.id,
      approvedAt: new Date(),
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: "CHAIR",
      action: "APPROVE_MEMBER",
      entityType: "OrgMembership",
      entityId: membership.id,
      details: { jumuiyaId: chair.jumuiyaId },
    },
  });
  revalidatePath("/leadership");
}

export async function rejectMemberAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;
  const chair = await requireChair(authenticated.user.id);
  if (!chair?.jumuiyaId) return;

  const parsed = membershipActionSchema.safeParse({ membershipId: formData.get("membershipId") });
  if (!parsed.success) return;
  const membership = await prisma.orgMembership.findFirst({
    where: {
      id: parsed.data.membershipId,
      jumuiyaId: chair.jumuiyaId,
      role: "MEMBER",
      approvalStatus: "PENDING",
    },
  });
  if (!membership) return;

  await prisma.orgMembership.update({
    where: { id: membership.id },
    data: {
      isActive: false,
      approvalStatus: "REJECTED",
      approvedById: authenticated.user.id,
      approvedAt: new Date(),
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: "CHAIR",
      action: "REJECT_MEMBER",
      entityType: "OrgMembership",
      entityId: membership.id,
      details: { jumuiyaId: chair.jumuiyaId },
    },
  });
  revalidatePath("/leadership");
}

export async function assignRoleAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;
  const chair = await requireChair(authenticated.user.id);
  if (!chair?.jumuiyaId) return;

  const parsed = roleSchema.safeParse({
    membershipId: formData.get("membershipId"),
    role: formData.get("role"),
  });
  if (!parsed.success) return;

  const membership = await prisma.orgMembership.findFirst({
    where: {
      id: parsed.data.membershipId,
      jumuiyaId: chair.jumuiyaId,
      isActive: true,
      approvalStatus: "APPROVED",
    },
  });
  if (!membership) return;

  await prisma.orgMembership.update({
    where: { id: membership.id },
    data: { role: parsed.data.role as OrgRole },
  });
  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: "CHAIR",
      action: "ASSIGN_ROLE",
      entityType: "OrgMembership",
      entityId: membership.id,
      details: { role: parsed.data.role, jumuiyaId: chair.jumuiyaId },
    },
  });
  revalidatePath("/leadership");
}
