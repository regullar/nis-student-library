import { AuthForm } from "@/components/auth-form";
import { NoticeBanner } from "@/components/notice-banner";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function valueOf(searchParams: Record<string, string | string[] | undefined>, key: string) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const notice = valueOf(await searchParams, "notice");

  return (
    <div className="container-page py-12">
      <NoticeBanner notice={notice} />
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold text-starbucks">Вход</h1>
        <p className="mt-3 muted">Авторизация нужна для загрузки, избранного, рейтингов, жалоб и кабинета.</p>
      </div>
      <AuthForm />
    </div>
  );
}
