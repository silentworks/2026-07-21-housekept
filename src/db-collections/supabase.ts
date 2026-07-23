import { createClient } from "@supabase/supabase-js";

// In dev, the @supabase/lite Vite plugin mounts the API on this same origin
// (same-process, no separate backend, no CORS) — see vite.config.ts.
const supabaseUrl = import.meta.env.DEV
	? window.location.origin
	: import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.DEV
	? "any-string-works-for-now"
	: import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
	throw new Error(
		"VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set (see .env.example)",
	);
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
