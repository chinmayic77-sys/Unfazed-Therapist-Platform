
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("unfazedUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (userData, token) => {
    localStorage.setItem("unfazedUser", JSON.stringify(userData));
    localStorage.setItem("unfazedToken", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("unfazedUser");
    localStorage.removeItem("unfazedToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
