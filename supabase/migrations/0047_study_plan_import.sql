-- Uvoz gotovog plana i termina (Sprint 19, PRD "Gotov plan učenja"). Additive only: the released
-- app keeps working (new columns are nullable or have defaults).

-- One import of a ready-made plan. Its original schedule (module, budget, pace date) is kept only
-- as the yardstick for the "ispred / iza plana" card; the plan itself is always plan()'s.
create table public.plan_imports (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject_id uuid not null references public.subjects on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  origin text not null check (origin in ('document', 'table', 'ics', 'calendar')),
  -- Day 1 of the plan; pace days and weeks count from it.
  starts_on date,
  -- "1 dan" of the plan in minutes (the profile's daily maximum when the document does not say).
  day_minutes int not null check (day_minutes between 15 and 1440),
  -- [{ "label": "Modul 3", "minutes": 480, "due": "2026-11-14" }] in module order.
  pace jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.plan_imports (user_id);
create index on public.plan_imports (subject_id);

alter table public.plan_imports enable row level security;
create policy owner_all on public.plan_imports for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.plan_imports to authenticated;
create trigger set_updated_at before update on public.plan_imports
  for each row execute function public.set_updated_at();

-- A module is a source of the import: learned strictly in `import_order` (plan() rule) and aimed
-- at its soft deadline `due_on` (the plan's pace), like the lecture pace.
alter table public.sources
  add column import_id uuid references public.plan_imports on delete set null,
  add column import_order int check (import_order is null or import_order >= 0),
  add column due_on date;
create index on public.sources (import_id) where import_id is not null;

-- A task is a unit. `due_on`: the date of an unpinned slot of the user's own that named it
-- (its work goes into the pace). `est_by = 'user'`: the budget came from the plan or the user
-- and is used as written; null = an estimate (also a module budget split by task kind) that the
-- duration model may learn from the timer.
alter table public.units
  add column due_on date,
  add column est_by public.assigned_by;

-- A pinned slot is a manual block (origin = 'user') of the import; the label of the slot is the
-- key a re-import merges by. Unpinning ("skini pin") makes it an ordinary AI block.
alter table public.plan_blocks
  add column import_id uuid references public.plan_imports on delete set null,
  add column import_label text check (import_label is null or char_length(import_label) <= 200);
create index on public.plan_blocks (import_id) where import_id is not null;

-- Events of the user's own study time in a connected calendar: not busy time but slots offered
-- for "Tvoji termini" (docs/CALENDAR-SYNC.md "Klasifikacija").
alter table public.external_events drop constraint external_events_kind_check;
alter table public.external_events
  add constraint external_events_kind_check
  check (kind in ('busy', 'lecture', 'exam', 'deadline', 'free', 'study'));
