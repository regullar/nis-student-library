import { AdviceCategory, ContentKind, Grade, MaterialStatus, MaterialType, ReportStatus, Role } from "@prisma/client";
import { z } from "zod";

export const gradeOptions = [
  Grade.GRADE_7,
  Grade.GRADE_8,
  Grade.GRADE_9,
  Grade.GRADE_10,
  Grade.GRADE_11,
  Grade.GRADE_12
] as const;

export const typeOptions = [
  MaterialType.ESSAY,
  MaterialType.PROJECT,
  MaterialType.PRESENTATION,
  MaterialType.CHEATSHEET,
  MaterialType.NOTES,
  MaterialType.SOR_SOCH,
  MaterialType.OLYMPIAD
] as const;

export const contentKindOptions = [ContentKind.MATERIAL, ContentKind.ADVICE] as const;

export const adviceCategoryOptions = [
  AdviceCategory.STUDY_PLAN,
  AdviceCategory.EXAM_PREP,
  AdviceCategory.MOTIVATION,
  AdviceCategory.TIME_MANAGEMENT,
  AdviceCategory.SUBJECT_TIPS,
  AdviceCategory.SCHOOL_LIFE,
  AdviceCategory.RESOURCES
] as const;

export const languageOptions = ["Русский", "Қазақша", "English"] as const;

export const gradeLabels: Record<Grade, string> = {
  GRADE_7: "7 класс",
  GRADE_8: "8 класс",
  GRADE_9: "9 класс",
  GRADE_10: "10 класс",
  GRADE_11: "11 класс",
  GRADE_12: "12 класс"
};

export const materialTypeLabels: Record<MaterialType, string> = {
  ESSAY: "Эссе",
  PROJECT: "Проект",
  PRESENTATION: "Презентация",
  CHEATSHEET: "Шпаргалка",
  NOTES: "Конспект",
  SOR_SOCH: "СОР/СОЧ",
  OLYMPIAD: "Олимпиада"
};

export const contentKindLabels: Record<ContentKind, string> = {
  MATERIAL: "Материал",
  ADVICE: "Совет"
};

export const adviceCategoryLabels: Record<AdviceCategory, string> = {
  STUDY_PLAN: "План учебы",
  EXAM_PREP: "Подготовка к экзаменам",
  MOTIVATION: "Мотивация",
  TIME_MANAGEMENT: "Тайм-менеджмент",
  SUBJECT_TIPS: "Советы по предмету",
  SCHOOL_LIFE: "Школьная жизнь",
  RESOURCES: "Полезные ресурсы"
};

export const materialStatusLabels: Record<MaterialStatus, string> = {
  PENDING: "На проверке",
  APPROVED: "Проверено",
  REJECTED: "Отклонено",
  HIDDEN: "Скрыто"
};

export const uploadSchema = z
  .object({
    kind: z.nativeEnum(ContentKind).default(ContentKind.MATERIAL),
    title: z.string().min(4, "Минимум 4 символа").max(120, "До 120 символов"),
    description: z.string().min(10, "Минимум 10 символов").max(1200, "До 1200 символов"),
    subject: z.string().min(2, "Укажите предмет").max(80, "Слишком длинное название"),
    grade: z.nativeEnum(Grade),
    type: z.nativeEnum(MaterialType).optional(),
    adviceCategory: z.nativeEnum(AdviceCategory).optional(),
    content: z.string().max(6000, "До 6000 символов").optional(),
    language: z.enum(languageOptions, {
      required_error: "Выберите язык из списка",
      invalid_type_error: "Выберите язык из списка"
    }),
    isAnonymous: z.coerce.boolean().default(false)
  })
  .superRefine((value, ctx) => {
    if (value.kind === ContentKind.MATERIAL && !value.type) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["type"], message: "Выберите тип материала" });
    }

    if (value.kind === ContentKind.ADVICE) {
      if (!value.adviceCategory) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["adviceCategory"], message: "Выберите категорию совета" });
      }
      if (!value.content || value.content.trim().length < 40) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["content"], message: "Совет должен быть не короче 40 символов" });
      }
    }
  });

export const moderationSchema = z.object({
  materialId: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED", "HIDDEN"]),
  rejectionReason: z.string().max(500).optional(),
  subject: z.string().max(80).optional(),
  grade: z.nativeEnum(Grade).optional(),
  type: z.nativeEnum(MaterialType).optional(),
  adviceCategory: z.nativeEnum(AdviceCategory).optional()
});

export const ratingSchema = z.object({
  materialId: z.string().min(1),
  value: z.coerce.number().int().min(1).max(5)
});

export const reportSchema = z.object({
  materialId: z.string().min(1),
  reason: z.string().min(6, "Опишите проблему").max(500, "До 500 символов")
});

export const reportModerationSchema = z.object({
  reportId: z.string().min(1),
  status: z.enum([ReportStatus.REVIEWED, ReportStatus.DISMISSED]),
  hideMaterial: z.coerce.boolean().default(false)
});

export const adminRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(Role)
});

export const profileSchema = z.object({
  name: z.string().max(80, "До 80 символов").optional(),
  bio: z.string().max(600, "До 600 символов").optional(),
  school: z.string().max(120, "До 120 символов").optional(),
  city: z.string().max(80, "До 80 символов").optional(),
  profileGrade: z.nativeEnum(Grade).optional(),
  telegram: z.string().max(50, "До 50 символов").optional()
});
