import { createContext, useContext } from 'react';

export type UserRole = 'admin' | 'staff' | null;

export interface AuthUser {
  username: string;
  role: UserRole;
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => false,
  logout: () => {},
  isAuthenticated: false,
  isAdmin: false,
});

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Validates credentials using strict string equality only.
 * No transformations (trim, toLowerCase, etc.) are applied.
 */
export function validateCredentials(username: string, password: string): AuthUser | null {
  if (username === 'admin' && password === 'admin123') {
    return { username: 'admin', role: 'admin' };
  }
  if (username === 'staff' && password === 'staff123') {
    return { username: 'staff', role: 'staff' };
  }
  return null;
}
