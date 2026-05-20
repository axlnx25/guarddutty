import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Role } from "@/shared/constants";

export interface AuthUser {
  id: string;
  matricule: string;
  role: Role;
  nom: string;
  prenom: string;
  promotionId: string | null;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  passwordMustChange: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser, passwordMustChange?: boolean) => void;
  setPasswordChanged: () => void;
  logout: () => void;
}

// SSR-safe storage shim
const isBrowser = typeof window !== "undefined";
const storage = createJSONStorage(() =>
  isBrowser
    ? localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
);

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      passwordMustChange: false,
      isAuthenticated: false,
      login: (token, user, passwordMustChange = false) =>
        set({ accessToken: token, user, isAuthenticated: true, passwordMustChange }),
      setPasswordChanged: () => set({ passwordMustChange: false }),
      logout: () =>
        set({ user: null, accessToken: null, isAuthenticated: false, passwordMustChange: false }),
    }),
    {
      name: "guerite-auth",
      storage,
    },
  ),
);
