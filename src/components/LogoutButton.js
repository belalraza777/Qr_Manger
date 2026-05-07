"use client";

import { useRouter } from "next/navigation";
import useUserStore from "@/store/userStore";

export default function LogoutButton() {
  const router = useRouter();
  const clearUser = useUserStore((state) => state.clearUser);

  async function handleLogout() {
    // Clear UI state immediately so the header updates before navigation.
    clearUser();

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      // Best-effort logout; cookie might already be gone.
    }

    router.push("/login");
  }

  return (
    <button
      className="btn btn-danger btn-sm"
      type="button"
      onClick={handleLogout}
    >
      Log out
    </button>
  );
}
