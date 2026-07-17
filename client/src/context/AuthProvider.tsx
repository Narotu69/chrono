import { useState, useEffect, type ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import {
  getMe,
  login as apiLogin,
  register as apiRegister,
  verifyEmail as apiVerifyEmail,
  resendOtp as apiResendOtp,
  logout as apiLogout,
  getToken,
} from '../api/auth';
import type { AuthUser } from '../api/auth';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if there's a valid stored token
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setTimeout(() => setLoading(false), 0);
      return;
    }
    getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const result = await apiLogin(email, password);
    if (result.requiresVerification) {
      // Return the result so AuthPage can switch to verify mode
      return result;
    }
    if (result.user) setUser(result.user);
    return result;
  };

  const register = async (name: string, email: string, password: string) => {
    // Returns RegisterResponse — does NOT set user (they must verify email first)
    return apiRegister(name, email, password);
  };

  const verifyEmail = async (email: string, otp: string) => {
    const { user } = await apiVerifyEmail(email, otp);
    setUser(user);
  };

  const resendOtp = async (email: string, purpose: 'verify' | 'reset') => {
    return apiResendOtp(email, purpose);
  };

  const logout = () => {
    apiLogout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
