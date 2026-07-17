export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  email: string;
  devOtp?: string;
}

export interface OtpResponse {
  message: string;
  devOtp?: string;
}

const BASE = '/api/auth';
const TOKEN_KEY = 'chrono-token';

/** Safely parse the response body as JSON.
 *  Falls back to a plain error message when the server returns
 *  an empty body or a non-JSON payload (e.g. HTML 502 from proxy). */
async function safeJson(res: Response): Promise<Record<string, unknown>> {
  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      // JSON parse failed despite correct content-type
    }
  }
  // Non-JSON or empty body — consume it and return a synthetic error object
  await res.text().catch(() => '');
  return { error: 'Unable to reach the server. Please make sure the backend is running.' };
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function register(name: string, email: string, password: string): Promise<RegisterResponse> {
  const res = await fetch(`${BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error((data.error as string) || 'Registration failed.');
  return data as unknown as RegisterResponse;
}

export async function verifyEmail(email: string, otp: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE}/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error((data.error as string) || 'OTP verification failed.');
  setToken(data.token as string);
  return data as unknown as AuthResponse;
}

export async function resendOtp(email: string, purpose: 'verify' | 'reset'): Promise<OtpResponse> {
  const res = await fetch(`${BASE}/resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, purpose }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error((data.error as string) || 'Failed to resend OTP.');
  return data as unknown as OtpResponse;
}

export interface LoginResult {
  token?: string;
  user?: AuthUser;
  requiresVerification?: boolean;
  email?: string;
  devOtp?: string;
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await safeJson(res);
  if (res.status === 403 && data.requiresVerification) {
    // User needs to verify email
    return { requiresVerification: true, email: data.email as string, devOtp: data.devOtp as string };
  }
  if (!res.ok) throw new Error((data.error as string) || 'Login failed.');
  setToken(data.token as string);
  return data as unknown as LoginResult;
}

export async function getMe(): Promise<AuthUser> {
  const res = await fetch(`${BASE}/me`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
  });
  if (!res.ok) {
    clearToken();
    throw new Error('Session expired. Please log in again.');
  }
  const data = await safeJson(res);
  return data as unknown as AuthUser;
}

export function logout(): void {
  clearToken();
}

export async function forgotPassword(email: string): Promise<OtpResponse> {
  const res = await fetch(`${BASE}/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error((data.error as string) || 'Failed to request password reset.');
  return data as unknown as OtpResponse;
}

export async function resetPassword(email: string, otp: string, newPassword: string): Promise<{ message: string }> {
  const res = await fetch(`${BASE}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, newPassword }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error((data.error as string) || 'Failed to reset password.');
  return data as unknown as { message: string };
}
