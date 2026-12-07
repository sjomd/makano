import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router";
import useAuth from "@/hooks/auth/useAuth";
import { supabase } from "@/services/supabase";
import NeonSpinner from "@/ui/NeonSpinner";

const ADMIN_ROLES = new Set(["admin", "owner", "developer", "blogger"]);

export default function AdminRoute() {
  const { user } = useAuth();

  const { data: role, isPending, isError } = useQuery({
    queryKey: ["admin-access", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      return data?.role ?? null;
    },
    retry: false,
  });

  if (isPending) return <NeonSpinner />;
  if (isError || !ADMIN_ROLES.has(role)) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
