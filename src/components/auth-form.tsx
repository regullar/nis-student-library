"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createSupabaseBrowserClient();

    if (mode === "sign-up") {
      const registerResponse = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (!registerResponse.ok) {
        const payload = (await registerResponse.json().catch(() => null)) as { error?: string } | null;
        setLoading(false);
        setMessage(payload?.error ?? "Не удалось создать аккаунт.");
        return;
      }
    }

    const response = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (response.error) {
      setMessage(response.error.message);
      return;
    }

    window.location.href = "/profile";
  }

  return (
    <form onSubmit={handleSubmit} className="card mx-auto grid max-w-md gap-4 p-6">
      <label>
        <span className="label">Email</span>
        <input className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label>
        <span className="label">Пароль</span>
        <input
          className="field"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
        />
      </label>
      {message ? <p className="rounded-xl bg-red-50 p-3 text-sm text-danger">{message}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={loading}>
        {mode === "sign-in" ? "Войти" : "Создать аккаунт"}
      </button>
      <button
        className="btn btn-outline"
        type="button"
        onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
      >
        {mode === "sign-in" ? "Нужен аккаунт" : "Уже есть аккаунт"}
      </button>
    </form>
  );
}
