import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase";
import type { Role, User } from "@prisma/client";

export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const hasSupabaseSession = cookieStore
      .getAll()
      .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"));

    if (!hasSupabaseSession) {
      return null;
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return null;
    }

    const name =
      typeof user.user_metadata.name === "string"
        ? user.user_metadata.name
        : typeof user.user_metadata.full_name === "string"
          ? user.user_metadata.full_name
          : null;

    return prisma.user.upsert({
      where: { id: user.id },
      update: { email: user.email, name },
      create: { id: user.id, email: user.email, name }
    });
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(roles: Role[]): Promise<User> {
  const user = await requireUser();

  if (!roles.includes(user.role)) {
    redirect("/materials");
  }

  return user;
}
