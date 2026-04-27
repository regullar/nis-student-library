import { Role } from "@prisma/client";
import { deleteMaterialAction, updateUserRoleAction } from "@/app/actions";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contentKindLabels, materialStatusLabels } from "@/lib/validations";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireRole([Role.ADMIN]);
  const [users, materials] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.material.findMany({
      include: { author: { select: { email: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50
    })
  ]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-starbucks">Админ панель</h1>
        <p className="mt-3 leading-7 muted">Управление ролями пользователей и удаление публикаций.</p>
      </div>

      <section className="mb-12">
        <h2 className="mb-5 text-2xl font-semibold text-starbucks">Пользователи</h2>
        <div className="card overflow-hidden">
          <div className="grid gap-4 p-4">
            {users.map((user) => (
              <form key={user.id} action={updateUserRoleAction} className="grid gap-3 border-b border-black/10 pb-4 last:border-b-0 md:grid-cols-[1fr_180px_auto] md:items-center">
                <input type="hidden" name="userId" value={user.id} />
                <div>
                  <p className="font-semibold">{user.name ?? "Без имени"}</p>
                  <p className="text-sm muted">{user.email}</p>
                </div>
                <select className="field" name="role" defaultValue={user.role}>
                  <option value="USER">User</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <button className="btn btn-outline" type="submit">
                  Изменить роль
                </button>
              </form>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-semibold text-starbucks">Публикации</h2>
        <div className="card overflow-hidden">
          <div className="grid gap-4 p-4">
            {materials.map((material) => (
              <form key={material.id} action={deleteMaterialAction} className="grid gap-3 border-b border-black/10 pb-4 last:border-b-0 md:grid-cols-[1fr_140px_auto] md:items-center">
                <input type="hidden" name="materialId" value={material.id} />
                <div>
                  <p className="font-semibold">{material.title}</p>
                  <p className="text-sm muted">
                    {contentKindLabels[material.kind]} · {material.author.name ?? material.author.email} · {materialStatusLabels[material.status]}
                  </p>
                </div>
                <a className="btn btn-outline" href={`/materials/${material.id}`}>
                  Открыть
                </a>
                <button className="btn btn-danger" type="submit">
                  Удалить
                </button>
              </form>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
