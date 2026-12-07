import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../services/supabase";
import { queryClient } from "../services/queryClient";

const AuthContext = createContext(null);

// Only user-owned queries are removed. Public stay/city/settings caches stay intact.
const PRIVATE_QUERY_GROUPS = new Set([
  "profile",
  "bookings",
  "favorites",
  "favoriteStays",
]);

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const previousUserId = useRef(undefined);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  useEffect(() => {
    if (isLoading) return;

    // The first resolved session is hydration, not an account switch.
    if (previousUserId.current === undefined) {
      previousUserId.current = userId;
      return;
    }

    const oldUserId = previousUserId.current;
    if (oldUserId && oldUserId !== userId) {
      queryClient.removeQueries({
        predicate: (query) =>
          PRIVATE_QUERY_GROUPS.has(query.queryKey[0]) &&
          query.queryKey[1] === oldUserId,
      });
    }

    previousUserId.current = userId;
  }, [isLoading, userId]);

  const value = useMemo(
    () => ({ user, session, isLoading }),
    [user, session, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext, AuthProvider };
