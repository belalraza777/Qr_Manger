"use client";

import { useEffect } from "react";
import useUserStore from "@/store/userStore";

export default function UserHydrator() {
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const clearUser = useUserStore((state) => state.clearUser);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
          if (isMounted) {
            clearUser();
          }
          return;
        }

        const data = await response.json();

        if (isMounted && data?.data) {
          setUser({
            name: data.data.name || "",
            email: data.data.email,
            token: data.data.token || "",
          });
        }
      } catch (error) {
        if (isMounted) {
          clearUser();
        }
      }
    }

    if (!user) {
      loadUser();
    }

    return () => {
      isMounted = false;
    };
  }, [user, setUser, clearUser]);

  return null;
}
