import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Upload } from "lucide-react";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export const metadata: Metadata = {
  title: "NIS Student Library",
  description: "Школьная цифровая библиотека материалов и советов для учеников 7-12 классов"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="ru">
      <body>
        <header className="sticky top-0 z-40 bg-white shadow-nav">
          <div className="container-page flex min-h-[72px] items-center justify-between gap-4 lg:min-h-[88px]">
            <Link href="/" className="flex items-center gap-3 font-semibold text-starbucks">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-starbucks text-white">
                <BookOpen size={22} />
              </span>
              <span className="text-lg">NIS Student Library</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
              <Link href="/materials">Материалы</Link>
              <Link href="/advice">Советы</Link>
              <Link href="/upload">Выложить</Link>
              <Link href="/profile">Кабинет</Link>
              {user && (user.role === "MODERATOR" || user.role === "ADMIN") ? (
                <Link href="/moderation">Модерация</Link>
              ) : null}
              {user?.role === "ADMIN" ? <Link href="/admin">Админ панель</Link> : null}
            </nav>
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <span className="hidden text-sm muted sm:inline">{user.name ?? user.email}</span>
                  <LogoutButton />
                </>
              ) : (
                <a className="btn btn-dark-outline" href="/login">
                  Войти
                </a>
              )}
              <Link className="btn btn-primary" href="/upload">
                <Upload size={16} />
                Выложить
              </Link>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 bg-house py-10 text-white">
          <div className="container-page flex flex-col gap-3 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
            <p className="text-white">NIS Student Library</p>
            <p>Материалы и советы проходят модерацию перед публикацией.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
