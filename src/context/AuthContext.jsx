import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../services/supabase";
import { queryClient } from "../services/queryClient";

const AuthContext = createContext(null);
const PRIVATE_QUERY_GROUPS = new Set(["profile", "bookings", "favorites", "favoriteStays"]);

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const previousUserId = useRef(undefined);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setProfile(null);
      setIsProfileLoading(Boolean(newSession?.user?.id));
      setIsAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  useEffect(() => {
    let isCurrent = true;
    if (!userId) {
      // The auth-state listener already clears the profile and loading state.
      return () => { isCurrent = false; };
    }

    queryClient
      .fetchQuery({
        queryKey: ["profile", userId],
        queryFn: async () => {
          const { data, error } = await supabase
            .from("profiles")
            .select("id, role, is_active, can_manage_users, can_manage_roles")
            .eq("id", userId)
            .single();

          if (error) throw error;
          if (!data || !data.is_active) {
            throw new Error("حساب کاربری غیرفعال است.");
          }

          return data;
        },
        staleTime: 5 * 60 * 1000,
        retry: false,
      })
      .then((data) => {
        if (isCurrent) setProfile(data);
      })
      .catch(() => {
        if (!isCurrent) return;
        setProfile(null);

        // Do not block the route's loading state on a network sign-out request.
        // A temporary connection failure must not leave the whole app on a
        // permanent loading skeleton.
        void supabase.auth.signOut().catch((error) => {
          console.error("Could not sign out after profile loading failed:", error);
        });
      })
      .finally(() => {
        if (isCurrent) setIsProfileLoading(false);
      });

    return () => { isCurrent = false; };
  }, [userId]);

  useEffect(() => {
    if (isAuthLoading || isProfileLoading) return;
    if (previousUserId.current === undefined) {
      previousUserId.current = userId;
      return;
    }
    const oldUserId = previousUserId.current;
    if (oldUserId && oldUserId !== userId) {
      queryClient.removeQueries({
        predicate: (query) => PRIVATE_QUERY_GROUPS.has(query.queryKey[0]) && query.queryKey[1] === oldUserId,
      });
    }
    previousUserId.current = userId;
  }, [isAuthLoading, isProfileLoading, userId]);

  const value = useMemo(
    () => ({ user, session, profile, isLoading: isAuthLoading || isProfileLoading }),
    [user, session, profile, isAuthLoading, isProfileLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Context modules intentionally export both the provider and its context object.
// eslint-disable-next-line react-refresh/only-export-components
export { AuthContext, AuthProvider };
