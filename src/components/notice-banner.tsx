const notices: Record<string, { title: string; body: string; tone?: "success" | "info" }> = {
  uploaded: {
    title: "Публикация отправлена на модерацию",
    body: "Она появилась в кабинете со статусом «На проверке». После одобрения будет доступна в каталоге.",
    tone: "success"
  },
  "profile-updated": {
    title: "Профиль обновлен",
    body: "Данные профиля сохранены.",
    tone: "success"
  },
  "favorite-added": {
    title: "Публикация сохранена",
    body: "Она добавлена в избранное и доступна в кабинете.",
    tone: "success"
  },
  "favorite-removed": {
    title: "Публикация убрана из избранного",
    body: "Список избранного обновлен.",
    tone: "info"
  },
  rated: {
    title: "Оценка принята",
    body: "Рейтинг публикации обновлен.",
    tone: "success"
  },
  reported: {
    title: "Жалоба отправлена",
    body: "Модераторы увидят обращение и проверят публикацию.",
    tone: "success"
  },
  "report-invalid": {
    title: "Жалоба не отправлена",
    body: "Опишите проблему минимум в 6 символов.",
    tone: "info"
  },
  "signed-out": {
    title: "Вы вышли из аккаунта",
    body: "Для публикаций и избранного снова войдите в профиль.",
    tone: "info"
  }
};

type NoticeBannerProps = {
  notice?: string;
};

export function NoticeBanner({ notice }: NoticeBannerProps) {
  const content = notice ? notices[notice] : null;

  if (!content) {
    return null;
  }

  const classes =
    content.tone === "success"
      ? "border-[#d4e9e2] bg-[#d4e9e2]/70 text-starbucks"
      : "border-black/10 bg-white text-[rgba(0,0,0,0.87)]";

  return (
    <div className={`card mb-6 border p-4 ${classes}`} role="status" aria-live="polite">
      <p className="font-semibold">{content.title}</p>
      <p className="mt-1 text-sm leading-6 text-[rgba(0,0,0,0.68)]">{content.body}</p>
    </div>
  );
}
