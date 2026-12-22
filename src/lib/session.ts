import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export type SessionUser = {
  userId: string;
  activeMembershipId: string | null;
};

const SESSION_COOKIE = "jumuiya_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export async function createSession(user: SessionUser): Promise<void> {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const signedValue = `${payload}.${sign(payload)}`;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signedValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const signedValue = cookieStore.get(SESSION_COOKIE)?.value;
  if (!signedValue) {
    return null;
  }

  const separatorIndex = signedValue.lastIndexOf(".");
  if (separatorIndex < 1) {
    return null;
  }

  const payload = signedValue.slice(0, separatorIndex);
  const signature = signedValue.slice(separatorIndex + 1);
  const expectedSignature = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<SessionUser>;
    if (typeof parsed.userId !== "string") {
      return null;
    }
    return {
      userId: parsed.userId,
      activeMembershipId:
        typeof parsed.activeMembershipId === "string"
          ? parsed.activeMembershipId
          : null,
    };
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      fullName: true,
      phone: true,
      email: true,
      isActive: true,
      memberships: {
        where: { isActive: true, endDate: null, approvalStatus: "APPROVED" },
        orderBy: { startDate: "desc" },
        include: {
          parish: { select: { id: true, name: true } },
          outstation: { select: { id: true, name: true } },
          zone: { select: { id: true, name: true } },
          jumuiya: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!user || !user.isActive) {
    await clearSession();
    return null;
  }

  return { session, user };
}
