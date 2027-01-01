-- Kazeternal first-run onboarding: anniversary date on profiles
alter table public.profiles add column if not exists anniversary_date date;

create or replace function public.complete_onboarding(
  p_display_name text,
  p_avatar_url text default null,
  p_anniversary_date date default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_name text := trim(coalesce(p_display_name, ''));
  v_avatar text := nullif(trim(coalesce(p_avatar_url, '')), '');
  v_profile public.profiles;
begin
  if char_length(v_name) not between 1 and 40 then
    raise exception 'Display name must be 1-40 characters';
  end if;
  if p_anniversary_date is null then
    raise exception 'Anniversary date is required';
  end if;
  if p_anniversary_date > current_date + 1 then
    raise exception 'Anniversary date cannot be in the future';
  end if;
  update public.profiles
  set display_name = v_name,
      avatar_url = coalesce(v_avatar, avatar_url),
      anniversary_date = p_anniversary_date
  where id = auth.uid()
  returning * into v_profile;
  if v_profile.id is null then
    raise exception 'Profile not found';
  end if;
  return to_jsonb(v_profile);
end $$;

revoke all on function public.complete_onboarding(text, text, date) from public, anon;
grant execute on function public.complete_onboarding(text, text, date) to authenticated;
