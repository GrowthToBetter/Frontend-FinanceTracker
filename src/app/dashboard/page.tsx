"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TOKEN_KEY } from "@/lib/axios";
import { authService } from "@/service/auth.service";
import { User } from "@/type/auth.type";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      router.replace("/login");
      return;
    }

    authService
      .getMe()
      .then((res) => setUser(res.data))
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await authService.logout();
    router.replace("/login");
  };

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p className="text-sm text-[#525752]">Loading account...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between border-b border-[#e3e0d6] pb-4">
        <span className="text-base font-semibold text-[#1e4d3b]">
          FinanceTracker
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-11 rounded-lg border border-[#c8c4b8] bg-white px-4 text-sm font-medium hover:bg-[#f1efe8]"
        >
          Sign out
        </button>
      </div>

      <section className="mt-6 rounded-xl border border-[#e3e0d6] bg-white p-6">
        <h1 className="text-xl font-bold text-[#181a18]">{user.name}</h1>
        <p className="mt-1 text-sm text-[#525752]">{user.email}</p>
      </section>
    </main>
  );
}



