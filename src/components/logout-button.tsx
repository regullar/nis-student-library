"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.href = "/login?notice=signed-out";
  }

  return (
    <button className="btn btn-dark-outline" type="button" onClick={logout} disabled={loading}>
      <LogOut size={16} />
      {loading ? "Выходим..." : "Выйти"}
    </button>
  );
}
