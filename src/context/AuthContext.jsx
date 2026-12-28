import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../services/supabase";
import { queryClient } from "../services/queryClient";

const AuthContext = createContext(null);
const PRIVATE_QUERY_GROUPS = new Set(["profile", "bookings", "favorites", "favoriteStays"]);
const PROFILE_STALE_TIME = 5 * 60 * 1000;

async function fetchProfile(userId, forceRefresh = false) {
  return queryClient.fetchQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, role, is_active, can_manage_users, can_manage_roles")
        .eq("id", userId)
        .abortSignal(AbortSignal.timeout(10000))
        .single();

      if (error) throw error;
      if (!data || !data.is_active) {
        throw new Error("حساب کاربری غیرفعال است.");
      }

      return data;
    },
    staleTime: forceRefresh ? 0 : PROFILE_STALE_TIME,
    retry: 1,
    retryDelay: 1000,
  });
}

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const previousUserId = useRef(undefined);
  const currentUserId = useRef(null);
  const profileRequestId = useRef(0);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const nextUserId = newSession?.user?.id ?? null;
      const userChanged = currentUserId.current !== nextUserId;

      currentUserId.current = nextUserId;
      setSession(newSession);
      setIsAuthLoading(false);

      // Token refreshes and other same-user auth events must not clear the
      // profile or restart protected routes while the app resumes from sleep.
      if (userChanged) {
        profileRequestId.current += 1;
        setProfile(null);
        setIsProfileLoading(Boolean(nextUserId));
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  useEffect(() => {
    let isCurrent = true;
    const requestId = ++profileRequestId.current;

    if (!userId) {
      setProfile(null);
      setIsProfileLoading(false);
      return () => {
        isCurrent = false;
      };
    }

    setIsProfileLoading(true);

    fetchProfile(userId)
      .then((data) => {
        if (isCurrent && requestId === profileRequestId.current) {
          setProfile(data);
        }
      })
      .catch((error) => {
        if (!isCurrent || requestId !== profileRequestId.current) return;

        // A temporary network failure is not proof that the session is invalid.
        // Keep the session intact and let the next foreground/reconnect retry.
        console.error("Profile loading failed:", error);
        setProfile(null);
      })
      .finally(() => {
        if (isCurrent && requestId === profileRequestId.current) {
          setIsProfileLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return undefined;

    const refreshProfile = () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;

      const requestId = ++profileRequestId.current;
      setIsProfileLoading(true);

      fetchProfile(userId, true)
        .then((data) => {
          if (requestId === profileRequestId.current && currentUserId.current === userId) {
            setProfile(data);
          }
        })
        .catch((error) => {
          if (requestId !== profileRequestId.current) return;
          // Do not sign out on a temporary resume/reconnect failure.
          console.error("Profile refresh failed:", error);
        })
        .finally(() => {
          if (requestId === profileRequestId.current) {
            setIsProfileLoading(false);
          }
        });
    };

    document.addEventListener("visibilitychange", refreshProfile);
    window.addEventListener("online", refreshProfile);

    return () => {
      document.removeEventListener("visibilitychange", refreshProfile);
      window.removeEventListener("online", refreshProfile);
    };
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
        predicate: (query) =>
          PRIVATE_QUERY_GROUPS.has(query.queryKey[0]) &&
          query.queryKey[1] === oldUserId,
      });
    }
    previousUserId.current = userId;
  }, [isAuthLoading, isProfileLoading, userId]);

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      isLoading: isAuthLoading || isProfileLoading,
    }),
    [user, session, profile, isAuthLoading, isProfileLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Context modules intentionally export both the provider and its context object.
// eslint-disable-next-line react-refresh/only-export-components
export { AuthContext, AuthProvider };
