import type { Material, Role, User } from "@prisma/client";

export function canModerate(user: User | null) {
  return user?.role === "MODERATOR" || user?.role === "ADMIN";
}

export function canAdmin(user: User | null) {
  return user?.role === "ADMIN";
}

export function canViewMaterial(user: User | null, material: Pick<Material, "authorId" | "status">) {
  if (material.status === "APPROVED") {
    return true;
  }

  if (user && material.authorId === user.id) {
    return true;
  }

  return canModerate(user);
}

export const roleLabels: Record<Role, string> = {
  USER: "User",
  MODERATOR: "Moderator",
  ADMIN: "Admin"
};
