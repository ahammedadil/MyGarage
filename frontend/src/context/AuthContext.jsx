import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser } from "@/api/authApi";
import { getMyProfile } from "@/api/userApi";

const AuthContext = createContext(null);

export const getRoleHomePath = (role) => {
  switch (role) {
    case "admin":
      return "/admin";
    case "receptionist":
      return "/receptionist";
    case "mechanic":
      return "/mechanic";
    case "customer":
    default:
      return "/customer";
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("mygarage_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("mygarage_token")
  );
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener("mygarage:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("mygarage:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await getMyProfile();
        if (active && res?.user) {
          setUser(res.user);
          localStorage.setItem("mygarage_user", JSON.stringify(res.user));
        }
      } catch {
        if (active) {
          setUser(null);
          setToken(null);
          localStorage.removeItem("mygarage_token");
          localStorage.removeItem("mygarage_user");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem("mygarage_token", data.token);
    localStorage.setItem("mygarage_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem("mygarage_token", data.token);
    localStorage.setItem("mygarage_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("mygarage_token");
    localStorage.removeItem("mygarage_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
