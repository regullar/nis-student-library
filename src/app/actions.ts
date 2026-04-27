"use server";

import { ContentKind, MaterialStatus, Role } from "@prisma/client";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, requireRole, requireUser } from "@/lib/auth";
import { canViewMaterial } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase";
import {
  adminRoleSchema,
  moderationSchema,
  profileSchema,
  reportModerationSchema,
  ratingSchema,
  reportSchema,
  uploadSchema
} from "@/lib/validations";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function optionalString(formData: FormData, key: string) {
  const value = readString(formData, key).trim();
  return value.length > 0 ? value : undefined;
}

export async function uploadMaterialAction(formData: FormData) {
  const user = await requireUser();
  const parsed = uploadSchema.safeParse({
    kind: readString(formData, "kind"),
    title: readString(formData, "title"),
    description: readString(formData, "description"),
    subject: readString(formData, "subject"),
    grade: readString(formData, "grade"),
    type: optionalString(formData, "type"),
    adviceCategory: optionalString(formData, "adviceCategory"),
    content: optionalString(formData, "content"),
    language: readString(formData, "language"),
    isAnonymous: formData.get("isAnonymous") === "on"
  });

  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message ?? "Проверьте поля формы.");
  }

  const file = formData.get("file");
  let fileUrl: string | undefined;
  let fileName: string | undefined;
  let fileSize: number | undefined;

  if (parsed.data.kind === ContentKind.MATERIAL) {
    if (!(file instanceof File) || file.size === 0) {
      throw new Error("Добавьте PDF-файл.");
    }

    if (file.type !== "application/pdf") {
      throw new Error("Материалы пока принимаются только в PDF.");
    }

    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error("Файл должен быть меньше 20 MB.");
    }

    const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "materials";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${randomUUID()}-${safeName}`;
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      contentType: "application/pdf",
      upsert: false
    });

    if (error) {
      throw new Error(`Не удалось загрузить файл: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    fileUrl = data.publicUrl;
    fileName = file.name;
    fileSize = file.size;
  }

  await prisma.material.create({
    data: {
      kind: parsed.data.kind,
      title: parsed.data.title,
      description: parsed.data.description,
      subject: parsed.data.subject,
      grade: parsed.data.grade,
      type: parsed.data.kind === ContentKind.MATERIAL ? parsed.data.type : null,
      adviceCategory: parsed.data.kind === ContentKind.ADVICE ? parsed.data.adviceCategory : null,
      content: parsed.data.kind === ContentKind.ADVICE ? parsed.data.content : null,
      language: parsed.data.language,
      isAnonymous: parsed.data.isAnonymous,
      fileUrl,
      fileName,
      fileSize,
      authorId: user.id,
      status: "PENDING"
    }
  });

  revalidatePath("/profile");
  revalidatePath("/moderation");
  revalidatePath(parsed.data.kind === ContentKind.ADVICE ? "/advice" : "/materials");
  redirect("/profile?notice=uploaded");
}

export async function toggleFavoriteAction(formData: FormData) {
  const user = await requireUser();
  const materialId = readString(formData, "materialId");

  const existing = await prisma.favorite.findUnique({
    where: { userId_materialId: { userId: user.id, materialId } }
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath(`/materials/${materialId}`);
    revalidatePath("/profile");
    redirect(`/materials/${materialId}?notice=favorite-removed`);
  } else {
    await prisma.favorite.create({ data: { userId: user.id, materialId } });
    revalidatePath(`/materials/${materialId}`);
    revalidatePath("/profile");
    redirect(`/materials/${materialId}?notice=favorite-added`);
  }
}

export async function rateMaterialAction(formData: FormData) {
  const user = await requireUser();
  const parsed = ratingSchema.parse({
    materialId: readString(formData, "materialId"),
    value: readString(formData, "value")
  });

  await prisma.rating.upsert({
    where: { userId_materialId: { userId: user.id, materialId: parsed.materialId } },
    update: { value: parsed.value },
    create: { userId: user.id, materialId: parsed.materialId, value: parsed.value }
  });

  const aggregate = await prisma.rating.aggregate({
    where: { materialId: parsed.materialId },
    _avg: { value: true },
    _count: { value: true }
  });

  await prisma.material.update({
    where: { id: parsed.materialId },
    data: {
      ratingAvg: aggregate._avg.value ?? 0,
      ratingCount: aggregate._count.value
    }
  });

  revalidatePath(`/materials/${parsed.materialId}`);
  redirect(`/materials/${parsed.materialId}?notice=rated`);
}

export async function reportMaterialAction(formData: FormData) {
  const user = await requireUser();
  const parsed = reportSchema.safeParse({
    materialId: readString(formData, "materialId"),
    reason: readString(formData, "reason")
  });

  if (!parsed.success) {
    const materialId = readString(formData, "materialId");
    redirect(`/materials/${materialId}?notice=report-invalid`);
  }

  await prisma.report.create({
    data: {
      userId: user.id,
      materialId: parsed.data.materialId,
      reason: parsed.data.reason
    }
  });

  revalidatePath(`/materials/${parsed.data.materialId}`);
  revalidatePath("/moderation");
  redirect(`/materials/${parsed.data.materialId}?notice=reported`);
}

export async function moderateReportAction(formData: FormData) {
  await requireRole([Role.MODERATOR, Role.ADMIN]);
  const parsed = reportModerationSchema.parse({
    reportId: readString(formData, "reportId"),
    status: readString(formData, "status"),
    hideMaterial: formData.get("hideMaterial") === "on"
  });

  const report = await prisma.report.update({
    where: { id: parsed.reportId },
    data: { status: parsed.status },
    select: { materialId: true }
  });

  if (parsed.hideMaterial) {
    await prisma.material.update({
      where: { id: report.materialId },
      data: { status: MaterialStatus.HIDDEN }
    });
  }

  revalidatePath("/moderation");
  revalidatePath(`/materials/${report.materialId}`);
}

export async function moderateMaterialAction(formData: FormData) {
  await requireRole([Role.MODERATOR, Role.ADMIN]);
  const parsed = moderationSchema.parse({
    materialId: readString(formData, "materialId"),
    status: readString(formData, "status"),
    rejectionReason: optionalString(formData, "rejectionReason"),
    subject: optionalString(formData, "subject"),
    grade: optionalString(formData, "grade"),
    type: optionalString(formData, "type"),
    adviceCategory: optionalString(formData, "adviceCategory")
  });

  await prisma.material.update({
    where: { id: parsed.materialId },
    data: {
      status: parsed.status as MaterialStatus,
      rejectionReason: parsed.status === "REJECTED" ? (parsed.rejectionReason ?? "Причина не указана") : null,
      subject: parsed.subject,
      grade: parsed.grade,
      type: parsed.type,
      adviceCategory: parsed.adviceCategory
    }
  });

  revalidatePath("/moderation");
  revalidatePath(`/materials/${parsed.materialId}`);
}

export async function incrementDownloadAction(formData: FormData) {
  const materialId = readString(formData, "materialId");
  const user = await getCurrentUser();
  const existing = await prisma.material.findUnique({ where: { id: materialId } });

  if (!existing || !canViewMaterial(user, existing) || !existing.fileUrl) {
    notFound();
  }

  const material = await prisma.material.update({
    where: { id: materialId },
    data: { downloads: { increment: 1 } },
    select: { fileUrl: true }
  });

  if (!material.fileUrl) {
    notFound();
  }

  revalidatePath(`/materials/${materialId}`);
  redirect(material.fileUrl);
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.parse({
    name: optionalString(formData, "name"),
    bio: optionalString(formData, "bio"),
    school: optionalString(formData, "school"),
    city: optionalString(formData, "city"),
    profileGrade: optionalString(formData, "profileGrade"),
    telegram: optionalString(formData, "telegram")
  });

  await prisma.user.update({
    where: { id: user.id },
    data: parsed
  });

  revalidatePath("/profile");
  redirect("/profile?notice=profile-updated");
}

export async function updateUserRoleAction(formData: FormData) {
  await requireRole([Role.ADMIN]);
  const parsed = adminRoleSchema.parse({
    userId: readString(formData, "userId"),
    role: readString(formData, "role")
  });

  await prisma.user.update({
    where: { id: parsed.userId },
    data: { role: parsed.role }
  });

  revalidatePath("/admin");
}

export async function deleteMaterialAction(formData: FormData) {
  await requireRole([Role.ADMIN]);
  const materialId = readString(formData, "materialId");

  await prisma.material.delete({ where: { id: materialId } });

  revalidatePath("/admin");
  revalidatePath("/materials");
  revalidatePath("/advice");
}
