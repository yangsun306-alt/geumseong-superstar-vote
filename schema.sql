-- Supabase SQL Editor에서 전체 실행하세요.
create extension if not exists pgcrypto;

create table if not exists public.vote_codes (
  code_hash text primary key,
  used_at timestamptz null
);

create table if not exists public.votes (
  id bigint generated always as identity primary key,
  team_id text not null check (team_id in (
    'daeyoung-youngjun','daewoong-siwan','dou','doyoon','jinhyun','taeyoon'
  )),
  created_at timestamptz not null default now()
);

alter table public.vote_codes enable row level security;
alter table public.votes enable row level security;

-- 브라우저에서 테이블을 직접 읽거나 수정하지 못하게 합니다.
revoke all on public.vote_codes from anon, authenticated;
revoke all on public.votes from anon, authenticated;

create or replace function public.cast_vote(p_code text, p_team_id text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  hashed text;
  affected integer;
begin
  if p_team_id not in (
    'daeyoung-youngjun','daewoong-siwan','dou','doyoon','jinhyun','taeyoon'
  ) then
    return 'invalid_team';
  end if;

  hashed := encode(digest(upper(trim(p_code)), 'sha256'), 'hex');

  update public.vote_codes
     set used_at = now()
   where code_hash = hashed
     and used_at is null;

  get diagnostics affected = row_count;

  if affected <> 1 then
    return 'invalid_code';
  end if;

  insert into public.votes(team_id) values (p_team_id);
  return 'ok';
end;
$$;

revoke all on function public.cast_vote(text, text) from public;
grant execute on function public.cast_vote(text, text) to anon, authenticated;

-- 관리자 확인용 집계: Supabase 대시보드의 SQL Editor에서 실행
-- select team_id, count(*) as votes
-- from public.votes
-- group by team_id
-- order by votes desc;