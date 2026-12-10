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
      setProfile(null);
      setIsProfileLoading(false);
      return () => { isCurrent = false; };
    }

    setIsProfileLoading(true);
    supabase.from("profiles")
      .select("id, role, is_active, can_manage_users, can_manage_roles")
      .eq("id", userId)
      .single()
      .then(async ({ data, error }) => {
        if (!isCurrent) return;
        if (error || !data || !data.is_active) {
          setProfile(null);
          await supabase.auth.signOut();
          return;
        }
        setProfile(data);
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

export { AuthContext, AuthProvider };
