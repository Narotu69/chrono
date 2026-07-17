import { createContext } from 'react';
import type { AuthUser, LoginResult, RegisterResponse, OtpResponse } from '../api/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (name: string, email: string, password: string) => Promise<RegisterResponse>;
  verifyEmail: (email: string, otp: string) => Promise<void>;
  resendOtp: (email: string, purpose: 'verify' | 'reset') => Promise<OtpResponse>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
