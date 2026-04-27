import type { Prisma } from "@prisma/client";
import { AdviceCategory, ContentKind, Grade } from "@prisma/client";
import type { Material, User } from "@prisma/client";
import { MaterialCard } from "@/components/material-card";
import { MaterialFilters } from "@/components/material-filters";
import { MaterialSearch } from "@/components/material-search";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type MaterialWithAuthor = Material & { author: Pick<User, "name" | "email"> };

type AdvicePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(searchParams: Record<string, string | string[] | undefined>, key: string) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(params: Record<string, string | string[] | undefined>, nextPage: number) {
  const next = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "string" && key !== "page" && value.length > 0) {
      next.set(key, value);
    }
  });

  next.set("page", String(nextPage));
  return `/advice?${next.toString()}`;
}

export default async function AdvicePage({ searchParams }: AdvicePageProps) {
  const params = await searchParams;
  const q = valueOf(params, "q") ?? "";
  const grade = valueOf(params, "grade");
  const type = valueOf(params, "type");
  const subject = valueOf(params, "subject") ?? "";
  const language = valueOf(params, "language") ?? "";
  const verified = valueOf(params, "verified") ?? "yes";
  const sort = valueOf(params, "sort") ?? "new";
  const page = Number(valueOf(params, "page") ?? "1");
  const take = 12;
  const skip = (Number.isFinite(page) && page > 1 ? page - 1 : 0) * take;

  const where: Prisma.MaterialWhereInput = {
    kind: ContentKind.ADVICE,
    status: verified === "all" ? "APPROVED" : "APPROVED",
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { content: { contains: q, mode: "insensitive" } },
            { subject: { contains: q, mode: "insensitive" } }
          ]
        }
      : {}),
    ...(Object.values(Grade).includes(grade as Grade) ? { grade: grade as Grade } : {}),
    ...(Object.values(AdviceCategory).includes(type as AdviceCategory) ? { adviceCategory: type as AdviceCategory } : {}),
    ...(subject ? { subject: { contains: subject, mode: "insensitive" } } : {}),
    ...(language ? { language: { contains: language, mode: "insensitive" } } : {})
  };

  const orderBy: Prisma.MaterialOrderByWithRelationInput[] =
    sort === "popular"
      ? [{ views: "desc" }, { ratingCount: "desc" }]
      : sort === "rating"
        ? [{ ratingAvg: "desc" }, { ratingCount: "desc" }]
        : [{ createdAt: "desc" }];

  let advice: MaterialWithAuthor[] = [];
  let subjects: string[] = [];
  let total = 0;
  let databaseError = false;

  try {
    const subjectRowsPromise = prisma.material.findMany({
      where: { kind: ContentKind.ADVICE, status: "APPROVED" },
      distinct: ["subject"],
      select: { subject: true },
      orderBy: { subject: "asc" },
      take: 60
    });

    [advice, total, subjects] = await Promise.all([
      prisma.material.findMany({
        where,
        include: { author: { select: { name: true, email: true } } },
        orderBy,
        skip,
        take
      }),
      prisma.material.count({ where }),
      subjectRowsPromise.then((rows) => rows.map((row) => row.subject))
    ]);
  } catch {
    databaseError = true;
  }

  const hasNext = skip + take < total;

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-starbucks">Советы</h1>
        <p className="mt-3 max-w-2xl leading-7 muted">Опыт учеников: подготовка, тайм-менеджмент, предметные приемы и школьная жизнь без PDF-файлов.</p>
      </div>
      <form className="grid gap-4">
        <MaterialSearch defaultValue={q} compact />
        <MaterialFilters grade={grade} type={type} subject={subject} language={language} verified={verified} sort={sort} subjects={subjects} mode="advice" />
      </form>
      {databaseError ? (
        <div className="card mt-8 border border-danger/20 bg-red-50 p-6 text-sm text-danger">
          Не удалось подключиться к базе данных. Проверьте `DATABASE_URL` и примените схему Prisma.
        </div>
      ) : null}
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {advice.map((item) => (
          <MaterialCard key={item.id} material={item} />
        ))}
      </div>
      {!databaseError && advice.length === 0 ? <div className="card mt-8 p-6 muted">Советы не найдены. Попробуйте изменить фильтры.</div> : null}
      <div className="mt-8 flex justify-between">
        {page > 1 ? (
          <a className="btn btn-outline" href={pageHref(params, page - 1)}>
            Назад
          </a>
        ) : (
          <span />
        )}
        {hasNext ? (
          <a className="btn btn-primary" href={pageHref(params, page + 1)}>
            Еще советы
          </a>
        ) : null}
      </div>
    </div>
  );
}
