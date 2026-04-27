import { notFound } from "next/navigation";
import { ContentKind } from "@prisma/client";
import { Download, Flag, Star } from "lucide-react";
import { incrementDownloadAction, rateMaterialAction, reportMaterialAction, toggleFavoriteAction } from "@/app/actions";
import { AutoTextarea } from "@/components/auto-textarea";
import { FormSubmitButton } from "@/components/form-submit-button";
import { MaterialCard } from "@/components/material-card";
import { NoticeBanner } from "@/components/notice-banner";
import { PdfPreview } from "@/components/pdf-preview";
import { getCurrentUser } from "@/lib/auth";
import { canViewMaterial } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { adviceCategoryLabels, gradeLabels, materialStatusLabels, materialTypeLabels } from "@/lib/validations";

export const dynamic = "force-dynamic";

type MaterialPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(searchParams: Record<string, string | string[] | undefined>, key: string) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

function formatFileSize(size?: number | null) {
  return size ? `${(size / 1024 / 1024).toFixed(1)} MB` : "без файла";
}

export default async function MaterialPage({ params, searchParams }: MaterialPageProps) {
  const { id } = await params;
  const notice = valueOf(await searchParams, "notice");
  const user = await getCurrentUser();
  const found = await prisma.material.findUnique({
    where: { id },
    include: {
      author: { select: { name: true, email: true } },
      favorites: { where: { userId: user?.id ?? "__guest__" } }
    }
  });

  if (!found || !canViewMaterial(user, found)) {
    notFound();
  }

  const material = await prisma.material.update({
    where: { id },
    data: { views: { increment: 1 } },
    include: {
      author: { select: { name: true, email: true } },
      favorites: { where: { userId: user?.id ?? "__guest__" } }
    }
  });

  const isAdvice = material.kind === ContentKind.ADVICE;
  const category = isAdvice
    ? material.adviceCategory
      ? adviceCategoryLabels[material.adviceCategory]
      : "Совет"
    : material.type
      ? materialTypeLabels[material.type]
      : "Материал";

  const related = await prisma.material.findMany({
    where: {
      id: { not: material.id },
      kind: material.kind,
      status: "APPROVED",
      OR: [
        { subject: material.subject },
        { grade: material.grade },
        ...(isAdvice ? [{ adviceCategory: material.adviceCategory }] : [{ type: material.type }])
      ]
    },
    include: { author: { select: { name: true, email: true } } },
    take: 3,
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="container-page py-10">
      <NoticeBanner notice={notice} />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <div>
            <p className="text-sm font-semibold text-starbucks">
              {gradeLabels[material.grade]} · {material.subject} · {category}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-starbucks">{material.title}</h1>
            <p className="mt-4 max-w-3xl leading-7 muted">{material.description}</p>
          </div>
          {isAdvice ? (
            <article className="card whitespace-pre-line p-6 text-base leading-8">
              {material.content}
            </article>
          ) : material.fileUrl ? (
            <PdfPreview fileUrl={material.fileUrl} title={material.title} />
          ) : (
            <div className="card p-6 muted">Файл не прикреплен.</div>
          )}
        </div>
        <aside className="space-y-4">
          <div className="card grid gap-3 p-5 text-sm">
            <span className="status-pill w-fit bg-[#d4e9e2] text-starbucks">{materialStatusLabels[material.status]}</span>
            <p><strong>Тип:</strong> {isAdvice ? "Совет" : "Материал"}</p>
            <p><strong>Автор:</strong> {material.isAnonymous ? "анонимно" : material.author.name ?? material.author.email}</p>
            <p><strong>Дата:</strong> {material.createdAt.toLocaleDateString("ru-RU")}</p>
            <p><strong>Просмотры:</strong> {material.views}</p>
            {!isAdvice ? <p><strong>Скачивания:</strong> {material.downloads}</p> : null}
            <p><strong>Рейтинг:</strong> {material.ratingAvg.toFixed(1)} / 5 ({material.ratingCount})</p>
            {!isAdvice ? <p><strong>Файл:</strong> {material.fileName ?? "PDF"} · {formatFileSize(material.fileSize)}</p> : null}
          </div>
          {!isAdvice && material.fileUrl ? (
            <form action={incrementDownloadAction}>
              <input type="hidden" name="materialId" value={material.id} />
              <button className="btn btn-primary w-full" type="submit">
                <Download size={17} />
                Скачать
              </button>
            </form>
          ) : null}
          <form action={toggleFavoriteAction}>
            <input type="hidden" name="materialId" value={material.id} />
            <FormSubmitButton className="btn btn-outline w-full" pendingText="Обновляем избранное...">
              {material.favorites.length > 0 ? "Убрать из избранного" : "Сохранить"}
            </FormSubmitButton>
          </form>
          <form action={rateMaterialAction} className="card grid gap-3 p-5">
            <input type="hidden" name="materialId" value={material.id} />
            <label>
              <span className="label">Оценить</span>
              <select className="field" name="value" defaultValue="5">
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <FormSubmitButton className="btn btn-outline" pendingText="Сохраняем оценку...">
              <Star size={16} />
              Поставить оценку
            </FormSubmitButton>
          </form>
          <form action={reportMaterialAction} className="card grid gap-3 p-5">
            <input type="hidden" name="materialId" value={material.id} />
            <label>
              <span className="label">Пожаловаться</span>
              <AutoTextarea
                className="field min-h-20"
                name="reason"
                required
                minLength={6}
                maxLength={500}
                placeholder={isAdvice ? "Что не так с советом?" : "Что не так с материалом?"}
              />
            </label>
            <FormSubmitButton className="btn btn-danger" pendingText="Отправляем жалобу...">
              <Flag size={16} />
              Отправить жалобу
            </FormSubmitButton>
          </form>
        </aside>
      </div>
      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-semibold text-starbucks">{isAdvice ? "Похожие советы" : "Похожие материалы"}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {related.map((item) => (
            <MaterialCard key={item.id} material={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
