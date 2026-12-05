"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";

/** One cache per browser tab. Created in state, not at module level, so server renders never share it. */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Data counts as fresh for 30 s: remounts and tab switches inside that window reuse the cache.
            staleTime: 30_000,
            // A 4xx is the backend's answer (403, 404, 400) and won't change on retry; network/5xx may.
            retry: (failures, error) =>
              !(error instanceof ApiError && error.status < 500) &&
              failures < 2,
          },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
