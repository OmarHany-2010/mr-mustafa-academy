-- PostgreSQL starter schema for Mr Mustafa Academy.
-- Apply through a managed PostgreSQL/Supabase project after configuring credentials.
create extension if not exists pgcrypto;

create table if not exists exam_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table if not exists subjects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references exam_categories(id) on delete cascade,
  name text not null,
  slug text not null,
  unique(category_id, slug)
);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id) on delete cascade,
  topic text,
  difficulty text check (difficulty in ('easy','medium','hard')),
  prompt jsonb not null,
  choices jsonb not null default '[]'::jsonb,
  correct_answer jsonb,
  explanation text,
  source_name text,
  source_url text,
  reuse_permission text,
  created_at timestamptz not null default now()
);
create index if not exists questions_subject_topic_idx on questions(subject_id, topic);
create index if not exists questions_difficulty_idx on questions(difficulty);

create table if not exists vocabulary (
  id uuid primary key default gen_random_uuid(),
  word text not null unique,
  part_of_speech text,
  definition text,
  example_sentence text,
  synonyms text[] not null default '{}',
  difficulty text,
  ipa_us text,
  ipa_uk text,
  audio_us_url text,
  audio_uk_url text,
  practice_item jsonb
);
create index if not exists vocabulary_word_search_idx on vocabulary using gin (to_tsvector('english', word || ' ' || coalesce(definition,'')));

create table if not exists profiles (
  id uuid primary key,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  selected_answer jsonb,
  is_correct boolean,
  elapsed_seconds integer,
  attempted_at timestamptz not null default now()
);
create index if not exists attempts_user_date_idx on question_attempts(user_id, attempted_at desc);

create table if not exists saved_questions (
  user_id uuid not null references profiles(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key(user_id, question_id)
);
create table if not exists vocabulary_progress (
  user_id uuid not null references profiles(id) on delete cascade,
  vocabulary_id uuid not null references vocabulary(id) on delete cascade,
  status text not null default 'new' check (status in ('new','learning','mastered')),
  updated_at timestamptz not null default now(),
  primary key(user_id, vocabulary_id)
);
