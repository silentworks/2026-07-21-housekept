import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect, useState } from "react";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import { useOnline } from "../lib/use-online";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	component: RootComponent,
});

function ClientOnly({ children }: { children: React.ReactNode }) {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	return mounted ? children : null;
}

function RootComponent() {
	const isOnline = useOnline();

	return (
		<>
			{!isOnline && (
				<div className="bg-yellow-100 px-4 py-2 text-center text-sm font-medium text-yellow-800">
					You're offline — showing the last synced schedule.
				</div>
			)}
			<Outlet />
			<ClientOnly>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/>
			</ClientOnly>
		</>
	);
}
