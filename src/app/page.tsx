import Link from "next/link";
import { ArrowRight, Lightbulb, Upload } from "lucide-react";
import { ContentKind, type Material, type User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { gradeLabels, gradeOptions, materialTypeLabels, typeOptions } from "@/lib/validations";
import { MaterialCard } from "@/components/material-card";
import { MaterialSearch } from "@/components/material-search";

export const dynamic = "force-dynamic";

type MaterialWithAuthor = Material & { author: Pick<User, "name" | "email"> };

export default async function HomePage() {
  let popular: MaterialWithAuthor[] = [];
  let recentAdvice: MaterialWithAuthor[] = [];
  let databaseError = false;

  try {
    [popular, recentAdvice] = await Promise.all([
      prisma.material.findMany({
        where: { kind: ContentKind.MATERIAL, status: "APPROVED" },
        include: { author: { select: { name: true, email: true } } },
        orderBy: [{ downloads: "desc" }, { views: "desc" }],
        take: 3
      }),
      prisma.material.findMany({
        where: { kind: ContentKind.ADVICE, status: "APPROVED" },
        include: { author: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 3
      })
    ]);
  } catch {
    databaseError = true;
  }

  return (
    <div>
      <section className="bg-cream py-10 md:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.1em] text-starbucks">Для учеников 7-12 классов</p>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight text-starbucks md:text-5xl">
              Материалы и советы от учеников в одном месте
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 muted">
              Ищите PDF-конспекты, проекты и презентации, а рядом читайте практичные советы по учебе, экзаменам и школьной жизни.
            </p>
            <form action="/materials" className="mt-8 grid gap-4">
              <MaterialSearch />
              <div className="flex flex-wrap gap-2">
                {gradeOptions.map((grade) => (
                  <Link key={grade} className="btn btn-outline" href={`/materials?grade=${grade}`}>
                    {gradeLabels[grade]}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {typeOptions.map((type) => (
                  <Link key={type} className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-card" href={`/materials?type=${type}`}>
                    {materialTypeLabels[type]}
                  </Link>
                ))}
              </div>
            </form>
          </div>
          <div className="rounded-xl bg-house p-6 text-white shadow-card">
            <h2 className="text-2xl font-semibold">Выложите полезное</h2>
            <p className="mt-3 leading-7 text-white/70">
              Теперь можно публиковать не только PDF, но и советы: метод подготовки, чеклист, опыт экзамена или предметный лайфхак. Все проходит модерацию.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link className="btn border-white bg-white text-accent" href="/upload">
                <Upload size={18} />
                Выложить
              </Link>
              <Link className="btn border-white/60 text-white" href="/advice">
                <Lightbulb size={18} />
                Советы
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        {databaseError ? (
          <div className="card mb-6 border border-danger/20 bg-red-50 p-5 text-sm text-danger">
            Не удалось подключиться к базе данных. Проверьте `DATABASE_URL` и примените актуальную схему Prisma.
          </div>
        ) : null}
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-starbucks">Популярные материалы</h2>
          <Link className="flex items-center gap-1 text-sm font-semibold text-accent" href="/materials?sort=popular">
            Все <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {popular.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
        {!databaseError && popular.length === 0 ? <div className="card p-6 muted">Пока нет опубликованных материалов.</div> : null}
      </section>

      <section className="bg-ceramic py-12">
        <div className="container-page">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold text-starbucks">Новые советы</h2>
            <Link className="flex items-center gap-1 text-sm font-semibold text-accent" href="/advice">
              Советы <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {recentAdvice.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
          {!databaseError && recentAdvice.length === 0 ? <div className="card p-6 muted">Советы появятся после модерации.</div> : null}
        </div>
      </section>
    </div>
  );
}
