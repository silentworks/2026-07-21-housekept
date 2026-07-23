import { supabaseCollectionOptions } from "@supabase-labs/tanstack-db";
import { createCollection } from "@tanstack/react-db";
import { z } from "zod";
import { queryClient } from "#/integrations/tanstack-query/root-provider";
import { supabase } from "./supabase";

const PeopleSchema = z.object({
	id: z.string(),
	name: z.string(),
	rotation_order: z.number(),
	created_at: z.string(),
});

export type People = z.infer<typeof PeopleSchema>;

export const peopleCollection = createCollection(
	supabaseCollectionOptions({
		tableName: "people",
		schema: PeopleSchema,
		keys: ["id"],
		supabase,
		queryClient,
	}),
);

const CleaningScheduleSchema = z.object({
	id: z.string(),
	person_id: z.string(),
	date: z.string(),
	status: z.string(),
	swapped_with: z.string().nullable(),
	notes: z.string().nullable(),
	created_at: z.string(),
});

export type CleaningSchedule = z.infer<typeof CleaningScheduleSchema>;

export const cleaningScheduleCollection = createCollection(
	supabaseCollectionOptions({
		tableName: "cleaning_schedule",
		schema: CleaningScheduleSchema,
		keys: ["id"],
		supabase,
		queryClient,
	}),
);
