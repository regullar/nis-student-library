import { ContentKind } from "@prisma/client";
import { updateProfileAction } from "@/app/actions";
import { MaterialCard } from "@/components/material-card";
import { LogoutButton } from "@/components/logout-button";
import { NoticeBanner } from "@/components/notice-banner";
import { FormSubmitButton } from "@/components/form-submit-button";
import { AutoTextarea } from "@/components/auto-textarea";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleLabels } from "@/lib/permissions";
import { gradeLabels, gradeOptions } from "@/lib/validations";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(searchParams: Record<string, string | string[] | undefined>, key: string) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const user = await requireUser();
  const notice = valueOf(await searchParams, "notice");
  const [uploads, favorites] = await Promise.all([
    prisma.material.findMany({
      where: { authorId: user.id },
      include: { author: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" }
    }),
    prisma.favorite.findMany({
      where: { userId: user.id },
      include: { material: { include: { author: { select: { name: true, email: true } } } } },
      orderBy: { id: "desc" }
    })
  ]);

  const materialCount = uploads.filter((item) => item.kind === ContentKind.MATERIAL).length;
  const adviceCount = uploads.filter((item) => item.kind === ContentKind.ADVICE).length;
  const approvedCount = uploads.filter((item) => item.status === "APPROVED").length;
  const totalViews = uploads.reduce((sum, item) => sum + item.views, 0);

  return (
    <div className="container-page py-10">
      <NoticeBanner notice={notice} />
      <section className="card mb-8 grid gap-6 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-starbucks">Кабинет</h1>
            <p className="mt-2 muted">{user.name ?? "Без имени"} · {user.email}</p>
            <p className="mt-1 text-sm font-semibold text-starbucks">Роль: {roleLabels[user.role]}</p>
          </div>
          <LogoutButton />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-cream p-4">
            <p className="text-sm muted">Материалы</p>
            <p className="mt-1 text-2xl font-semibold text-starbucks">{materialCount}</p>
          </div>
          <div className="rounded-xl bg-cream p-4">
            <p className="text-sm muted">Советы</p>
            <p className="mt-1 text-2xl font-semibold text-starbucks">{adviceCount}</p>
          </div>
          <div className="rounded-xl bg-cream p-4">
            <p className="text-sm muted">Одобрено</p>
            <p className="mt-1 text-2xl font-semibold text-starbucks">{approvedCount}</p>
          </div>
          <div className="rounded-xl bg-cream p-4">
            <p className="text-sm muted">Просмотры</p>
            <p className="mt-1 text-2xl font-semibold text-starbucks">{totalViews}</p>
          </div>
        </div>
      </section>

      <section className="mb-12 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="card p-6">
          <h2 className="text-2xl font-semibold text-starbucks">Профиль</h2>
          <div className="mt-4 grid gap-3 text-sm">
            <p><strong>Школа:</strong> {user.school ?? "не указана"}</p>
            <p><strong>Город:</strong> {user.city ?? "не указан"}</p>
            <p><strong>Класс:</strong> {user.profileGrade ? gradeLabels[user.profileGrade] : "не указан"}</p>
            <p><strong>Telegram:</strong> {user.telegram ?? "не указан"}</p>
          </div>
          {user.bio ? <p className="mt-4 leading-7 muted">{user.bio}</p> : null}
        </div>
        <form action={updateProfileAction} className="card grid gap-4 p-6">
          <h2 className="text-2xl font-semibold text-starbucks">Обновить данные</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              <span className="label">Имя</span>
              <input className="field" name="name" defaultValue={user.name ?? ""} maxLength={80} placeholder="Ваше имя" />
            </label>
            <label>
              <span className="label">Класс</span>
              <select className="field" name="profileGrade" defaultValue={user.profileGrade ?? ""}>
                <option value="">Не указывать</option>
                {gradeOptions.map((grade) => (
                  <option key={grade} value={grade}>
                    {gradeLabels[grade]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Школа</span>
              <input className="field" name="school" defaultValue={user.school ?? ""} maxLength={120} placeholder="NIS..." />
            </label>
            <label>
              <span className="label">Город</span>
              <input className="field" name="city" defaultValue={user.city ?? ""} maxLength={80} placeholder="Астана" />
            </label>
            <label className="md:col-span-2">
              <span className="label">Telegram</span>
              <input className="field" name="telegram" defaultValue={user.telegram ?? ""} maxLength={50} placeholder="@username" />
            </label>
          </div>
          <label>
            <span className="label">О себе</span>
            <AutoTextarea className="field min-h-24" name="bio" defaultValue={user.bio ?? ""} maxLength={600} placeholder="Предметы, интересы, чем можете помочь другим ученикам." />
          </label>
          <div className="flex justify-end">
            <FormSubmitButton pendingText="Сохраняем профиль...">Сохранить профиль</FormSubmitButton>
          </div>
        </form>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-semibold text-starbucks">Мои публикации</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {uploads.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
        {uploads.length === 0 ? <div className="card p-6 muted">Вы еще ничего не выкладывали.</div> : null}
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-semibold text-starbucks">Избранное</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {favorites.map((favorite) => (
            <MaterialCard key={favorite.id} material={favorite.material} />
          ))}
        </div>
        {favorites.length === 0 ? <div className="card p-6 muted">Избранных публикаций пока нет.</div> : null}
      </section>
    </div>
  );
}
