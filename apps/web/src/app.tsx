import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';

import { queryClient } from './api/query-client';
import { router } from './routes/router';

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
    <Toaster
      richColors
      position="top-right"
      toastOptions={{
        className: 'font-sans'
      }}
    />
  </QueryClientProvider>
);
