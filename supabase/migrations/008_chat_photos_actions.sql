-- Per-user message hiding ("Delete for me") for chat
create table if not exists public.message_deletions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
create index if not exists message_deletions_user_idx on public.message_deletions (user_id);

alter table public.message_deletions enable row level security;

drop policy if exists "message_deletions_read_self" on public.message_deletions;
create policy "message_deletions_read_self" on public.message_deletions
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "message_deletions_insert_self" on public.message_deletions;
create policy "message_deletions_insert_self" on public.message_deletions
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.messages m
      where m.id = message_id
        and public.is_conversation_member(m.conversation_id, auth.uid())
    )
  );
