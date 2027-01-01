-- Kazeternal helpers, triggers, RPCs, RLS, realtime

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.is_conversation_member(p_conv uuid, p_user uuid default auth.uid())
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = p_conv and user_id = p_user
  );
$$;
grant execute on function public.is_conversation_member(uuid, uuid) to authenticated;

create or replace function public.is_blocked_between(p_a uuid, p_b uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = p_a and blocked_id = p_b)
       or (blocker_id = p_b and blocked_id = p_a)
  );
$$;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

create or replace function public.are_friends(p_a uuid, p_b uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.friendships
    where (user_id = least(p_a, p_b) and friend_id = greatest(p_a, p_b))
  );
$$;
grant execute on function public.are_friends(uuid, uuid) to authenticated;

create or replace function public.username_available(p_username text)
returns boolean language sql security definer stable set search_path = public as $$
  select p_username ~ '^[a-z0-9_]{3,20}$'
    and not exists (select 1 from public.profiles where username = lower(p_username));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

create or replace function public.can_see_presence(p_target uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.user_settings s
    where s.user_id = p_target
      and (
        s.online_visibility = 'everyone'
        or (s.online_visibility = 'friends' and public.are_friends(auth.uid(), p_target))
      )
  );
$$;
grant execute on function public.can_see_presence(uuid) to authenticated;

-- New auth user -> profile, settings, presence
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_base text;
  v_username text;
  v_display text;
  v_lang text;
begin
  v_base := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', ''), '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(v_base) < 3 then
    v_base := 'wind_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  v_base := left(v_base, 18);
  v_username := v_base;
  while exists (select 1 from public.profiles where username = v_username) loop
    v_username := left(v_base, 13) || '_' || substr(md5(random()::text || new.id::text), 1, 4);
  end loop;
  v_display := left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(coalesce(new.email, 'friend'), '@', 1)), 40);
  v_lang := coalesce(nullif(new.raw_user_meta_data->>'language', ''), 'zh-CN');
  if char_length(trim(v_display)) < 1 then v_display := 'Friend'; end if;
  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, left(trim(v_display), 40));
  insert into public.user_settings (user_id, language) values (new.id, v_lang);
  insert into public.user_presence (user_id, is_online, last_seen_at) values (new.id, false, now());
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set updated_at = now() where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists on_message_touch_conversation on public.messages;
create trigger on_message_touch_conversation
after insert on public.messages for each row execute function public.touch_conversation();

-- Allow a user to send a message in a conversation they belong to, unless blocked
create or replace function public.can_send_message(p_conv uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select public.is_conversation_member(p_conv, auth.uid())
    and not exists (
      select 1 from public.blocks b
      join public.conversation_members cm on cm.user_id in (b.blocker_id, b.blocked_id)
      where cm.conversation_id = p_conv
        and (b.blocker_id = auth.uid() or b.blocked_id = auth.uid())
        and cm.user_id <> auth.uid()
        and (select kind from public.conversations where id = p_conv) = 'direct'
    );
$$;
grant execute on function public.can_send_message(uuid) to authenticated;

-- Friend request side effects
create or replace function public.handle_friend_request()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.status = 'pending' then
    insert into public.notifications (user_id, kind, title, body, data)
    values (new.receiver_id, 'friend_request', 'New friend request', '', jsonb_build_object('request_id', new.id, 'user_id', new.sender_id));
  elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status = 'accepted' then
    insert into public.friendships (user_id, friend_id)
    values (least(new.sender_id, new.receiver_id), greatest(new.sender_id, new.receiver_id))
    on conflict do nothing;
    insert into public.notifications (user_id, kind, title, body, data)
    values (new.sender_id, 'friend_accepted', 'Friend request accepted', '', jsonb_build_object('user_id', new.receiver_id));
  end if;
  return new;
end $$;
drop trigger if exists on_friend_request_change on public.friend_requests;
create trigger on_friend_request_change
after insert or update on public.friend_requests for each row execute function public.handle_friend_request();

-- Block side effects
create or replace function public.handle_block()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.friendships
  where (user_id = least(new.blocker_id, new.blocked_id) and friend_id = greatest(new.blocker_id, new.blocked_id));
  delete from public.friend_requests
  where status = 'pending'
    and ((sender_id = new.blocker_id and receiver_id = new.blocked_id)
      or (sender_id = new.blocked_id and receiver_id = new.blocker_id));
  return new;
end $$;
drop trigger if exists on_block_added on public.blocks;
create trigger on_block_added
after insert on public.blocks for each row execute function public.handle_block();

-- Message notifications
create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  m record;
  v_title text;
begin
  if new.kind = 'system' then return new; end if;
  select display_name into v_title from public.profiles where id = new.sender_id;
  for m in
    select * from public.conversation_members
    where conversation_id = new.conversation_id and user_id <> new.sender_id and muted = false
  loop
    insert into public.notifications (user_id, kind, title, body, data)
    values (
      m.user_id, 'message', coalesce(v_title, 'New message'),
      case when new.kind = 'text' then left(new.body, 120) else new.kind end,
      jsonb_build_object('conversation_id', new.conversation_id, 'message_id', new.id)
    );
  end loop;
  return new;
end $$;
drop trigger if exists on_message_notify on public.messages;
create trigger on_message_notify
after insert on public.messages for each row execute function public.notify_new_message();

-- Direct conversation
create or replace function public.get_or_create_direct(p_other uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_conv uuid;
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
  insert into public.conversations (kind, created_by) values ('direct', auth.uid()) returning id into v_conv;
  insert into public.conversation_members (conversation_id, user_id, role) values (v_conv, auth.uid(), 'member'), (v_conv, p_other, 'member');
  return v_conv;
end $$;
grant execute on function public.get_or_create_direct(uuid) to authenticated;

-- Group creation
create or replace function public.create_group(p_title text, p_description text default '', p_member_ids uuid[] default '{}', p_avatar_url text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_conv uuid; v_uid uuid; v_id uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if char_length(trim(coalesce(p_title, ''))) not between 1 and 60 then raise exception 'Group name must be 1 to 60 characters'; end if;
  insert into public.conversations (kind, title, description, avatar_url, created_by)
  values ('group', trim(p_title), left(coalesce(p_description, ''), 200), p_avatar_url, v_uid)
  returning id into v_conv;
  insert into public.conversation_members (conversation_id, user_id, role) values (v_conv, v_uid, 'owner');
  foreach v_id in array coalesce(p_member_ids, '{}'::uuid[]) loop
    if v_id <> v_uid and public.are_friends(v_uid, v_id) and not public.is_blocked_between(v_uid, v_id) then
      insert into public.conversation_members (conversation_id, user_id) values (v_conv, v_id) on conflict do nothing;
    end if;
  end loop;
  return v_conv;
end $$;
grant execute on function public.create_group(text, text, uuid[], text) to authenticated;

create or replace function public.is_group_admin(p_conv uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.conversation_members cm
    join public.conversations c on c.id = cm.conversation_id
    where cm.conversation_id = p_conv and cm.user_id = auth.uid() and c.kind = 'group' and cm.role in ('owner','admin')
  );
$$;
grant execute on function public.is_group_admin(uuid) to authenticated;

create or replace function public.add_group_members(p_conv uuid, p_user_ids uuid[])
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_title text;
begin
  if not public.is_group_admin(p_conv) then raise exception 'Only group admins can add members'; end if;
  select title into v_title from public.conversations where id = p_conv;
  foreach v_id in array coalesce(p_user_ids, '{}'::uuid[]) loop
    if v_id <> auth.uid() and public.are_friends(auth.uid(), v_id) and not public.is_blocked_between(auth.uid(), v_id)
       and not exists (select 1 from public.conversation_members where conversation_id = p_conv and user_id = v_id) then
      insert into public.conversation_members (conversation_id, user_id) values (p_conv, v_id);
      insert into public.notifications (user_id, kind, title, body, data)
      values (v_id, 'group_added', 'Added to a circle', coalesce(v_title, ''), jsonb_build_object('conversation_id', p_conv));
    end if;
  end loop;
end $$;
grant execute on function public.add_group_members(uuid, uuid[]) to authenticated;

create or replace function public.update_group(p_conv uuid, p_title text, p_description text default null, p_avatar_url text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_group_admin(p_conv) then raise exception 'Only group admins can edit this circle'; end if;
  if char_length(trim(coalesce(p_title, ''))) not between 1 and 60 then raise exception 'Group name must be 1 to 60 characters'; end if;
  update public.conversations
  set title = trim(p_title),
      description = coalesce(left(p_description, 200), description),
      avatar_url = coalesce(p_avatar_url, avatar_url)
  where id = p_conv;
end $$;
grant execute on function public.update_group(uuid, text, text, text) to authenticated;

create or replace function public.set_member_role(p_conv uuid, p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_role not in ('admin','member') then raise exception 'Invalid role'; end if;
  if not exists (select 1 from public.conversation_members where conversation_id = p_conv and user_id = auth.uid() and role = 'owner') then
    raise exception 'Only the owner can change roles';
  end if;
  update public.conversation_members set role = p_role where conversation_id = p_conv and user_id = p_user and role <> 'owner';
end $$;
grant execute on function public.set_member_role(uuid, uuid, text) to authenticated;

create or replace function public.remove_group_member(p_conv uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_group_admin(p_conv) then raise exception 'Only group admins can remove members'; end if;
  if exists (select 1 from public.conversation_members where conversation_id = p_conv and user_id = p_user and role = 'owner') then
    raise exception 'The owner cannot be removed';
  end if;
  delete from public.conversation_members where conversation_id = p_conv and user_id = p_user;
end $$;
grant execute on function public.remove_group_member(uuid, uuid) to authenticated;

create or replace function public.leave_group(p_conv uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_role text; v_next uuid; v_count int;
begin
  select role into v_role from public.conversation_members where conversation_id = p_conv and user_id = auth.uid();
  if v_role is null then return; end if;
  delete from public.conversation_members where conversation_id = p_conv and user_id = auth.uid();
  select count(*) into v_count from public.conversation_members where conversation_id = p_conv;
  if v_count = 0 then
    delete from public.conversations where id = p_conv;
  elsif v_role = 'owner' then
    select user_id into v_next from public.conversation_members where conversation_id = p_conv order by (role = 'admin') desc, joined_at limit 1;
    update public.conversation_members set role = 'owner' where conversation_id = p_conv and user_id = v_next;
  end if;
end $$;
grant execute on function public.leave_group(uuid) to authenticated;

-- Group invites
create table if not exists public.group_invites (
  code text primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now()
);

create or replace function public.create_group_invite(p_conv uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not public.is_group_admin(p_conv) then raise exception 'Only group admins can create invite codes'; end if;
  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.group_invites where code = v_code);
  end loop;
  insert into public.group_invites (code, conversation_id, created_by) values (v_code, p_conv, auth.uid());
  return v_code;
end $$;
grant execute on function public.create_group_invite(uuid) to authenticated;

create or replace function public.join_group_by_code(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_inv record; v_title text;
begin
  select * into v_inv from public.group_invites where code = upper(trim(p_code)) and expires_at > now();
  if v_inv is null then raise exception 'Invite code is invalid or expired'; end if;
  insert into public.conversation_members (conversation_id, user_id) values (v_inv.conversation_id, auth.uid()) on conflict do nothing;
  select title into v_title from public.conversations where id = v_inv.conversation_id;
  insert into public.notifications (user_id, kind, title, body, data)
  values (v_inv.created_by, 'group_joined', 'Someone joined your circle', coalesce(v_title, ''), jsonb_build_object('conversation_id', v_inv.conversation_id, 'user_id', auth.uid()));
  return v_inv.conversation_id;
end $$;
grant execute on function public.join_group_by_code(text) to authenticated;

-- Polls
create or replace function public.create_poll(p_conv uuid, p_question text, p_options text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare v_poll uuid; v_msg uuid; v_opt text; v_pos int := 0; v_count int;
begin
  if not public.is_conversation_member(p_conv) then raise exception 'Not a member of this conversation'; end if;
  if (select kind from public.conversations where id = p_conv) <> 'group' then raise exception 'Polls are for circles'; end if;
  if char_length(trim(coalesce(p_question, ''))) not between 1 and 200 then raise exception 'Question is required'; end if;
  select count(*) into v_count from unnest(p_options) x where char_length(trim(x)) > 0;
  if v_count < 2 or v_count > 6 then raise exception 'Add 2 to 6 options'; end if;
  insert into public.messages (conversation_id, sender_id, kind, body) values (p_conv, auth.uid(), 'poll', trim(p_question)) returning id into v_msg;
  insert into public.polls (conversation_id, message_id, question, created_by) values (p_conv, v_msg, trim(p_question), auth.uid()) returning id into v_poll;
  foreach v_opt in array p_options loop
    if char_length(trim(v_opt)) > 0 then
      insert into public.poll_options (poll_id, label, position) values (v_poll, trim(v_opt), v_pos);
      v_pos := v_pos + 1;
    end if;
  end loop;
  return v_poll;
end $$;
grant execute on function public.create_poll(uuid, text, text[]) to authenticated;

create or replace function public.vote_poll(p_poll uuid, p_option uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_conv uuid;
begin
  select conversation_id into v_conv from public.polls where id = p_poll;
  if v_conv is null or not public.is_conversation_member(v_conv) then raise exception 'Poll not found'; end if;
  if not exists (select 1 from public.poll_options where id = p_option and poll_id = p_poll) then raise exception 'Option not found'; end if;
  insert into public.poll_votes (poll_id, option_id, user_id) values (p_poll, p_option, auth.uid())
  on conflict (poll_id, user_id) do update set option_id = excluded.option_id, created_at = now();
end $$;
grant execute on function public.vote_poll(uuid, uuid) to authenticated;

-- Profile update helper (guarantee lowercase username)
create or replace function public.update_my_profile(p_username text, p_display_name text, p_bio text, p_status_text text, p_avatar_url text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_username text := lower(trim(coalesce(p_username, '')));
begin
  if v_username !~ '^[a-z0-9_]{3,20}$' then raise exception 'Username must be 3-20 lowercase letters, numbers, or underscores'; end if;
  if exists (select 1 from public.profiles where username = v_username and id <> auth.uid()) then raise exception 'That username is already taken'; end if;
  if char_length(trim(coalesce(p_display_name, ''))) not between 1 and 40 then raise exception 'Display name is required'; end if;
  update public.profiles
  set username = v_username,
      display_name = trim(p_display_name),
      bio = left(coalesce(p_bio, ''), 160),
      status_text = left(coalesce(p_status_text, ''), 60),
      avatar_url = coalesce(p_avatar_url, avatar_url)
  where id = auth.uid();
end $$;
grant execute on function public.update_my_profile(text, text, text, text, text) to authenticated;

-- Presence helpers
create or replace function public.heartbeat_presence(p_online boolean default true)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_presence (user_id, is_online, last_seen_at)
  values (auth.uid(), p_online, now())
  on conflict (user_id) do update set is_online = excluded.is_online, last_seen_at = now();
end $$;
grant execute on function public.heartbeat_presence(boolean) to authenticated;

create or replace function public.mark_notifications_read()
returns void language sql security definer set search_path = public as $$
  update public.notifications set read_at = now() where user_id = auth.uid() and read_at is null;
$$;
grant execute on function public.mark_notifications_read() to authenticated;

-- updated_at triggers
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists settings_updated_at on public.user_settings;
create trigger settings_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
