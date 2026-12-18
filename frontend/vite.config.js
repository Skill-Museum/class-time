import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        VitePWA({
            // Read-only viewer: take new deploys on the next visit without prompting
            registerType: "autoUpdate",
            includeAssets: ["favicon.ico", "Skill-Museum.png", "apple-touch-icon-180x180.png"],
            manifest: {
                name: "SMaRC ClassTime",
                short_name: "ClassTime",
                description:
                    "View member class schedules at a glance. Filter by department, search by name, and see who's free right now.",
                start_url: "/",
                display: "standalone",
                background_color: "#ede8df",
                theme_color: "#ede8df",
                icons: [
                    { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
                    { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
                    { src: "maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
                ],
            },
            workbox: {
                navigateFallback: "/index.html",
                runtimeCaching: [
                    {
                        // Latest schedule when online, last saved copy when offline
                        urlPattern: ({ url }) => url.pathname === "/data/classtime.json",
                        handler: "NetworkFirst",
                        options: { cacheName: "schedule-data", networkTimeoutSeconds: 4 },
                    },
                    {
                        urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com",
                        handler: "StaleWhileRevalidate",
                        options: { cacheName: "google-fonts-css" },
                    },
                    {
                        urlPattern: ({ url }) => url.origin === "https://fonts.gstatic.com",
                        handler: "CacheFirst",
                        options: {
                            cacheName: "google-fonts-files",
                            expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                ],
            },
        }),
    ],
});
