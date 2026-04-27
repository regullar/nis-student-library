import Link from "next/link";
import { ContentKind, type Material, type Report, type User } from "@prisma/client";
import { moderateReportAction } from "@/app/actions";
import { FormSubmitButton } from "@/components/form-submit-button";
import { contentKindLabels, materialStatusLabels } from "@/lib/validations";

type ModerationReportsProps = {
  reports: Array<
    Report & {
      user: Pick<User, "email" | "name">;
      material: Material & { author: Pick<User, "email" | "name"> };
    }
  >;
};

export function ModerationReports({ reports }: ModerationReportsProps) {
  if (reports.length === 0) {
    return <div className="card p-6 muted">Открытых жалоб нет.</div>;
  }

  return (
    <div className="grid gap-4">
      {reports.map((report) => {
        const isAdvice = report.material.kind === ContentKind.ADVICE;

        return (
          <article key={report.id} className="card grid gap-4 p-5 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-starbucks">
                  {contentKindLabels[report.material.kind]} · {materialStatusLabels[report.material.status]}
                </p>
                <h3 className="mt-1 text-xl font-semibold">{report.material.title}</h3>
                <p className="mt-2 text-sm leading-6 muted">{report.material.description}</p>
              </div>
              <div className="rounded-xl bg-cream p-4">
                <p className="text-xs font-semibold uppercase text-starbucks">Причина жалобы</p>
                <p className="mt-2 text-sm leading-6">{report.reason}</p>
                <p className="mt-3 text-xs muted">
                  Отправил: {report.user.name ?? report.user.email} · {report.createdAt.toLocaleDateString("ru-RU")}
                </p>
              </div>
              {isAdvice && report.material.content ? (
                <div className="rounded-xl border border-black/10 p-4 text-sm leading-6 whitespace-pre-line">{report.material.content}</div>
              ) : null}
            </div>
            <form action={moderateReportAction} className="grid content-start gap-3">
              <input type="hidden" name="reportId" value={report.id} />
              <Link className="btn btn-outline" href={`/materials/${report.materialId}`}>
                Открыть публикацию
              </Link>
              <label className="flex items-center gap-3 rounded-xl bg-cream p-3 text-sm font-semibold">
                <input className="h-5 w-5 accent-accent" name="hideMaterial" type="checkbox" />
                Скрыть публикацию
              </label>
              <div className="flex flex-wrap gap-2">
                <FormSubmitButton className="btn btn-primary" name="status" value="REVIEWED" pendingText="Сохраняем...">
                  Рассмотрено
                </FormSubmitButton>
                <FormSubmitButton className="btn btn-outline" name="status" value="DISMISSED" pendingText="Сохраняем...">
                  Отклонить жалобу
                </FormSubmitButton>
              </div>
            </form>
          </article>
        );
      })}
    </div>
  );
}
