import { Role } from "@prisma/client";
import { ModerationReports } from "@/components/moderation-reports";
import { ModerationTable } from "@/components/moderation-table";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ModerationPage() {
  await requireRole([Role.MODERATOR, Role.ADMIN]);
  const [materials, reports] = await Promise.all([
    prisma.material.findMany({
      where: { status: "PENDING" },
      include: { author: { select: { email: true, name: true } } },
      orderBy: { createdAt: "asc" }
    }),
    prisma.report.findMany({
      where: { status: "OPEN" },
      include: {
        user: { select: { email: true, name: true } },
        material: { include: { author: { select: { email: true, name: true } } } }
      },
      orderBy: { createdAt: "asc" }
    })
  ]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-starbucks">Модерация</h1>
        <p className="mt-3 max-w-2xl leading-7 muted">
          Проверяйте новые публикации и открытые жалобы. Жалобы можно закрыть отдельно или сразу скрыть публикацию.
        </p>
      </div>
      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-starbucks">Очередь публикаций</h2>
          <span className="status-pill bg-cream text-starbucks">{materials.length}</span>
        </div>
        <ModerationTable materials={materials} />
      </section>
      <section className="mt-12">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-starbucks">Жалобы</h2>
          <span className="status-pill bg-cream text-starbucks">{reports.length}</span>
        </div>
        <ModerationReports reports={reports} />
      </section>
    </div>
  );
}
