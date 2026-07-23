import { supabase } from "#/db-collections/supabase";

export async function login(email: string, password: string) {
	const { data, error } = await supabase.auth.signInWithPassword({
		email,
		password,
	});
	if (error || !data.session) throw new Error(error?.message ?? "Login failed");
	return data.session;
}

export async function logout() {
	const { error } = await supabase.auth.signOut();
	if (error) throw new Error(error.message);
}

export async function requireSession() {
	const { data, error } = await supabase.auth.getSession();
	if (error || !data.session) throw new Error("Unauthorized");
	return data.session;
}
