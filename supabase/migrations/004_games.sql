-- Kazeternal Play: server-authoritative multiplayer rooms

create table if not exists public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  game_key text not null,
  host_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  state jsonb not null default '{}'::jsonb,
  max_players integer not null default 2 check (max_players between 2 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);
create index if not exists game_rooms_code_idx on public.game_rooms (code);
create index if not exists game_rooms_status_idx on public.game_rooms (status, updated_at desc);

create table if not exists public.game_players (
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null default 0,
  ready boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.game_moves (
  id bigserial primary key,
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  action jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.game_questions (
  id text primary key,
  category text not null,
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer_index integer not null default 0,
  active boolean not null default true
);

alter table public.game_rooms enable row level security;
alter table public.game_players enable row level security;
alter table public.game_moves enable row level security;
alter table public.game_questions enable row level security;

create or replace function public.is_game_player(p_room uuid, p_user uuid default auth.uid())
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.game_players where room_id = p_room and user_id = p_user);
$$;
grant execute on function public.is_game_player(uuid, uuid) to authenticated;

create policy "game_rooms_read_players" on public.game_rooms for select to authenticated
  using (public.is_game_player(id, auth.uid()));
create policy "game_players_read_room" on public.game_players for select to authenticated
  using (public.is_game_player(room_id, auth.uid()));
create policy "game_moves_read_room" on public.game_moves for select to authenticated
  using (public.is_game_player(room_id, auth.uid()));
create policy "game_questions_read" on public.game_questions for select to authenticated using (active = true);

create or replace function public.create_game_room(p_game text, p_max integer default 2)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_room uuid; v_code text; v_max int := least(greatest(coalesce(p_max, 2), 2), 6);
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if p_game not in ('tic_tac_toe','connect_four','rock_paper_scissors','guess_number','trivia_battle','story') then
    raise exception 'Unknown multiplayer game';
  end if;
  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.game_rooms where code = v_code);
  end loop;
  insert into public.game_rooms (code, game_key, host_id, max_players)
  values (v_code, p_game, auth.uid(), v_max) returning id into v_room;
  insert into public.game_players (room_id, user_id, ready) values (v_room, auth.uid(), true);
  return v_room;
end $$;
grant execute on function public.create_game_room(text, integer) to authenticated;

create or replace function public.join_game_room(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_room public.game_rooms; v_count int;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select * into v_room from public.game_rooms where code = upper(trim(p_code)) for update;
  if v_room is null then raise exception 'Room not found'; end if;
  if v_room.status = 'finished' then raise exception 'This game has already finished'; end if;
  if exists (select 1 from public.game_players where room_id = v_room.id and user_id = auth.uid()) then return v_room.id; end if;
  if v_room.status = 'playing' then raise exception 'This game is already in progress'; end if;
  select count(*) into v_count from public.game_players where room_id = v_room.id;
  if v_count >= v_room.max_players then raise exception 'This room is full'; end if;
  insert into public.game_players (room_id, user_id) values (v_room.id, auth.uid());
  return v_room.id;
end $$;
grant execute on function public.join_game_room(text) to authenticated;

create or replace function public.set_game_ready(p_room uuid, p_ready boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.game_players set ready = p_ready where room_id = p_room and user_id = auth.uid();
  if not found then raise exception 'You are not in this room'; end if;
end $$;
grant execute on function public.set_game_ready(uuid, boolean) to authenticated;

create or replace function public.leave_game_room(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_room public.game_rooms; v_is_host boolean; v_next uuid; v_remaining int;
begin
  select * into v_room from public.game_rooms where id = p_room for update;
  if v_room is null then return; end if;
  v_is_host := v_room.host_id = auth.uid();
  if v_room.status = 'playing' then
    if v_is_host then raise exception 'The host cannot leave a game in progress'; end if;
    update public.game_rooms set status = 'finished', finished_at = now(),
      state = state || jsonb_build_object('winner', host_id::text, 'ended_reason', 'forfeit')
    where id = p_room;
  end if;
  delete from public.game_players where room_id = p_room and user_id = auth.uid();
  select count(*) into v_remaining from public.game_players where room_id = p_room;
  if v_remaining = 0 then
    delete from public.game_rooms where id = p_room;
  elsif v_is_host then
    select user_id into v_next from public.game_players where room_id = p_room order by joined_at limit 1;
    update public.game_rooms set host_id = v_next where id = p_room;
  end if;
end $$;
grant execute on function public.leave_game_room(uuid) to authenticated;

create or replace function public.start_game_room(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_room public.game_rooms;
  v_players jsonb;
  v_count int;
  v_not_ready int;
  v_state jsonb;
  v_questions jsonb;
  v_scores jsonb;
begin
  select * into v_room from public.game_rooms where id = p_room for update;
  if v_room is null then raise exception 'Room not found'; end if;
  if v_room.host_id <> auth.uid() then raise exception 'Only the host can start the game'; end if;
  if v_room.status <> 'waiting' then raise exception 'This game has already started'; end if;
  select count(*), count(*) filter (where not ready) into v_count, v_not_ready from public.game_players where room_id = p_room;
  if v_count < 2 then raise exception 'At least two players are needed'; end if;
  if v_not_ready > 0 then raise exception 'All players must be ready'; end if;
  select jsonb_agg(user_id::text order by joined_at) into v_players from public.game_players where room_id = p_room;
  if v_room.game_key = 'tic_tac_toe' then
    v_state := jsonb_build_object('game', 'tic_tac_toe', 'players', v_players, 'turn', 0,
      'board', jsonb_build_array('','','','','','','','',''), 'winner', null, 'winning_line', null);
  elsif v_room.game_key = 'connect_four' then
    select jsonb_agg(0) into v_state from generate_series(1, 42);
    v_state := jsonb_build_object('game', 'connect_four', 'players', v_players, 'turn', 0, 'board', v_state, 'winner', null, 'winning_cells', null);
  elsif v_room.game_key = 'rock_paper_scissors' then
    select jsonb_object_agg(p, 0) into v_scores from jsonb_array_elements_text(v_players) p;
    v_state := jsonb_build_object('game', 'rock_paper_scissors', 'players', v_players, 'round', 1,
      'picks', '{}'::jsonb, 'scores', v_scores, 'round_winner', null, 'winner', null, 'round_result', null);
  elsif v_room.game_key = 'guess_number' then
    v_state := jsonb_build_object('game', 'guess_number', 'players', v_players, 'turn', 0, 'secret', 1 + floor(random() * 100)::int,
      'low', 1, 'high', 100, 'last_guess', null, 'last_result', null, 'last_player', null, 'winner', null);
  elsif v_room.game_key = 'trivia_battle' then
    select jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'options', q.options, 'answer', q.answer_index))
      into v_questions
      from (select * from public.game_questions where category = 'trivia' and active = true order by random() limit 5) q;
    if v_questions is null or jsonb_array_length(v_questions) < 5 then raise exception 'Trivia questions are not ready yet'; end if;
    select jsonb_object_agg(p, 0) into v_scores from jsonb_array_elements_text(v_players) p;
    v_state := jsonb_build_object('game', 'trivia_battle', 'players', v_players, 'turn', 0, 'question_index', 0,
      'questions', v_questions, 'answers', '{}'::jsonb, 'scores', v_scores, 'winner', null, 'reveal', null);
  elsif v_room.game_key = 'story' then
    v_state := jsonb_build_object('game', 'story', 'players', v_players, 'turn', 0, 'lines', '[]'::jsonb, 'max_lines', 10, 'winner', null);
  end if;
  update public.game_rooms set status = 'playing', state = v_state, started_at = now() where id = p_room;
end $$;
grant execute on function public.start_game_room(uuid) to authenticated;

create or replace function public.rematch_game_room(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.game_rooms where id = p_room and host_id = auth.uid() and status = 'finished') then
    raise exception 'Only the host can restart a finished game';
  end if;
  update public.game_rooms set status = 'waiting', state = '{}'::jsonb, started_at = null, finished_at = null where id = p_room;
  update public.game_players set score = 0, ready = (user_id = auth.uid()) where room_id = p_room;
end $$;
grant execute on function public.rematch_game_room(uuid) to authenticated;

-- Single server-authoritative action endpoint
create or replace function public.game_action(p_room uuid, p_action jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_room public.game_rooms;
  v_state jsonb;
  v_players jsonb;
  v_uid text := auth.uid()::text;
  v_turn int;
  v_idx int;
  v_count int := 0;
  v_board jsonb;
  v_cell int;
  v_row int;
  v_col int;
  v_mark text;
  v_lines int[][] := array[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  v_line int[];
  v_win boolean;
  v_winning jsonb := '[]'::jsonb;
  v_dirs int[][] := array[[1,0],[0,1],[1,1],[1,-1]];
  v_dir int[];
  v_r int;
  v_c int;
  v_k int;
  v_pick text;
  v_picks jsonb;
  v_p1 text;
  v_p2 text;
  v_round_winner text;
  v_guess int;
  v_secret int;
  v_result text;
  v_question jsonb;
  v_answers jsonb;
  v_answer_obj jsonb;
  v_option int;
  v_qa int;
  v_scores jsonb;
  v_best int;
  v_best_uid text;
  v_tie boolean;
  v_line_text text;
  v_actor_name text;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select * into v_room from public.game_rooms where id = p_room for update;
  if v_room is null then raise exception 'Room not found'; end if;
  if v_room.status <> 'playing' then raise exception 'This game is not in progress'; end if;
  select jsonb_agg(user_id::text order by joined_at) into v_players from public.game_players where room_id = p_room;
  if not (v_players ? v_uid) then raise exception 'You are not in this room'; end if;
  v_state := v_room.state;
  v_turn := coalesce((v_state->>'turn')::int, 0);
  if v_state->>'game' <> 'rock_paper_scissors' and v_players->>v_turn <> v_uid then
    raise exception 'It is not your turn';
  end if;

  if v_state->>'game' = 'tic_tac_toe' then
    v_idx := (p_action->>'cell')::int;
    if v_idx is null or v_idx < 0 or v_idx > 8 then raise exception 'Invalid cell'; end if;
    v_board := v_state->'board';
    if coalesce(v_board->>v_idx, '') <> '' then raise exception 'That cell is taken'; end if;
    v_mark := case when v_uid = v_players->>0 then 'X' else 'O' end;
    v_board := jsonb_set(v_board, array[v_idx::text], to_jsonb(v_mark), false);
    v_win := false;
    foreach v_line slice 1 in array v_lines loop
      if v_board->>v_line[1] = v_mark and v_board->>v_line[2] = v_mark and v_board->>v_line[3] = v_mark then
        v_win := true;
        v_winning := to_jsonb(v_line);
      end if;
    end loop;
    select count(*) into v_count from jsonb_array_elements_text(v_board) x where x <> '';
    v_state := jsonb_set(v_state, '{board}', v_board, false);
    if v_win then
      v_state := jsonb_set(v_state, '{winner}', to_jsonb(v_uid), false);
      v_state := jsonb_set(v_state, '{winning_line}', v_winning, false);
      update public.game_players set score = score + 1 where room_id = p_room and user_id = auth.uid();
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    elsif v_count = 9 then
      v_state := jsonb_set(v_state, '{winner}', to_jsonb('draw'::text), false);
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    else
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    end if;

  elsif v_state->>'game' = 'connect_four' then
    v_col := (p_action->>'column')::int;
    if v_col is null or v_col < 0 or v_col > 6 then raise exception 'Invalid column'; end if;
    v_board := v_state->'board';
    v_cell := null;
    for v_row in reverse 5..0 loop
      if (v_board->>(v_row * 7 + v_col))::int = 0 then v_cell := v_row * 7 + v_col; exit; end if;
    end loop;
    if v_cell is null then raise exception 'That column is full'; end if;
    v_mark := case when v_uid = v_players->>0 then '1' else '2' end;
    v_board := jsonb_set(v_board, array[v_cell::text], to_jsonb(v_mark), false);
    v_win := false;
    v_winning := '[]'::jsonb;
    v_row := v_cell / 7; v_col := v_cell % 7;
    foreach v_dir slice 1 in array v_dirs loop
      v_winning := jsonb_build_array(v_cell);
      for v_k in 1..3 loop
        v_r := v_row + v_dir[1] * v_k; v_c := v_col + v_dir[2] * v_k;
        if v_r between 0 and 5 and v_c between 0 and 6 and v_board->>(v_r * 7 + v_c) = v_mark then
          v_winning := v_winning || to_jsonb(v_r * 7 + v_c);
        else exit; end if;
      end loop;
      for v_k in 1..3 loop
        v_r := v_row - v_dir[1] * v_k; v_c := v_col - v_dir[2] * v_k;
        if v_r between 0 and 5 and v_c between 0 and 6 and v_board->>(v_r * 7 + v_c) = v_mark then
          v_winning := jsonb_build_array(v_r * 7 + v_c) || v_winning;
        else exit; end if;
      end loop;
      if jsonb_array_length(v_winning) >= 4 then v_win := true; exit; end if;
    end loop;
    select count(*) into v_count from jsonb_array_elements_text(v_board) x where x <> '0';
    v_state := jsonb_set(v_state, '{board}', v_board, false);
    if v_win then
      v_state := jsonb_set(v_state, '{winner}', to_jsonb(v_uid), false);
      v_state := jsonb_set(v_state, '{winning_cells}', v_winning, false);
      update public.game_players set score = score + 1 where room_id = p_room and user_id = auth.uid();
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    elsif v_count = 42 then
      v_state := jsonb_set(v_state, '{winner}', to_jsonb('draw'::text), false);
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    else
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    end if;

  elsif v_state->>'game' = 'rock_paper_scissors' then
    v_pick := p_action->>'pick';
    if v_pick not in ('rock','paper','scissors') then raise exception 'Invalid pick'; end if;
    v_picks := coalesce(v_state->'picks', '{}'::jsonb);
    if v_picks ? v_uid then raise exception 'You already picked this round'; end if;
    v_picks := jsonb_set(v_picks, array[v_uid], to_jsonb(v_pick), true);
    v_room.state := jsonb_set(v_state, '{picks}', v_picks, false);
    v_state := v_room.state;
    v_p1 := v_players->>0; v_p2 := v_players->>1;
    if v_picks ? v_p1 and v_picks ? v_p2 then
      if v_picks->>v_p1 = v_picks->>v_p2 then
        v_round_winner := null;
        v_state := jsonb_set(v_state, '{round_result}', to_jsonb('tie'::text), false);
      else
        if (v_picks->>v_p1 = 'rock' and v_picks->>v_p2 = 'scissors')
          or (v_picks->>v_p1 = 'paper' and v_picks->>v_p2 = 'rock')
          or (v_picks->>v_p1 = 'scissors' and v_picks->>v_p2 = 'paper') then
          v_round_winner := v_p1;
        else
          v_round_winner := v_p2;
        end if;
        v_scores := v_state->'scores';
        v_scores := jsonb_set(v_scores, array[v_round_winner], to_jsonb((v_scores->>v_round_winner)::int + 1), false);
        v_state := jsonb_set(v_state, '{scores}', v_scores, false);
        v_state := jsonb_set(v_state, '{round_result}', to_jsonb('win'::text), false);
        if (v_scores->>v_round_winner)::int >= 2 then
          v_state := jsonb_set(v_state, '{winner}', to_jsonb(v_round_winner), false);
          update public.game_players set score = (v_scores->>user_id::text)::int where room_id = p_room;
          update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
        end if;
      end if;
      if v_room.status = 'playing' then
        v_state := jsonb_set(v_state, '{round}', to_jsonb(coalesce((v_state->>'round')::int, 1) + 1), false);
        v_state := jsonb_set(v_state, '{picks}', '{}'::jsonb, false);
        v_state := jsonb_set(v_state, '{round_winner}', to_jsonb(coalesce(v_round_winner, 'tie')), false);
      end if;
    else
      v_state := jsonb_set(v_state, '{round_result}', to_jsonb('waiting'::text), false);
    end if;

  elsif v_state->>'game' = 'guess_number' then
    v_guess := (p_action->>'guess')::int;
    if v_guess is null or v_guess < 1 or v_guess > 100 then raise exception 'Guess a number from 1 to 100'; end if;
    v_secret := (v_state->>'secret')::int;
    if v_guess = v_secret then
      v_result := 'correct';
      v_state := jsonb_set(v_state, '{winner}', to_jsonb(v_uid), false);
      v_state := jsonb_set(v_state, '{last_result}', to_jsonb(v_result), false);
      update public.game_players set score = score + 1 where room_id = p_room and user_id = auth.uid();
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    elsif v_guess < v_secret then
      v_result := 'higher';
      v_state := jsonb_set(v_state, '{low}', to_jsonb(v_guess + 1), false);
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    else
      v_result := 'lower';
      v_state := jsonb_set(v_state, '{high}', to_jsonb(v_guess - 1), false);
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    end if;
    v_state := jsonb_set(v_state, '{last_guess}', to_jsonb(v_guess), false);
    v_state := jsonb_set(v_state, '{last_result}', to_jsonb(v_result), false);
    v_state := jsonb_set(v_state, '{last_player}', to_jsonb(v_uid), false);

  elsif v_state->>'game' = 'trivia_battle' then
    v_option := (p_action->>'option')::int;
    v_question := (v_state->'questions')->((v_state->>'question_index')::int);
    if v_option is null or v_option < 0 or v_option >= jsonb_array_length(v_question->'options') then raise exception 'Invalid option'; end if;
    v_answers := coalesce(v_state->'answers', '{}'::jsonb);
    if v_answers ? v_uid then raise exception 'You already answered this question'; end if;
    v_answers := jsonb_set(v_answers, array[v_uid], to_jsonb(v_option), true);
    v_scores := v_state->'scores';
    if (select count(*) from jsonb_object_keys(v_answers)) >= jsonb_array_length(v_players) then
      for v_pick in select jsonb_object_keys(v_answers) loop
        if (v_answers->>v_pick)::int = (v_question->>'answer')::int then
          v_scores := jsonb_set(v_scores, array[v_pick], to_jsonb(coalesce((v_scores->>v_pick)::int, 0) + 1), true);
          update public.game_players set score = coalesce((v_scores->>v_pick)::int, 0) where room_id = p_room and user_id = v_pick::uuid;
        end if;
      end loop;
      v_qa := (v_state->>'question_index')::int + 1;
      if v_qa >= jsonb_array_length(v_state->'questions') then
        v_best := -1; v_best_uid := null; v_tie := false;
        for v_pick in select jsonb_object_keys(v_scores) loop
          if (v_scores->>v_pick)::int > v_best then v_best := (v_scores->>v_pick)::int; v_best_uid := v_pick; v_tie := false;
          elsif (v_scores->>v_pick)::int = v_best then v_tie := true; end if;
        end loop;
        v_state := jsonb_set(v_state, '{winner}', to_jsonb(coalesce(case when v_tie then 'draw' else v_best_uid end, 'draw')), false);
        update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
      else
        v_state := jsonb_set(v_state, '{question_index}', to_jsonb(v_qa), false);
        v_state := jsonb_set(v_state, '{answers}', '{}'::jsonb, false);
        v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
      end if;
      v_state := jsonb_set(v_state, '{reveal}', jsonb_build_object('question_index', (v_state->>'question_index')::int - case when (v_state->>'question_index')::int >= jsonb_array_length(v_state->'questions') then 0 else 1 end, 'answer', v_question->'answer', 'answers', v_answers), false);
    else
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    end if;
    v_state := jsonb_set(v_state, '{answers}', v_answers, false);
    v_state := jsonb_set(v_state, '{scores}', v_scores, false);

  elsif v_state->>'game' = 'story' then
    v_line_text := left(trim(coalesce(p_action->>'line', '')), 280);
    if char_length(v_line_text) < 1 then raise exception 'Write a sentence first'; end if;
    v_state := jsonb_set(v_state, '{lines}', (v_state->'lines') || jsonb_build_array(jsonb_build_object('author', v_uid, 'text', v_line_text)), false);
    if jsonb_array_length(v_state->'lines') >= (v_state->>'max_lines')::int then
      v_state := jsonb_set(v_state, '{winner}', to_jsonb('complete'::text), false);
      update public.game_rooms set status = 'finished', finished_at = now() where id = p_room;
    else
      v_state := jsonb_set(v_state, '{turn}', to_jsonb((v_turn + 1) % jsonb_array_length(v_players)), false);
    end if;
  else
    raise exception 'Unsupported game';
  end if;

  update public.game_rooms set state = v_state where id = p_room;
  insert into public.game_moves (room_id, user_id, action) values (p_room, auth.uid(), p_action);
  return v_state;
end $$;
grant execute on function public.game_action(uuid, jsonb) to authenticated;

alter table public.game_rooms replica identity full;
alter table public.game_players replica identity full;
alter table public.game_moves replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.game_rooms;
  alter publication supabase_realtime add table public.game_players;
  alter publication supabase_realtime add table public.game_moves;
exception when duplicate_object then null;
end $$;
