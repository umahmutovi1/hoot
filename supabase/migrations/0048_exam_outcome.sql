-- Ispiti iza tebe (Sprint 20, PRD "Dopune, 2. nov 2026: novi korisnik i ispiti iza tebe").
-- Additive only: the released app keeps working (new columns are nullable).

-- "Kako je prošla?": the answer without points. passed = "Položila" (also sets `passed`),
-- failed = "Nisam" (activates the next attempt without a result); null = no answer yet.
alter table public.assessments
  add column outcome text check (outcome is null or outcome in ('passed', 'failed')),
  -- "Još ne znam": the card comes back on this local day.
  add column outcome_snoozed_until date,
  -- Contingent exams ("samo ako zatreba"): null = by the rule, true = chosen ("Popravni ili
  -- integralni?" or by hand), false = declined (not in the plan while the chosen one stands).
  add column activated boolean;

-- Exams already marked as passed answer the card.
update public.assessments set outcome = 'passed' where passed and outcome is null;
