import { QueryClient } from "@tanstack/react-query";
import { ApiException } from "./apiClient";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry uniquement si ce n'est pas une erreur métier (4xx)
      retry: (failureCount, error) => {
        if (error instanceof ApiException && error.status < 500) return false;
        return failureCount < 2;
      },
      // Pas de refetch automatique au focus par défaut sur les listes
      refetchOnWindowFocus: false,
      staleTime: 60_000, // 1 minute par défaut
    },
    mutations: {
      // Pas de retry automatique sur les mutations
      retry: false,
    },
  },
});
