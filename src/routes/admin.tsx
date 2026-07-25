import {
	createFileRoute,
	Link,
	redirect,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { cleaningScheduleCollection, peopleCollection } from "#/db-collections";
import { logout, requireSession } from "#/lib/auth";
import { usePeople, useWeekSchedule, utcMonday } from "#/lib/schedule";
import { useOnline } from "#/lib/use-online";

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const Route = createFileRoute("/admin")({
	beforeLoad: async () => {
		try {
			await requireSession();
		} catch {
			throw redirect({ to: "/login" });
		}
	},
	component: AdminPage,
});

function AdminPage() {
	const router = useRouter();
	const isOnline = useOnline();
	const { data: people = [], isLoading: peopleLoading } = usePeople();
	const { days: schedule, isLoading: scheduleLoading } = useWeekSchedule(
		utcMonday(),
	);

	const [date1, setDate1] = useState("");
	const [date2, setDate2] = useState("");
	const [message, setMessage] = useState("");
	const [swapLoading, setSwapLoading] = useState(false);

	const [editingId, setEditingId] = useState<string | null>(null);
	const [editName, setEditName] = useState("");

	const handleSwap = async () => {
		if (!isOnline) {
			setMessage("You're offline — swapping days requires a connection.");
			return;
		}

		if (!date1 || !date2) {
			setMessage("Please select both dates");
			return;
		}

		setSwapLoading(true);
		setMessage("");

		try {
			const row1 = schedule.find((d) => d.date === date1);
			const row2 = schedule.find((d) => d.date === date2);
			if (!row1 || !row2) {
				setMessage("Selected dates not found in schedule");
				setSwapLoading(false);
				return;
			}

			const tx1 = cleaningScheduleCollection.update(row1.id, (draft) => {
				draft.person_id = row2.personId;
				draft.status = "swapped";
				draft.swapped_with = row1.personId;
			});
			const tx2 = cleaningScheduleCollection.update(row2.id, (draft) => {
				draft.person_id = row1.personId;
				draft.status = "swapped";
				draft.swapped_with = row2.personId;
			});
			await Promise.all([tx1.isPersisted.promise, tx2.isPersisted.promise]);

			setMessage("Swap completed successfully!");
			setDate1("");
			setDate2("");
		} catch (err) {
			setMessage(err instanceof Error ? err.message : "Swap failed");
		} finally {
			setSwapLoading(false);
		}
	};

	const handleSignOut = async () => {
		await logout();
		router.navigate({ to: "/login" });
	};

	const startEdit = (person: { id: string; name: string }) => {
		setEditingId(person.id);
		setEditName(person.name);
	};

	const cancelEdit = () => {
		setEditingId(null);
		setEditName("");
	};

	const saveName = async (id: string) => {
		if (!isOnline) {
			setMessage("You're offline — renaming requires a connection.");
			return;
		}

		try {
			const tx = peopleCollection.update(id, (draft) => {
				draft.name = editName.trim();
			});
			await tx.isPersisted.promise;
			setEditingId(null);
			setEditName("");
		} catch (err) {
			setMessage(err instanceof Error ? err.message : "Failed to update name");
		}
	};

	if (peopleLoading || scheduleLoading) {
		return (
			<div className="min-h-screen bg-gray-50 p-8">
				<div className="mx-auto max-w-lg text-center text-gray-500">
					Loading...
				</div>
			</div>
		);
	}

	const scheduleDays = schedule.map((d) => {
		const dayDate = new Date(`${d.date}T00:00:00Z`);
		return {
			date: d.date,
			dayName: dayNames[dayDate.getUTCDay()],
			person: d.person,
		};
	});

	return (
		<div className="min-h-screen bg-gray-50 p-8">
			<div className="mx-auto max-w-lg">
				<div className="mb-8 flex items-center justify-between">
					<h1 className="text-2xl font-bold text-gray-900">Admin</h1>
					<div className="flex items-center gap-4 text-sm">
						<Link
							to="/schedule"
							className="text-blue-600 underline hover:text-blue-800"
						>
							Schedule
						</Link>
						<Link
							to="/"
							className="text-blue-600 underline hover:text-blue-800"
						>
							Home
						</Link>
					</div>
				</div>

				{!isOnline && (
					<p className="mb-4 rounded-lg bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
						You're offline. Sign-in stays active, but swaps and renames need a
						connection.
					</p>
				)}

				<div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
					<h2 className="mb-4 text-lg font-semibold text-gray-900">
						Swap Days
					</h2>

					<div className="mb-4">
						<label
							htmlFor="date1"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							First date
						</label>
						<input
							id="date1"
							type="date"
							value={date1}
							onChange={(e) => setDate1(e.target.value)}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						/>
					</div>

					<div className="mb-6">
						<label
							htmlFor="date2"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							Second date
						</label>
						<input
							id="date2"
							type="date"
							value={date2}
							onChange={(e) => setDate2(e.target.value)}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						/>
					</div>

					<button
						type="button"
						onClick={handleSwap}
						disabled={swapLoading || !isOnline}
						className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
					>
						{swapLoading ? "Swapping..." : "Swap"}
					</button>

					{message && (
						<p
							className={`mt-4 text-sm ${message.includes("success") ? "text-green-600" : "text-red-600"}`}
						>
							{message}
						</p>
					)}
				</div>

				<div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
					<h2 className="mb-4 text-lg font-semibold text-gray-900">People</h2>
					<div className="space-y-2">
						{people.map((person) => (
							<div
								key={person.id}
								className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2"
							>
								{editingId === person.id ? (
									<div className="flex flex-1 items-center gap-2">
										<input
											type="text"
											value={editName}
											onChange={(e) => setEditName(e.target.value)}
											className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
										/>
										<button
											type="button"
											onClick={() => saveName(person.id)}
											disabled={!isOnline}
											className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
										>
											Save
										</button>
										<button
											type="button"
											onClick={cancelEdit}
											className="rounded bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-400"
										>
											Cancel
										</button>
									</div>
								) : (
									<>
										<span className="text-sm font-medium text-gray-700">
											{person.name}
										</span>
										<button
											type="button"
											onClick={() => startEdit(person)}
											disabled={!isOnline}
											className="text-xs text-blue-600 underline hover:text-blue-800 disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline"
										>
											Edit
										</button>
									</>
								)}
							</div>
						))}
					</div>
				</div>

				<div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
					<h2 className="mb-3 text-lg font-semibold text-gray-900">
						Current week
					</h2>
					<div className="space-y-1">
						{scheduleDays.map((day) => (
							<div
								key={day.date}
								className="flex justify-between rounded-lg bg-gray-50 px-4 py-2 text-sm"
							>
								<span className="text-gray-500">
									{day.dayName} {day.date}
								</span>
								<span className="font-medium text-gray-800">
									{day.person?.name}
								</span>
							</div>
						))}
					</div>
				</div>

				<div className="mt-8 border-t border-gray-200 pt-6 text-center">
					<button
						type="button"
						onClick={handleSignOut}
						className="text-sm text-red-600 underline hover:text-red-800"
					>
						Sign out
					</button>
				</div>
			</div>
		</div>
	);
}
