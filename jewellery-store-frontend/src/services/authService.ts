import axios from 'axios';
import { UserRole } from '@/store/useAuthStore';

export interface LoginReqDto {
  email: string;
  password: string;
}

export interface RegisterReqDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResDto {
  token: string;
  refreshToken: string;
  email: string;
  phone?: string;
  role: UserRole;
  message: string;
}

const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8080';

export interface MessageResDto {
  message: string;
}

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<Partial<MessageResDto>>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}

export const authService = {
  login: async (payload: LoginReqDto): Promise<AuthResDto> => {
    const response = await axios.post<AuthResDto>(`${AUTH_BASE_URL}/login`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  register: async (payload: RegisterReqDto): Promise<AuthResDto> => {
    const response = await axios.post<AuthResDto>(`${AUTH_BASE_URL}/register`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },
  googleLogin: async (credential: string): Promise<AuthResDto> => {
    const response = await axios.post<AuthResDto>(
      `${AUTH_BASE_URL}/auth/google`,
      { credential },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  },
  forgotPassword: async (email: string): Promise<MessageResDto> => {
    const response = await axios.post<MessageResDto>(`${AUTH_BASE_URL}/forgot-password`, { email });
    return response.data;
  },
  resetPassword: async (token: string, newPassword: string): Promise<MessageResDto> => {
    const response = await axios.post<MessageResDto>(`${AUTH_BASE_URL}/reset-password`, {
      token,
      newPassword,
    });
    return response.data;
  },
  logout: async (): Promise<void> => {
    try {
      await axios.post(`${AUTH_BASE_URL}/user/logout`);
    } catch {
      // Still clear client session even if the server call fails or token already expired
    }
  },
};