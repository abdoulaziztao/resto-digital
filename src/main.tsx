import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  setPaymentRequiredHandler,
  setUnauthorizedHandler,
} from '@/lib/api/client'
import { queryClient } from '@/lib/api/query-client'
import { meQueryOptions } from '@/features/auth/queries'
import { endSession, hasSession } from '@/features/auth/session'
import { DirectionProvider } from './context/direction-provider'
import { FontProvider } from './context/font-provider'
import { ThemeProvider } from './context/theme-provider'
// Generated Routes
import { routeTree } from './routeTree.gen'
// Styles
import './styles/index.css'

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

// Le serveur a répondu 401 : jeton expiré ou invalide.
// Le test hasSession() évite d'agir plusieurs fois quand plusieurs requêtes échouent ensemble.
setUnauthorizedHandler(() => {
  if (!hasSession()) return
  endSession(queryClient)
  toast.error('Session expirée, reconnecte-toi.')
  router.navigate({
    to: '/sign-in',
    search: { redirect: router.history.location.href },
    replace: true,
  })
})

// Le serveur a répondu 402 : l'abonnement a expiré depuis le dernier chargement du profil.
// On recharge le profil : l'écran de blocage (SubscriptionGate) prend ensuite le relais.
setPaymentRequiredHandler(() => {
  void queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey })
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <FontProvider>
            <DirectionProvider>
              <RouterProvider router={router} />
            </DirectionProvider>
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}
