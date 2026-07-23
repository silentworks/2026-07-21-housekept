CREATE TABLE public.cleaning_schedule (id uuid DEFAULT gen_random_uuid() NOT NULL, person_id uuid NOT NULL, date date NOT NULL, status text DEFAULT 'scheduled'::text NOT NULL, swapped_with uuid, notes text, created_at timestamp with time zone DEFAULT now() NOT NULL);

ALTER TABLE public.cleaning_schedule ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cleaning_schedule ADD CONSTRAINT cleaning_schedule_date_key UNIQUE (date);

ALTER TABLE public.cleaning_schedule ADD CONSTRAINT cleaning_schedule_pkey PRIMARY KEY (id);

ALTER TABLE public.cleaning_schedule ADD CONSTRAINT cleaning_schedule_status_check CHECK (status = ANY (ARRAY['scheduled'::text, 'completed'::text, 'missed'::text, 'swapped'::text]));

CREATE POLICY "Authenticated write access" ON public.cleaning_schedule TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public read access" ON public.cleaning_schedule FOR SELECT USING (true);

CREATE TABLE public.people (id uuid DEFAULT gen_random_uuid() NOT NULL, name text NOT NULL, rotation_order integer NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL);

ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.people ADD CONSTRAINT people_pkey PRIMARY KEY (id);

ALTER TABLE public.cleaning_schedule ADD CONSTRAINT cleaning_schedule_person_id_fkey FOREIGN KEY (person_id) REFERENCES people(id) ON DELETE CASCADE;

ALTER TABLE public.cleaning_schedule ADD CONSTRAINT cleaning_schedule_swapped_with_fkey FOREIGN KEY (swapped_with) REFERENCES people(id) ON DELETE SET NULL;

CREATE POLICY "Authenticated write access" ON public.people TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public read access" ON public.people FOR SELECT USING (true);
