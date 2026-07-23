import { eq, gte, inArray, lte, useLiveQuery } from "@tanstack/react-db";
import { cleaningScheduleCollection, peopleCollection } from "#/db-collections";

export interface DaySchedule {
	id: string;
	date: string;
	status: string;
	personId: string;
	person: { name: string } | null;
}

export interface DayInfo {
	date: string;
	dayName: string;
	person: string | null;
	isToday: boolean;
}

export function utcMonday(): string {
	const now = new Date();
	const d = new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
	);
	const day = d.getUTCDay();
	d.setUTCDate(d.getUTCDate() - ((day + 6) % 7));
	return d.toISOString().split("T")[0];
}

function todayUtc(): Date {
	const now = new Date();
	return new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
	);
}

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function usePeople() {
	return useLiveQuery((q) =>
		q.from({ p: peopleCollection }).orderBy(({ p }) => p.rotation_order, "asc"),
	);
}

export function useWeekSchedule(weekStart: string) {
	const monday = new Date(`${weekStart}T00:00:00Z`);
	const sunday = new Date(monday);
	sunday.setUTCDate(monday.getUTCDate() + 6);
	const weekEnd = sunday.toISOString().split("T")[0];

	const { data, isLoading } = useLiveQuery(
		(q) =>
			q
				.from({ s: cleaningScheduleCollection })
				.join(
					{ p: peopleCollection },
					({ s, p }) => eq(s.person_id, p.id),
					"inner",
				)
				.where(({ s }) => gte(s.date, weekStart) && lte(s.date, weekEnd))
				.orderBy(({ s }) => s.date, "asc")
				.select(({ s, p }) => ({
					id: s.id,
					date: s.date,
					status: s.status,
					personId: s.person_id,
					personName: p.name,
				})),
		[weekStart, weekEnd],
	);

	const days: Array<DaySchedule> = (data ?? []).map((r) => ({
		id: r.id,
		date: r.date,
		status: r.status,
		personId: r.personId,
		person: r.personName ? { name: r.personName } : null,
	}));

	return { days, weekStart, weekEnd, isLoading };
}

export function useTodaySchedule() {
	const today = todayUtc();
	const todayStr = today.toISOString().split("T")[0];

	const yesterday = new Date(today);
	yesterday.setUTCDate(today.getUTCDate() - 1);
	const yesterdayStr = yesterday.toISOString().split("T")[0];

	const tomorrow = new Date(today);
	tomorrow.setUTCDate(today.getUTCDate() + 1);
	const tomorrowStr = tomorrow.toISOString().split("T")[0];

	const { data, isLoading } = useLiveQuery(
		(q) =>
			q
				.from({ s: cleaningScheduleCollection })
				.join(
					{ p: peopleCollection },
					({ s, p }) => eq(s.person_id, p.id),
					"inner",
				)
				.where(({ s }) =>
					inArray(s.date, [yesterdayStr, todayStr, tomorrowStr]),
				)
				.select(({ s, p }) => ({ date: s.date, personName: p.name })),
		[todayStr],
	);

	const dateMap = new Map((data ?? []).map((r) => [r.date, r.personName]));

	const days: Array<DayInfo> = [
		{
			date: yesterdayStr,
			dayName: dayNames[yesterday.getUTCDay()],
			person: dateMap.get(yesterdayStr) ?? null,
			isToday: false,
		},
		{
			date: todayStr,
			dayName: dayNames[today.getUTCDay()],
			person: dateMap.get(todayStr) ?? null,
			isToday: true,
		},
		{
			date: tomorrowStr,
			dayName: dayNames[tomorrow.getUTCDay()],
			person: dateMap.get(tomorrowStr) ?? null,
			isToday: false,
		},
	];

	return { days, isLoading };
}
