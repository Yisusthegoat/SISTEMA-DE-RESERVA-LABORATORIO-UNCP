import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  api,
  authApi,
  renewSession,
  setAccessToken,
  setSessionLostHandler,
} from "../../services/api";
import { AuthContext } from "./AuthContext";
import type { Profile, TokenResponse } from "./types";
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const clear = useCallback(
    (sessionExpired: boolean) => {
      setAccessToken(null);
      queryClient.clear();
      setUser(null);
      setExpired(sessionExpired);
    },
    [queryClient],
  );
  const reloadProfile = useCallback(async () => {
    const { data } = await api.get<Profile>("/auth/me");
    setUser(data);
  }, []);
  useEffect(() => {
    let active = true;
    setSessionLostHandler(() => clear(true));
    renewSession()
      .then(() => api.get<Profile>("/auth/me"))
      .then(({ data }) => {
        if (active) setUser(data);
      })
      .catch(() => {
        if (active) clear(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      setSessionLostHandler();
    };
  }, [clear]);
  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await authApi.post<TokenResponse>("/auth/login", {
        email,
        password,
      });
      setAccessToken(data.accessToken);
      queryClient.clear();
      try {
        await reloadProfile();
        setExpired(false);
      } catch (error) {
        clear(false);
        throw error;
      }
    },
    [clear, queryClient, reloadProfile],
  );
  const logout = useCallback(async () => {
    try {
      await authApi.post("/auth/logout");
    } finally {
      clear(false);
    }
  }, [clear]);
  const value = useMemo(
    () => ({
      user,
      loading,
      expired,
      login,
      logout,
      reloadProfile,
      hasPermission: (permission: string) =>
        !!user?.permissions.includes(permission),
      hasRole: (role: string) =>
        !!user?.roles.some(
          (item) => item.role.isActive && item.role.code === role,
        ),
    }),
    [user, loading, expired, login, logout, reloadProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
