import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { login } from "#/lib/auth";

export const Route = createFileRoute("/login")({
	component: LoginPage,
});

function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const router = useRouter();

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setError("");

		try {
			await login(email, password);
			router.navigate({ to: "/admin" });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Login failed");
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
			<div className="w-full max-w-sm">
				<div className="mb-8 text-center">
					<h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
					<p className="mt-1 text-sm text-gray-500">
						Sign in to manage the cleaning schedule
					</p>
				</div>

				<form
					onSubmit={handleLogin}
					className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
				>
					<div className="mb-4">
						<label
							htmlFor="email"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							Email
						</label>
						<input
							id="email"
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							required
						/>
					</div>

					<div className="mb-4">
						<label
							htmlFor="password"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							Password
						</label>
						<input
							id="password"
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							required
						/>
					</div>

					{error && <p className="mb-4 text-sm text-red-600">{error}</p>}

					<button
						type="submit"
						className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
					>
						Sign in
					</button>
				</form>

				<p className="mt-4 text-center text-sm text-gray-500">
					<Link to="/" className="underline hover:text-gray-700">
						Back to home
					</Link>
				</p>
			</div>
		</div>
	);
}
