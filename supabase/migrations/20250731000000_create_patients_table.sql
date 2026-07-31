-- Create patients table
-- Mirrors types/patient.ts and lib/validations/patientSchema.ts
--
-- Design notes:
-- - Rows start as partial "drafts" (status = 'active') while the patient
--   is still filling out the form, then become "submitted" once complete.
--   Because of this, only the columns that must ALWAYS have a value are
--   NOT NULL (id, session_id, status, last_updated). Core patient fields
--   are nullable at the column level, and a CHECK constraint enforces
--   that they must all be present once status = 'submitted'.

create type patient_gender as enum ('male', 'female', 'other');
create type patient_status as enum ('active', 'idle', 'submitted');

create table if not exists patients (
  id uuid primary key default gen_random_uuid(),

  -- Identifies a single patient's form session so drafts can be
  -- upserted (insert-or-update) as the patient progresses through the form.
  session_id text not null unique default gen_random_uuid()::text,

  first_name text,
  middle_name text,
  last_name text,

  date_of_birth date,
  gender patient_gender,

  phone text,
  email text,
  address text,

  preferred_language text,
  nationality text,

  emergency_contact_name text,
  emergency_contact_relationship text,

  religion text,

  status patient_status not null default 'active',
  last_updated timestamptz not null default now(),

  constraint patients_submitted_requires_core_fields
    check (
      status != 'submitted'
      or (
        first_name is not null and
        last_name is not null and
        date_of_birth is not null and
        gender is not null and
        phone is not null and
        email is not null and
        address is not null
      )
    )
);

-- Keep last_updated in sync automatically on every row update
create or replace function set_patients_last_updated()
returns trigger as $$
begin
  new.last_updated = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_patients_last_updated
before update on patients
for each row
execute function set_patients_last_updated();

-- Enable Row Level Security
alter table patients enable row level security;

-- Patients (anon) can submit their own intake form / save drafts
create policy "Anyone can insert a patient record"
on patients
for insert
to anon
with check (true);

-- Staff dashboard needs to read records live via Realtime.
-- NOTE: this project currently has no auth layer, so this policy
-- allows anon read access. Before going to production, add
-- Supabase Auth for staff and scope this policy to `authenticated`
-- users with a staff role instead of `anon`.
create policy "Anyone can read patient records"
on patients
for select
to anon
using (true);

-- Staff updates patient status (e.g. active -> submitted -> idle),
-- and patients upsert their own draft as they fill out the form.
-- Same caveat as above: scope this to an authenticated staff role
-- once auth is added.
create policy "Anyone can update patient records"
on patients
for update
to anon
using (true)
with check (true);

-- RLS policies only control row-level access; the roles also need
-- baseline table-level grants or every query fails with
-- "permission denied for table patients" before RLS is even checked.
grant usage on schema public to anon, authenticated;
grant select, insert, update on patients to anon, authenticated;

-- Enable Realtime on this table so useRealtimePatients() receives
-- INSERT/UPDATE events on the staff dashboard
alter publication supabase_realtime add table patients;