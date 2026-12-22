"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const carryOverSchema = z.object({
  meetingId: z.string().min(1),
});

const meetingEditors = new Set([
  "CHAIR",
  "VICE_CHAIR",
  "SECRETARY",
  "VICE_SECRETARY",
  "ZONE_LEADER",
  "OUTSTATION_ADMIN",
  "PARISH_ADMIN",
]);

export async function carryOverAnnouncementAction(formData: FormData): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) return;

  const parsed = carryOverSchema.safeParse({ meetingId: formData.get("meetingId") });
  if (!parsed.success) return;

  const meeting = await prisma.jumuiyaMeeting.findUnique({
    where: { id: parsed.data.meetingId },
    select: { id: true, jumuiyaId: true, meetingDate: true },
  });
  if (!meeting) return;

  const membership = await prisma.orgMembership.findFirst({
    where: {
      userId: authenticated.user.id,
      isActive: true,
      endDate: null,
      jumuiyaId: meeting.jumuiyaId,
      role: { in: ["CHAIR", "VICE_CHAIR", "SECRETARY", "VICE_SECRETARY"] },
    },
  });
  if (!membership) return;

  const unresolved = await prisma.meetingAnnouncement.findMany({
    where: {
      meetingId: meeting.id,
      status: { in: ["ACTIVE", "CARRIED_OVER"] },
    },
  });

  for (const announcement of unresolved) {
    await prisma.meetingAnnouncement.update({
      where: { id: announcement.id },
      data: { status: "CARRIED_OVER" },
    });
    await prisma.meetingAnnouncement.create({
      data: {
        meetingId: meeting.id,
        carriedFromId: announcement.id,
        title: announcement.title,
        details: announcement.details,
        groupTag: announcement.groupTag,
        status: "CARRIED_OVER",
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: authenticated.user.id,
      roleAtTime: membership.role,
      action: "CARRY_OVER_ANNOUNCEMENTS",
      entityType: "JumuiyaMeeting",
      entityId: meeting.id,
      details: { count: unresolved.length },
    },
  });

  revalidatePath(`/meetings/${meeting.id}`);
}
