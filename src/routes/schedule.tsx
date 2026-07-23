import { createFileRoute, Link } from "@tanstack/react-router";
import type { DaySchedule } from "#/lib/schedule";
import { useWeekSchedule, utcMonday } from "#/lib/schedule";

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toUtcDate(dateStr: string) {
	return new Date(dateStr + "T00:00:00Z");
}

function formatDisplayDate(dateStr: string) {
	const d = toUtcDate(dateStr);
	return {
		dayName: dayNames[d.getUTCDay() === 0 ? 6 : d.getUTCDay() - 1],
		dateNum: d.getUTCDate(),
		month: d.toLocaleString("en", { month: "short", timeZone: "UTC" }),
	};
}

function isToday(dateStr: string) {
	const today = new Date();
	const todayUTC = new Date(
		Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
	);
	const d = toUtcDate(dateStr);
	return d.getTime() === todayUTC.getTime();
}

export const Route = createFileRoute("/schedule")({
	validateSearch: (search: Record<string, string | undefined>) => ({
		week: search.week,
	}),
	component: SchedulePage,
});

function SchedulePage() {
	const { week } = Route.useSearch();
	const { days, weekStart, weekEnd, isLoading } = useWeekSchedule(
		week ?? utcMonday(),
	);

	if (isLoading) return null;

	const monday = toUtcDate(weekStart);

	const prevWeek = new Date(monday);
	prevWeek.setUTCDate(monday.getUTCDate() - 7);
	const nextWeek = new Date(monday);
	nextWeek.setUTCDate(monday.getUTCDate() + 7);

	const weekLabel = `${monday.toLocaleString("en", { month: "short", day: "numeric", timeZone: "UTC" })} – ${toUtcDate(weekEnd).toLocaleString("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}`;

	const dayMap = new Map<string, DaySchedule>();
	for (const day of days) {
		dayMap.set(day.date, day);
	}

	const weekDays: Array<{ date: string; schedule: DaySchedule | undefined }> =
		[];
	for (let i = 0; i < 7; i++) {
		const d = new Date(monday);
		d.setUTCDate(monday.getUTCDate() + i);
		const dateStr = d.toISOString().split("T")[0];
		weekDays.push({ date: dateStr, schedule: dayMap.get(dateStr) });
	}

	return (
		<div className="min-h-screen bg-gray-50 p-8">
			<div className="mx-auto max-w-5xl">
				<div className="mb-8 flex items-center justify-between">
					<h1 className="text-3xl font-bold text-gray-900">
						Cleaning Schedule
					</h1>
					<Link
						to="/"
						className="text-sm text-gray-500 underline hover:text-gray-700"
					>
						Home
					</Link>
				</div>

				<div className="mb-8 flex items-center justify-between rounded-xl bg-white px-6 py-4 shadow-sm">
					<Link
						to="/schedule"
						search={{ week: prevWeek.toISOString().split("T")[0] }}
						className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
					>
						&larr; Previous
					</Link>
					<span className="text-lg font-semibold text-gray-900">
						{weekLabel}
					</span>
					<Link
						to="/schedule"
						search={{ week: nextWeek.toISOString().split("T")[0] }}
						className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
					>
						Next &rarr;
					</Link>
				</div>

				<div className="space-y-2">
					{weekDays.map(({ date, schedule }) => {
						const info = formatDisplayDate(date);
						const today = isToday(date);
						return (
							<div
								key={date}
								className={`flex items-center gap-4 rounded-xl border-2 px-5 py-4 ${
									today
										? "border-blue-500 bg-blue-50 shadow-md"
										: "border-gray-200 bg-white shadow-sm"
								}`}
							>
								<div className="w-12 text-center">
									<div className="text-xs font-medium uppercase tracking-wide text-gray-500">
										{info.dayName}
									</div>
									<div
										className={`text-2xl font-bold ${today ? "text-blue-600" : "text-gray-900"}`}
									>
										{info.dateNum}
									</div>
								</div>
								<div className="text-sm text-gray-500 w-10">{info.month}</div>
								{schedule ? (
									<div className="flex flex-1 items-center gap-3">
										<div className="text-lg font-semibold text-gray-900">
											{schedule.person?.name}
										</div>
										{schedule.status !== "scheduled" && (
											<span
												className={`rounded-full px-2 py-0.5 text-xs font-medium ${
													schedule.status === "completed"
														? "bg-green-100 text-green-700"
														: schedule.status === "missed"
															? "bg-red-100 text-red-700"
															: schedule.status === "swapped"
																? "bg-yellow-100 text-yellow-700"
																: ""
												}`}
											>
												{schedule.status}
											</span>
										)}
									</div>
								) : (
									<div className="flex-1 text-sm text-gray-400">No data</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
