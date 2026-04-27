import { ContentKind, type Material, type User } from "@prisma/client";
import { moderateMaterialAction } from "@/app/actions";
import { AutoTextarea } from "@/components/auto-textarea";
import { FormSubmitButton } from "@/components/form-submit-button";
import {
  adviceCategoryLabels,
  adviceCategoryOptions,
  gradeLabels,
  gradeOptions,
  materialTypeLabels,
  typeOptions
} from "@/lib/validations";

type ModerationTableProps = {
  materials: Array<Material & { author: Pick<User, "email" | "name"> }>;
};

export function ModerationTable({ materials }: ModerationTableProps) {
  if (materials.length === 0) {
    return <div className="card p-6 muted">Очередь модерации пуста.</div>;
  }

  return (
    <div className="grid gap-4">
      {materials.map((material) => {
        const isAdvice = material.kind === ContentKind.ADVICE;
        const category = isAdvice
          ? material.adviceCategory
            ? adviceCategoryLabels[material.adviceCategory]
            : "Совет"
          : material.type
            ? materialTypeLabels[material.type]
            : "Материал";

        return (
          <article key={material.id} className="card grid gap-4 p-5 lg:grid-cols-[1fr_360px]">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-starbucks">
                  {gradeLabels[material.grade]} · {material.subject} · {category}
                </p>
                <h2 className="mt-1 text-xl font-semibold">{material.title}</h2>
                <p className="mt-2 text-sm leading-6 muted">{material.description}</p>
              </div>
              {isAdvice ? (
                <div className="rounded-xl bg-cream p-4 text-sm leading-6 whitespace-pre-line">{material.content}</div>
              ) : material.fileUrl ? (
                <a className="btn btn-outline" href={material.fileUrl} target="_blank" rel="noreferrer">
                  Открыть PDF
                </a>
              ) : null}
            </div>
            <form action={moderateMaterialAction} className="grid gap-3">
              <input type="hidden" name="materialId" value={material.id} />
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="label">Класс</span>
                  <select className="field" name="grade" defaultValue={material.grade}>
                    {gradeOptions.map((grade) => (
                      <option key={grade} value={grade}>
                        {gradeLabels[grade]}
                      </option>
                    ))}
                  </select>
                </label>
                {isAdvice ? (
                  <label>
                    <span className="label">Категория</span>
                    <select className="field" name="adviceCategory" defaultValue={material.adviceCategory ?? ""}>
                      {adviceCategoryOptions.map((category) => (
                        <option key={category} value={category}>
                          {adviceCategoryLabels[category]}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label>
                    <span className="label">Тип</span>
                    <select className="field" name="type" defaultValue={material.type ?? ""}>
                      {typeOptions.map((type) => (
                        <option key={type} value={type}>
                          {materialTypeLabels[type]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <label>
                <span className="label">Предмет</span>
                <input className="field" name="subject" defaultValue={material.subject} />
              </label>
              <label>
                <span className="label">Причина отклонения</span>
                <AutoTextarea className="field min-h-20" name="rejectionReason" placeholder="Если отклоняете, укажите причину" />
              </label>
              <div className="flex flex-wrap gap-2">
                <FormSubmitButton className="btn btn-primary" name="status" value="APPROVED" pendingText="Сохраняем...">
                  Одобрить
                </FormSubmitButton>
                <FormSubmitButton className="btn btn-outline" name="status" value="REJECTED" pendingText="Сохраняем...">
                  Отклонить
                </FormSubmitButton>
                <FormSubmitButton className="btn btn-danger" name="status" value="HIDDEN" pendingText="Сохраняем...">
                  Скрыть
                </FormSubmitButton>
              </div>
            </form>
          </article>
        );
      })}
    </div>
  );
}
