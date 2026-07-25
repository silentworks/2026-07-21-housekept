import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import type { ReactNode } from "react";

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Must exceed the persister's maxAge below, or restored entries
			// get garbage-collected before they're ever read back.
			gcTime: 1000 * 60 * 60 * 24,
		},
	},
});

const persister = createSyncStoragePersister({
	storage: window.localStorage,
	key: "housekept-query-cache",
});

export function getContext() {
	return { queryClient };
}

export function QueryProvider({ children }: { children: ReactNode }) {
	return (
		<PersistQueryClientProvider
			client={queryClient}
			persistOptions={{
				persister,
				maxAge: 1000 * 60 * 60 * 24,
				dehydrateOptions: {
					// Only persist the people/cleaning_schedule collection reads -
					// keeps anything auth- or devtools-related out of localStorage.
					shouldDehydrateQuery: (query) =>
						query.queryKey[0] === "people" ||
						query.queryKey[0] === "cleaning_schedule",
				},
			}}
		>
			{children}
		</PersistQueryClientProvider>
	);
}
