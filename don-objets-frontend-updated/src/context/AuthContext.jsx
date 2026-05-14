import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  loginUser,
  logoutUser,
  refreshTokenRequest,
  registerUser
} from "../api/authApi";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const refreshAccessToken = useCallback(async () => {
    const data = await refreshTokenRequest();

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.accessToken;
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const data = await refreshTokenRequest();

        if (isMounted) {
          setAccessToken(data.accessToken);
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoadingAuth(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  async function register(payload) {
    return await registerUser(payload);
  }

  async function login(payload) {
    const data = await loginUser(payload);

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data;
  }

  async function logout() {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({
      accessToken,
      user,
      loadingAuth,
      isAuthenticated: Boolean(accessToken && user),
      register,
      login,
      logout,
      refreshAccessToken,
      setAccessToken,
      setUser,
      hasRole: (role) => user?.roles?.includes(role) ?? false,
      hasAnyRole: (roles) =>
        Array.isArray(roles) && roles.some((role) => user?.roles?.includes(role))
    }),
    [accessToken, user, loadingAuth, refreshAccessToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}