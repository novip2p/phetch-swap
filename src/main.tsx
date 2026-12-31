import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import superjson from 'superjson';
import { Router } from 'wouter';
import App from './App';
import { trpc } from './lib/trpc';
import { isUnauthorizedError, startLogin } from './const';
import './index.css';

function handleAuthError(error: unknown) {
  if (isUnauthorizedError(error) && !window.location.pathname.startsWith('/api/')) {
    startLogin();
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const code = (error as { data?: { code?: string } })?.data?.code;
        if (code && code !== 'INTERNAL_SERVER_ERROR' && code !== 'TIMEOUT') return false;
        return failureCount < 2;
      },
    },
  },
  queryCache: new QueryCache({ onError: handleAuthError }),
  mutationCache: new MutationCache({ onError: handleAuthError }),
});

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: `${import.meta.env.VITE_API_ORIGIN ?? ''}/api/trpc`,
      transformer: superjson,
      maxURLLength: 2000,
    }),
  ],
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <App />
        </Router>
      </QueryClientProvider>
    </trpc.Provider>
  </StrictMode>,
);
