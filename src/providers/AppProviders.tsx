import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren, useState } from "react";
export function AppProviders({ children }: PropsWithChildren) { const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 60000 } } })); return <QueryClientProvider client={client}>{children}</QueryClientProvider>; }
