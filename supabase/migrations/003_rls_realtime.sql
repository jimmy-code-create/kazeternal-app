-- Row Level Security for Kazeternal

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_reactions enable row level security;
alter table public.conversation_pins enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.user_presence enable row level security;
alter table public.group_invites enable row level security;

-- profiles
create policy "profiles_read_authenticated" on public.profiles for select to authenticated using (true);
create policy "profiles_insert_self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles_update_self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- settings
create policy "settings_read_self" on public.user_settings for select to authenticated using (user_id = auth.uid());
create policy "settings_insert_self" on public.user_settings for insert to authenticated with check (user_id = auth.uid());
create policy "settings_update_self" on public.user_settings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- friend requests
create policy "requests_read_participants" on public.friend_requests for select to authenticated
  using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "requests_insert_sender" on public.friend_requests for insert to authenticated
  with check (sender_id = auth.uid() and receiver_id <> auth.uid() and status = 'pending' and not public.is_blocked_between(sender_id, receiver_id));
create policy "requests_update_receiver" on public.friend_requests for update to authenticated
  using (receiver_id = auth.uid() and status = 'pending')
  with check (receiver_id = auth.uid() and status in ('accepted','rejected'));
create policy "requests_cancel_sender" on public.friend_requests for update to authenticated
  using (sender_id = auth.uid() and status = 'pending')
  with check (sender_id = auth.uid() and status = 'cancelled');
create policy "requests_delete_participants" on public.friend_requests for delete to authenticated
  using (sender_id = auth.uid() or receiver_id = auth.uid());

-- friendships
create policy "friendships_read_participants" on public.friendships for select to authenticated
  using (user_id = auth.uid() or friend_id = auth.uid());
create policy "friendships_delete_participants" on public.friendships for delete to authenticated
  using (user_id = auth.uid() or friend_id = auth.uid());

-- blocks
create policy "blocks_read_blocker" on public.blocks for select to authenticated using (blocker_id = auth.uid());
create policy "blocks_insert_blocker" on public.blocks for insert to authenticated with check (blocker_id = auth.uid() and blocked_id <> auth.uid());
create policy "blocks_delete_blocker" on public.blocks for delete to authenticated using (blocker_id = auth.uid());

-- conversations
create policy "conversations_read_members" on public.conversations for select to authenticated
  using (public.is_conversation_member(id, auth.uid()));
create policy "conversations_update_admin" on public.conversations for update to authenticated
  using (public.is_group_admin(id)) with check (public.is_group_admin(id));

-- conversation members
create policy "members_read_same_conversation" on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "members_update_self" on public.conversation_members for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "members_delete_self" on public.conversation_members for delete to authenticated
  using (user_id = auth.uid());

-- messages
create policy "messages_read_members" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "messages_insert_members" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.can_send_message(conversation_id));
create policy "messages_update_sender" on public.messages for update to authenticated
  using (sender_id = auth.uid()) with check (sender_id = auth.uid());
create policy "messages_delete_sender" on public.messages for delete to authenticated
  using (sender_id = auth.uid());

-- reactions
create policy "reactions_read_members" on public.message_reactions for select to authenticated
  using (exists (select 1 from public.messages m where m.id = message_id and public.is_conversation_member(m.conversation_id, auth.uid())));
create policy "reactions_insert_self" on public.message_reactions for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.messages m where m.id = message_id and public.is_conversation_member(m.conversation_id, auth.uid())));
create policy "reactions_delete_self" on public.message_reactions for delete to authenticated
  using (user_id = auth.uid());

-- pins
create policy "pins_read_members" on public.conversation_pins for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "pins_insert_members" on public.conversation_pins for insert to authenticated
  with check (pinned_by = auth.uid() and public.is_conversation_member(conversation_id, auth.uid())
    and exists (select 1 from public.messages m where m.id = message_id and m.conversation_id = conversation_pins.conversation_id));
create policy "pins_delete_members" on public.conversation_pins for delete to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));

-- polls
create policy "polls_read_members" on public.polls for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "polls_update_creator" on public.polls for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());
create policy "polls_delete_creator" on public.polls for delete to authenticated using (created_by = auth.uid());
create policy "poll_options_read_members" on public.poll_options for select to authenticated
  using (exists (select 1 from public.polls p where p.id = poll_id and public.is_conversation_member(p.conversation_id, auth.uid())));
create policy "poll_votes_read_members" on public.poll_votes for select to authenticated
  using (exists (select 1 from public.polls p where p.id = poll_id and public.is_conversation_member(p.conversation_id, auth.uid())));

-- notifications
create policy "notifications_read_self" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications_update_self" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_delete_self" on public.notifications for delete to authenticated using (user_id = auth.uid());

-- reports
create policy "reports_insert_self" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports_read_self" on public.reports for select to authenticated using (reporter_id = auth.uid());

-- presence
create policy "presence_read_visible" on public.user_presence for select to authenticated
  using (user_id = auth.uid() or public.can_see_presence(user_id));
create policy "presence_insert_self" on public.user_presence for insert to authenticated with check (user_id = auth.uid());
create policy "presence_update_self" on public.user_presence for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- group invites (admins can see codes; joining is via security definer RPC)
create policy "invites_admin_read" on public.group_invites for select to authenticated using (public.is_group_admin(conversation_id));

-- Realtime
alter table public.messages replica identity full;
alter table public.message_reactions replica identity full;
alter table public.conversation_members replica identity full;
alter table public.conversations replica identity full;
alter table public.conversation_pins replica identity full;
alter table public.polls replica identity full;
alter table public.poll_options replica identity full;
alter table public.poll_votes replica identity full;
alter table public.friend_requests replica identity full;
alter table public.friendships replica identity full;
alter table public.notifications replica identity full;
alter table public.user_presence replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.messages;
  alter publication supabase_realtime add table public.message_reactions;
  alter publication supabase_realtime add table public.conversation_members;
  alter publication supabase_realtime add table public.conversations;
  alter publication supabase_realtime add table public.conversation_pins;
  alter publication supabase_realtime add table public.polls;
  alter publication supabase_realtime add table public.poll_options;
  alter publication supabase_realtime add table public.poll_votes;
  alter publication supabase_realtime add table public.friend_requests;
  alter publication supabase_realtime add table public.friendships;
  alter publication supabase_realtime add table public.notifications;
  alter publication supabase_realtime add table public.user_presence;
exception when duplicate_object then null;
end $$;
