
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Load token safely
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem("token");

    if (!storedToken || storedToken === "undefined" || storedToken === "null") {
      return null;
    }

    return storedToken;
  });

  // Load user safely
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");

    // Nothing stored
    if (
      !storedUser ||
      storedUser === "undefined" ||
      storedUser === "null"
    ) {
      return null;
    }

    // Safely parse JSON
    try {
      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Invalid user data in localStorage:", error);

      // Remove corrupted data
      localStorage.removeItem("user");

      return null;
    }
  });

  // Set Authorization header whenever token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // LOGIN
  const login = async (email, password) => {
    const res = await axios.post(`${API_BASE}/auth/login`, {
      email,
      password,
    });

    const authData = res.data?.data ?? res.data;
    const newToken = authData?.token;
    const userData = {
      id: authData?.id,
      email: authData?.email,
      fullName: authData?.fullName,
      role: authData?.role,
    };

    // Validate token
    if (!newToken) {
      throw new Error("Login successful but no token was returned.");
    }

    // Update React state
    setToken(newToken);
    setUser(userData);

    // Save token and user
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));

    return {
      token: newToken,
      user: userData,
    };
  };

  // REGISTER
  const register = async ({ fullName, email, password, phone }) => {
    const res = await axios.post(`${API_BASE}/auth/register`, {
      fullName,
      email,
      password,
      phone,
    });

    const authData = res.data?.data ?? res.data;
    const newToken = authData?.token;
    const userData = {
      id: authData?.id,
      email: authData?.email,
      fullName: authData?.fullName,
      role: authData?.role,
    };

    if (newToken) {
      setToken(newToken);
      setUser(userData);

      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(userData));
    }

    return authData;
  };

  // LOGOUT
  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Remove Authorization header
    delete axios.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoggedIn: !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// CUSTOM HOOK
export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}

