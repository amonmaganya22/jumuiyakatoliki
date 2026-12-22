"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearSession, createSession } from "@/lib/session";

const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Identifier is required"),
  password: z.string().min(4, "Password or PIN is required"),
});

export type LoginState = {
  error: string | null;
};

const signupSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  phone: z.string().trim().min(9).max(20),
  password: z.string().min(6).max(100),
  jumuiyaId: z.string().min(1),
});

export type SignupState = {
  error: string | null;
  success: string | null;
};

export async function signupAction(
  _previousState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    jumuiyaId: formData.get("jumuiyaId"),
  });
  if (!parsed.success) {
    return { error: "Tafadhali jaza taarifa zote kwa usahihi.", success: null };
  }

  const existing = await prisma.user.findUnique({
    where: { phone: parsed.data.phone },
  });
  if (existing) {
    return { error: "Namba hii ya simu tayari imesajiliwa.", success: null };
  }

  const jumuiya = await prisma.jumuiya.findUnique({
    where: { id: parsed.data.jumuiyaId },
    include: { zone: { include: { outstation: true } } },
  });
  if (!jumuiya) {
    return { error: "Jumuiya iliyochaguliwa haipo.", success: null };
  }

  const passwordHash = await hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: { fullName: parsed.data.fullName, phone: parsed.data.phone, passwordHash },
  });

  await prisma.orgMembership.create({
    data: {
      userId: user.id,
      role: "MEMBER",
      jumuiyaId: jumuiya.id,
      zoneId: jumuiya.zoneId,
      outstationId: jumuiya.zone.outstationId,
      parishId: jumuiya.zone.outstation.parishId,
      isActive: false,
      approvalStatus: "PENDING",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      roleAtTime: "MEMBER",
      action: "SUBMIT_MEMBERSHIP_REQUEST",
      entityType: "OrgMembership",
      entityId: user.id,
      details: { jumuiyaId: jumuiya.id, status: "PENDING" },
    },
  });

  return {
    error: null,
    success: "Usajili umepokelewa. Mwenyekiti atakuidhinisha kabla ya kuingia.",
  };
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Taarifa za kuingia si sahihi." };
  }

  const identifier = parsed.data.identifier;
  const user = await prisma.user.findFirst({
    where: {
      isActive: true,
      OR: [{ phone: identifier }, { email: { equals: identifier, mode: "insensitive" } }],
    },
    include: {
      memberships: {
        where: { isActive: true, endDate: null, approvalStatus: "APPROVED" },
        orderBy: { startDate: "desc" },
        take: 1,
      },
    },
  });

  if (!user) {
    return { error: "Taarifa za kuingia si sahihi." };
  }

  const passwordMatches = await compare(parsed.data.password, user.passwordHash);
  if (!passwordMatches) {
    return { error: "Taarifa za kuingia si sahihi." };
  }
  if (user.memberships.length === 0) {
    return { error: "Akaunti yako bado isubiri uidhinishaji wa Mwenyekiti." };
  }

  await createSession({
    userId: user.id,
    activeMembershipId: user.memberships[0]?.id ?? null,
  });

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
