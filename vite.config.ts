import { supalite } from "@supabase/lite/vite";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackRouter } from "@tanstack/router-plugin/vite";

import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools({ injectSource: { enabled: false } }),
		supalite(),
		tailwindcss(),
		tanstackRouter({ target: "react" }),
		viteReact(),
		VitePWA({
			registerType: "autoUpdate",
			injectRegister: "auto",
			// @supabase/lite mocks Supabase in dev; the SW only matters for build/preview/prod
			devOptions: { enabled: false },
			includeAssets: ["favicon.ico", "logo.svg", "logo192.png", "logo512.png"],
			manifest: {
				name: "Housekept",
				short_name: "Housekept",
				description: "Kitchen cleaning rotation schedule",
				start_url: "/",
				scope: "/",
				display: "standalone",
				background_color: "#f9fafb",
				theme_color: "#2563eb",
				icons: [
					{
						src: "favicon.ico",
						sizes: "64x64 48x48 32x32 24x24 16x16",
						type: "image/x-icon",
					},
					{ src: "logo.svg", sizes: "any", type: "image/svg+xml" },
					{ src: "logo192.png", sizes: "192x192", type: "image/png" },
					{ src: "logo512.png", sizes: "512x512", type: "image/png" },
				],
			},
			workbox: {
				globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
				navigateFallback: "/index.html",
				runtimeCaching: [
					{
						// PostgREST reads (people/cleaning_schedule) - keep last-synced
						// data available offline. Never cache /auth/v1/* - auth calls
						// should hit the network or fail, not serve stale tokens.
						urlPattern: ({ url, request }) =>
							request.method === "GET" && url.pathname.startsWith("/rest/v1/"),
						handler: "NetworkFirst",
						options: {
							cacheName: "supabase-rest-cache",
							networkTimeoutSeconds: 4,
							cacheableResponse: { statuses: [0, 200] },
							expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 },
						},
					},
				],
			},
		}),
	],
});

export default config;
