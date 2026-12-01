"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TOKEN_KEY } from "@/lib/axios";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    router.replace(token ? "/dashboard" : "/login");
  }, [router]);

  return null;
}
