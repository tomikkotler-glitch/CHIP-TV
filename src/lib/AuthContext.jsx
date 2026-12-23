import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { supabase } from "@/lib/supabaseClient";

const ADMIN_EMAIL = "capcake2.rec.blox@gmail.com";

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.user) return { user: null, error: null };

    const u = session.user;
    const isAdmin = u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    return {
      user: {
        id: u.id,
        email: u.email,
        full_name: u.user_metadata?.full_name || u.email?.split("@")[0] || "משתמש",
        role: isAdmin ? "admin" : "user",
      },
      error: null,
    };
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? { type: "unknown", message: error.message ?? "Failed to load session" } : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: async () => {
        await supabase.auth.signOut();
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        window.location.href = "/login";
      },
      navigateToLogin: () => {
        window.location.href = "/login";
      },
    }),
    [data, error, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
