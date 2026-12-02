import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "globalscholars-super-secret-jwt-key-2026"
);

export const SESSION_COOKIE = "gs_session";

export interface SessionPayload {
  userId: number;
  username: string;
  isSiteAdmin: boolean;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (typeof payload.userId !== "number" || typeof payload.username !== "string") {
      return null;
    }
    return {
      userId: payload.userId,
      username: payload.username,
      isSiteAdmin: Boolean(payload.isSiteAdmin),
    };
  } catch {
    return null;
  }
}

export const getSessionPayload = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
});

export const getHeaderUser = cache(async () => {
  const payload = await getSessionPayload();
  if (!payload) return null;

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      username: true,
      givenName: true,
      familyName: true,
      isSiteAdmin: true,
    },
  });
});

export const getSessionUser = cache(async () => {
  const payload = await getSessionPayload();
  if (!payload) return null;

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      username: true,
      email: true,
      givenName: true,
      familyName: true,
      preferredName: true,
      affiliation: true,
      country: true,
      orcid: true,
      isSiteAdmin: true,
      locale: true,
      journalRoles: {
        include: {
          journal: {
            select: { id: true, slug: true, abbreviation: true, name: true },
          },
        },
      },
    },
  });
});
