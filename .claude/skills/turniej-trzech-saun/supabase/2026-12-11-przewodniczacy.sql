-- Przewodniczący sędziów — uprawnienie do odczytu kart wszystkich sędziów swojego turnieju (2026-12-11).
-- Uruchom raz w Supabase → SQL Editor → wklej całość → przycisk RUN (nie „Save”).
-- Bezpieczne do ponownego uruchomienia. Nie zmienia żadnych danych: dodaje jedną funkcję i jedną regułę odczytu.
-- To samo jest w setup.sql (pełny schemat).

create or replace function public.tts_is_head_judge() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from tts_sessions s
      join tts_tournaments t on t.id = s.tournament_id
      cross join lateral jsonb_array_elements(coalesce(t.data -> 'judges', '[]'::jsonb)) j
    where s.uid = auth.uid() and s.role = 'judge' and j ->> 'id' = s.judge_id and j ->> 'head' = 'true'
  );
$$;

revoke execute on function public.tts_is_head_judge() from public, anon;
grant execute on function public.tts_is_head_judge() to authenticated;

drop policy if exists tts_e_head_read on public.tts_entries;
create policy tts_e_head_read on public.tts_entries for select to authenticated
  using (tournament_id = public.tts_judge_tournament() and public.tts_is_head_judge());

-- Kontrola (powinna zwrócić jeden wiersz z nazwą reguły):
select policyname, cmd from pg_policies where tablename = 'tts_entries' and policyname = 'tts_e_head_read';
