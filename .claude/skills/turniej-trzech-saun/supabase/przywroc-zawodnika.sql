-- Przywrócenie JEDNEGO usuniętego zawodnika z kopii — bez utraty ocen wystawionych po tej kopii.
-- Użyte w produkcji 2026-12-13 (finał, dzień 3): zawodnik usunięty przez pomyłkę w panelu, a po kopii sędziowie
-- ocenili już kolejny seans. Przywrócenie całej kopii w aplikacji skasowałoby te nowe oceny — ten skrypt dokłada
-- tylko zawodnika (na jego miejsce na liście i w kolejności startów), jego karty i historię.
--
-- Usunięcie zawodnika w panelu (editors.js → remote.js flushTournament) kasuje: wpis w data.contestants,
-- jego id w data.order[konkurencja], wiersze tts_entries i tts_history z jego contestant_id.
-- Część prywatna (excluded / dq / audience) zostaje — nie trzeba jej odtwarzać.
--
-- KROK 1 (tylko odczyt) — w których kopiach jest zawodnik i czy jest teraz na liście:
--
--   select b.id as kopia, to_char(b.created_at at time zone 'Europe/Warsaw', 'DD.MM HH24:MI') as czas, b.kind,
--          bt.value ->> 'id' as turniej, bc.value ->> 'id' as cid,
--          concat_ws(' ', bc.value ->> 'first', bc.value ->> 'last') as zawodnik,
--          (select count(*) from jsonb_array_elements(b.data -> 'entries') e
--            where e ->> 'tournament_id' = bt.value ->> 'id' and e ->> 'contestant_id' = bc.value ->> 'id') as karty,
--          (select count(*) from jsonb_array_elements(b.data -> 'history') h
--            where h ->> 'tournament_id' = bt.value ->> 'id' and h ->> 'contestant_id' = bc.value ->> 'id') as historia,
--          exists (select 1 from tts_tournaments cur where cur.id = bt.value ->> 'id'
--                   and cur.data -> 'contestants' @> jsonb_build_array(jsonb_build_object('id', bc.value ->> 'id'))) as jest_teraz
--     from tts_backups b
--     cross join lateral jsonb_array_elements(b.data -> 'tournaments') as bt(value)
--     cross join lateral jsonb_array_elements(bt.value -> 'data' -> 'contestants') as bc(value)
--    where b.created_at > now() - interval '2 days'
--      and lower(concat_ws(' ', bc.value ->> 'first', bc.value ->> 'last')) like '%NAZWISKO%'
--    order by b.id desc;
--
-- Wybierz NAJNOWSZĄ kopię, w której zawodnik jeszcze był (jest_teraz = false), i wpisz niżej: turniej, cid, kopia.
-- Sprawdź też, czy supervisor nie „naprawiał” sam (np. przemianował inny wiersz na to nazwisko albo dodał puste
-- wiersze) — porównaj listę zawodników w kopii i teraz; takie zmiany cofnij osobno (2026-12-13 było jedno i drugie).
--
-- KROK 2 — przywrócenie (SQL Editor → Run; jedna transakcja, przy błędzie nic się nie zmienia):

select public.tts_backup('manual');  -- kopia bieżącego stanu

do $$
declare
  v_tid constant text := 'WPISZ-ID-TURNIEJU';
  v_cid constant text := 'WPISZ-ID-ZAWODNIKA';
  v_bid constant bigint := 0;  -- WPISZ numer kopii
  v_bt jsonb; v_c jsonb; v_cidx int; v_border jsonb;
  v_data jsonb; v_list jsonb; v_order jsonb;
  v_disc text; v_barr jsonb; v_carr jsonb; v_pos int; v_pred text; v_k int;
  v_e int := 0; v_h int := 0; v_trig boolean := false;
begin
  select x.value into v_bt from tts_backups b, jsonb_array_elements(b.data -> 'tournaments') x(value)
   where b.id = v_bid and x.value ->> 'id' = v_tid;
  if v_bt is null then raise exception 'Brak turnieju w kopii %', v_bid; end if;
  select c.value, (c.ord - 1)::int into v_c, v_cidx
    from jsonb_array_elements(v_bt -> 'data' -> 'contestants') with ordinality c(value, ord) where c.value ->> 'id' = v_cid;
  if v_c is null then raise exception 'Brak zawodnika w kopii %', v_bid; end if;
  v_border := coalesce(v_bt -> 'data' -> 'order', '{}'::jsonb);

  select data into v_data from tts_tournaments where id = v_tid for update;
  v_list := coalesce(v_data -> 'contestants', '[]'::jsonb);
  if v_list @> jsonb_build_array(jsonb_build_object('id', v_cid)) then
    raise exception 'Zawodnik jest już na liście — nic nie zmieniono';
  end if;

  -- miejsce na liście: za tym samym poprzednikiem co w kopii
  select c.value ->> 'id' into v_pred from jsonb_array_elements(v_bt -> 'data' -> 'contestants') with ordinality c(value, ord)
   where c.ord - 1 < v_cidx and v_list @> jsonb_build_array(jsonb_build_object('id', c.value ->> 'id'))
   order by c.ord desc limit 1;
  v_k := -1;
  if v_pred is not null then
    select (x.ord - 1)::int into v_k from jsonb_array_elements(v_list) with ordinality x(value, ord) where x.value ->> 'id' = v_pred;
  end if;
  select jsonb_agg(s.e order by s.o) into v_list from (
    select x.value as e, (x.ord - 1)::numeric as o from jsonb_array_elements(v_list) with ordinality x(value, ord)
    union all
    select v_c - 'absent', v_k + 0.5
  ) s;

  -- kolejność startów w każdej konkurencji: za tym samym poprzednikiem co w kopii
  v_order := coalesce(v_data -> 'order', '{}'::jsonb);
  for v_disc in select jsonb_object_keys(v_order) loop
    v_carr := v_order -> v_disc;
    v_barr := v_border -> v_disc;
    continue when jsonb_typeof(v_carr) <> 'array' or v_barr is null or jsonb_typeof(v_barr) <> 'array';
    continue when v_carr @> jsonb_build_array(v_cid);
    v_pos := null;
    select (x.ord - 1)::int into v_pos from jsonb_array_elements_text(v_barr) with ordinality x(val, ord) where x.val = v_cid;
    continue when v_pos is null;
    v_pred := null;
    select x.val into v_pred from jsonb_array_elements_text(v_barr) with ordinality x(val, ord)
     where x.ord - 1 < v_pos and v_carr @> jsonb_build_array(x.val) order by x.ord desc limit 1;
    v_k := -1;
    if v_pred is not null then
      select (x.ord - 1)::int into v_k from jsonb_array_elements_text(v_carr) with ordinality x(val, ord) where x.val = v_pred;
    end if;
    select jsonb_agg(to_jsonb(s.e) order by s.o) into v_carr from (
      select x.val as e, (x.ord - 1)::numeric as o from jsonb_array_elements_text(v_carr) with ordinality x(val, ord)
      union all
      select v_cid, v_k + 0.5
    ) s;
    v_order := jsonb_set(v_order, array[v_disc], v_carr);
  end loop;

  update tts_tournaments set data = jsonb_set(jsonb_set(data, '{contestants}', v_list), '{order}', v_order) where id = v_tid;

  -- karty z oryginalnymi godzinami zapisu (wyzwalacz tts_entries_guard ustawia updated_at = now(), więc na czas
  -- wstawiania jest wyłączany; gdy baza nie pozwoli — karty wejdą z bieżącą godziną)
  begin
    perform set_config('lock_timeout', '5s', true);
    alter table public.tts_entries disable trigger tts_entries_guard;
    v_trig := true;
  exception when others then v_trig := false;
  end;
  insert into tts_entries (tournament_id, disc, contestant_id, judge_id, v, n, ni, fb, updated_at)
  select e.tournament_id, e.disc, e.contestant_id, e.judge_id, coalesce(e.v, '{}'::jsonb), coalesce(e.n, '{}'::jsonb),
         coalesce(e.ni, '{}'::jsonb), e.fb, coalesce(e.updated_at, now())
    from tts_backups b, jsonb_populate_recordset(null::tts_entries, b.data -> 'entries') e
   where b.id = v_bid and e.tournament_id = v_tid and e.contestant_id = v_cid
  on conflict (tournament_id, disc, contestant_id, judge_id) do nothing;
  get diagnostics v_e = row_count;
  if v_trig then alter table public.tts_entries enable trigger tts_entries_guard; end if;

  insert into tts_history (id, tournament_id, ts, judge_id, contestant_id, disc, item_id, f, t)
  select h.id, h.tournament_id, h.ts, h.judge_id, h.contestant_id, h.disc, h.item_id, h.f, h.t
    from tts_backups b, jsonb_populate_recordset(null::tts_history, b.data -> 'history') h
   where b.id = v_bid and h.tournament_id = v_tid and h.contestant_id = v_cid
  on conflict (id) do nothing;
  get diagnostics v_h = row_count;

  -- porównaj z liczbami z KROKU 1; inne → raise exception (wycofanie)
  raise notice 'Przywrócono: karty %, historia %, wyzwalacz wyłączony na czas wstawiania: %', v_e, v_h, v_trig;
end $$;

-- KROK 3 — kontrola (lista zawodników z kartami i miejscem w kolejności):
select c.ord as nr, c.value ->> 'id' as id, concat_ws(' ', c.value ->> 'first', c.value ->> 'last') as zawodnik, c.value ->> 'absent' as nie_dotarl,
       (select string_agg(s.d || ':' || s.n, ' ' order by s.d) from (select e.disc as d, count(*) as n from tts_entries e
         where e.tournament_id = tt.id and e.contestant_id = c.value ->> 'id' group by e.disc) s) as karty,
       (select count(*) from tts_history h where h.tournament_id = tt.id and h.contestant_id = c.value ->> 'id') as historia,
       (select string_agg(o.key || ':' || (select x.ord from jsonb_array_elements_text(o.value) with ordinality x(val, ord) where x.val = c.value ->> 'id'), ' ' order by o.key)
          from jsonb_each(tt.data -> 'order') o) as kolejnosc
  from tts_tournaments tt, jsonb_array_elements(tt.data -> 'contestants') with ordinality c(value, ord)
 where tt.id = 'WPISZ-ID-TURNIEJU'
 order by c.ord;
-- Potem: wyzwalacz musi być włączony —
--   select tgenabled from pg_trigger where tgname = 'tts_entries_guard';  -- 'O' = włączony
-- Supervisor: Ctrl+F5 PRZED jakąkolwiek zmianą w panelu (stary stan w przeglądarce mógłby znów usunąć zawodnika);
-- sędziowie: F5.
