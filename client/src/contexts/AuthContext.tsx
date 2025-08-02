import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import axios from "axios";

interface AuthContextType {
  login: (username: string, password: string) => Promise<boolean>;
  isAuthenticated: boolean;
  user: string | null;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        if (token) {
          axios.defaults.headers.common["Authorization"] = `Basic ${token}`;

          const response = await axios.get("/api/health");
          if (response.status === 200) {
            setIsAuthenticated(true);
            setUser(localStorage.getItem("auth_user"));
          } else {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_user");
          }
        }
      } catch (error) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    try {
      const token = btoa(`${username}:${password}`);
      axios.defaults.headers.common["Authorization"] = `Basic ${token}`;

      const response = await axios.get("/api/health");

      if (response.status === 200) {
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", username);
        setIsAuthenticated(true);
        setUser(username);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    delete axios.defaults.headers.common["Authorization"];
    setIsAuthenticated(false);
    setUser(null);
  };

  const value: AuthContextType = {
    isAuthenticated,
    isLoading,
    logout,
    login,
    user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
