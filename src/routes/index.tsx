import { createFileRoute, Link } from "@tanstack/react-router";
import { useTodaySchedule } from "#/lib/schedule";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	const { days, isLoading } = useTodaySchedule();

	if (isLoading) return null;

	return (
		<div className="min-h-screen bg-gray-50 p-8">
			<div className="mx-auto max-w-lg">
				<div className="mb-8 text-center">
					<h1 className="text-3xl font-bold text-gray-900">Housekept</h1>
					<p className="mt-1 text-sm text-gray-500">
						Kitchen cleaning schedule
					</p>
				</div>

				<div className="space-y-2">
					{days.map((day) => (
						<div
							key={day.date}
							className={`flex items-center justify-between rounded-xl border-2 ${
								day.isToday
									? "border-blue-500 bg-blue-50 shadow-md px-8 py-7"
									: "border-gray-200 bg-white shadow-sm px-5 py-3"
							}`}
						>
							<div>
								<div
									className={`font-medium ${day.isToday ? "text-base text-blue-600" : "text-sm text-gray-500"}`}
								>
									{day.dayName} &middot; {day.date}
								</div>
							</div>
							<div
								className={`font-semibold ${day.isToday ? "text-2xl text-gray-900" : "text-base text-gray-700"}`}
							>
								{day.person ?? "No one assigned"}
							</div>
						</div>
					))}
				</div>

				<div className="mt-8 flex items-center justify-center gap-4">
					<Link
						to="/schedule"
						className="text-sm text-blue-600 underline hover:text-blue-800"
					>
						View full schedule
					</Link>
					<Link
						to="/admin"
						className="text-sm text-gray-500 underline hover:text-gray-700"
					>
						Manage
					</Link>
				</div>
			</div>
		</div>
	);
}
