import { QueryCache, QueryClient } from '@tanstack/react-query'
import { toApiError } from './errors'
import { notifyError } from './notify-error'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // On ne retente jamais une erreur 4xx (le résultat serait identique)
      retry: (failureCount, error) => {
        const { status } = toApiError(error)
        if (status !== null && status >= 400 && status < 500) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: false,
      staleTime: 10 * 1000,
    },
    mutations: {
      onError: (error) => notifyError(error),
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      const { status } = toApiError(error)
      // Le 401 est géré par la session (setUnauthorizedHandler dans main.tsx).
      // Les erreurs serveur sont signalées une seule fois (id fixe) pour éviter le spam.
      if (status === null || status >= 500) notifyError(error, 'server-error')
    },
  }),
})
