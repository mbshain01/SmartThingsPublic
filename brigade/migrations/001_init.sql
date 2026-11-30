create table if not exists brain_entries (
  id text primary key,
  owner_sub text not null,
  title text not null,
  content text not null,
  kind text not null default 'note',
  created_at timestamptz not null default now()
);

create index if not exists brain_entries_owner_idx on brain_entries (owner_sub);

create table if not exists conversations (
  id text primary key,
  owner_sub text not null,
  helper_id text not null,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists conversations_owner_helper_idx on conversations (owner_sub, helper_id);

create table if not exists messages (
  id text primary key,
  conversation_id text not null references conversations(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_idx on messages (conversation_id, created_at);

create table if not exists automations (
  id text primary key,
  owner_sub text not null,
  helper_id text not null,
  name text not null,
  prompt text not null,
  schedule text not null default 'daily',
  enabled boolean not null default true,
  last_run_at timestamptz,
  last_result text,
  created_at timestamptz not null default now()
);

create index if not exists automations_owner_idx on automations (owner_sub);

create table if not exists app_projects (
  id text primary key,
  owner_sub text not null,
  name text not null,
  prompt text not null,
  blueprint text not null,
  created_at timestamptz not null default now()
);

create index if not exists app_projects_owner_idx on app_projects (owner_sub);
