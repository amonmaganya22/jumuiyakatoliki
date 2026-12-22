"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, requireSession } from "@/lib/session";

const membershipSchema = z.object({
  membershipId: z.string().min(1),
});

export async function switchContextAction(
  formData: FormData,
): Promise<void> {
  const authenticated = await requireSession();
  if (!authenticated) {
    return;
  }

  const parsed = membershipSchema.safeParse({
    membershipId: formData.get("membershipId"),
  });
  if (!parsed.success) {
    return;
  }

  const membership = await prisma.orgMembership.findFirst({
    where: {
      id: parsed.data.membershipId,
      userId: authenticated.user.id,
      isActive: true,
      endDate: null,
    },
  });
  if (!membership) {
    return;
  }

  await createSession({
    userId: authenticated.user.id,
    activeMembershipId: membership.id,
  });
  revalidatePath("/dashboard");
}
