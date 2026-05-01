import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';

import { User, LoginRequest, RegisterRequest } from '../types/task';
import { authService } from '../services/auth';
import { wsService } from '../services/websocket';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ================= AUTO LOGIN =================
  useEffect(() => {
    const storedUser = authService.getStoredUser();
    const token = localStorage.getItem('accessToken');

    if (storedUser && token) {
      setUser(storedUser);
      wsService.connect(token).catch(console.warn);
    }

    setIsLoading(false);
  }, []);

  // ================= LOGIN =================
  const login = useCallback(async (data: LoginRequest) => {
    const res = await authService.login(data);

    // ONLY set user (NO duplicate localStorage)
    setUser(res.user);

    // websocket connect
    wsService.connect(res.accessToken).catch(console.warn);
  }, []);

  // ================= REGISTER =================
  const register = useCallback(async (data: RegisterRequest) => {
    const res = await authService.register(data);

    setUser(res.user);

    wsService.connect(res.accessToken).catch(console.warn);
  }, []);

  // ================= LOGOUT =================
  const logout = useCallback(async () => {
    await authService.logout();

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    wsService.disconnect();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ================= HOOK =================
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}