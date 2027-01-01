-- Privacy-aware read receipts and circle announcements
alter table public.conversation_members add column if not exists receipt_at timestamptz not null default now();
alter table public.conversations add column if not exists announcement text not null default '';

create or replace function public.set_group_announcement(p_conv uuid, p_text text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_group_admin(p_conv) then raise exception 'Only group admins can update the announcement'; end if;
  update public.conversations set announcement = left(coalesce(p_text, ''), 300) where id = p_conv;
end $$;
revoke all on function public.set_group_announcement(uuid, text) from public, anon;
grant execute on function public.set_group_announcement(uuid, text) to authenticated;

create or replace function public.get_or_create_direct(p_other uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_conv uuid; v_allow boolean;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if p_other = auth.uid() then raise exception 'You cannot start a chat with yourself'; end if;
  if not exists (select 1 from public.profiles where id = p_other) then raise exception 'User not found'; end if;
  if public.is_blocked_between(auth.uid(), p_other) then raise exception 'This person is unavailable'; end if;
  select c.id into v_conv
  from public.conversations c
  join public.conversation_members m1 on m1.conversation_id = c.id and m1.user_id = auth.uid()
  join public.conversation_members m2 on m2.conversation_id = c.id and m2.user_id = p_other
  where c.kind = 'direct'
    and (select count(*) from public.conversation_members x where x.conversation_id = c.id) = 2
  limit 1;
  if v_conv is not null then return v_conv; end if;
  if not public.are_friends(auth.uid(), p_other) then
    select coalesce((select allow_message_requests from public.user_settings where user_id = p_other), true) into v_allow;
    if not v_allow then raise exception 'This person only accepts messages from friends'; end if;
  end if;
  insert into public.conversations (kind, created_by) values ('direct', auth.uid()) returning id into v_conv;
  insert into public.conversation_members (conversation_id, user_id, role) values (v_conv, auth.uid(), 'member'), (v_conv, p_other, 'member');
  return v_conv;
end $$;
revoke all on function public.get_or_create_direct(uuid) from public, anon;
grant execute on function public.get_or_create_direct(uuid) to authenticated;
