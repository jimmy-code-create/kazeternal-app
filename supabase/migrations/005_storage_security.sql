-- Storage policies for media bucket
create policy "media_public_read" on storage.objects for select using (bucket_id = 'media');
create policy "media_insert_own_folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media_update_own_folder" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media_delete_own_folder" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Tighten execution rights on SECURITY DEFINER functions
revoke all on function public.is_conversation_member(uuid, uuid) from public, anon;
revoke all on function public.is_blocked_between(uuid, uuid) from public, anon;
revoke all on function public.are_friends(uuid, uuid) from public, anon;
revoke all on function public.can_see_presence(uuid) from public, anon;
revoke all on function public.can_send_message(uuid) from public, anon;
revoke all on function public.get_or_create_direct(uuid) from public, anon;
revoke all on function public.create_group(text, text, uuid[], text) from public, anon;
revoke all on function public.is_group_admin(uuid) from public, anon;
revoke all on function public.add_group_members(uuid, uuid[]) from public, anon;
revoke all on function public.update_group(uuid, text, text, text) from public, anon;
revoke all on function public.set_member_role(uuid, uuid, text) from public, anon;
revoke all on function public.remove_group_member(uuid, uuid) from public, anon;
revoke all on function public.leave_group(uuid) from public, anon;
revoke all on function public.create_group_invite(uuid) from public, anon;
revoke all on function public.join_group_by_code(text) from public, anon;
revoke all on function public.create_poll(uuid, text, text[]) from public, anon;
revoke all on function public.vote_poll(uuid, uuid) from public, anon;
revoke all on function public.update_my_profile(text, text, text, text, text) from public, anon;
revoke all on function public.heartbeat_presence(boolean) from public, anon;
revoke all on function public.mark_notifications_read() from public, anon;
revoke all on function public.is_game_player(uuid, uuid) from public, anon;
revoke all on function public.create_game_room(text, integer) from public, anon;
revoke all on function public.join_game_room(text) from public, anon;
revoke all on function public.set_game_ready(uuid, boolean) from public, anon;
revoke all on function public.leave_game_room(uuid) from public, anon;
revoke all on function public.start_game_room(uuid) from public, anon;
revoke all on function public.rematch_game_room(uuid) from public, anon;
revoke all on function public.game_action(uuid, jsonb) from public, anon;
