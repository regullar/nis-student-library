import Link from "next/link";
import { Download, Eye, Lightbulb, Star } from "lucide-react";
import { ContentKind, type Material, type User } from "@prisma/client";
import { adviceCategoryLabels, gradeLabels, materialStatusLabels, materialTypeLabels } from "@/lib/validations";

type MaterialCardProps = {
  material: Material & { author?: Pick<User, "name" | "email"> };
};

const statusStyles = {
  PENDING: "bg-[#faf6ee] text-[#7a5a16]",
  APPROVED: "bg-[#d4e9e2] text-starbucks",
  REJECTED: "bg-red-50 text-danger",
  HIDDEN: "bg-black/10 text-black/70"
};

export function MaterialCard({ material }: MaterialCardProps) {
  const isAdvice = material.kind === ContentKind.ADVICE;
  const category = isAdvice
    ? material.adviceCategory
      ? adviceCategoryLabels[material.adviceCategory]
      : "Совет"
    : material.type
      ? materialTypeLabels[material.type]
      : "Материал";

  return (
    <article className="card flex h-full flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-starbucks">
            {gradeLabels[material.grade]} · {material.subject}
          </p>
          <h3 className="mt-2 text-xl font-semibold leading-snug">{material.title}</h3>
        </div>
        <span className={`status-pill ${statusStyles[material.status]}`}>{materialStatusLabels[material.status]}</span>
      </div>
      <p className="line-clamp-3 text-sm leading-6 muted">{material.description}</p>
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-cream px-3 py-1">{isAdvice ? "Совет" : "Материал"}</span>
        <span className="rounded-full bg-cream px-3 py-1">{category}</span>
        <span className="rounded-full bg-cream px-3 py-1">{material.language}</span>
        <span className="rounded-full bg-cream px-3 py-1">
          {material.isAnonymous ? "Анонимно" : material.author?.name ?? material.author?.email ?? "Автор"}
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-4 text-sm muted">
          <span className="flex items-center gap-1">
            <Eye size={15} /> {material.views}
          </span>
          {isAdvice ? (
            <span className="flex items-center gap-1">
              <Lightbulb size={15} /> {material.ratingCount}
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Download size={15} /> {material.downloads}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Star size={15} /> {material.ratingAvg.toFixed(1)}
          </span>
        </div>
        <Link className="btn btn-outline" href={`/materials/${material.id}`}>
          Открыть
        </Link>
      </div>
    </article>
  );
}
