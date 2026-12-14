# 금성고 슈퍼스타 인기상 투표 사이트 (간편 투표 버전)

## 구성
- 6개 참가팀 표시
- 로그인이나 개인별 투표 코드 없이 투표
- Supabase에 투표 저장
- 같은 브라우저에서 중복 투표를 제한
- 투표 결과는 공개 화면에 표시하지 않음

## 중요: 중복 투표 제한의 한계
이 버전은 브라우저에 식별값을 저장하고 서버에서도 같은 식별값의 중복 투표를 막습니다.
다른 기기/브라우저를 사용하거나 브라우저 저장공간을 초기화하면 다시 투표할 수 있으므로,
엄격한 1인 1표를 보장하는 방식은 아닙니다.

## 1. Supabase
Supabase SQL Editor에서 앞서 안내받은 간편 투표 SQL을 실행해 `votes.voter_token` 열과
`public.cast_vote(p_voter_token text, p_team_id text)` 함수가 만들어져 있어야 합니다.
기존 `vote_codes` 테이블은 이 간편 버전에서 사용하지 않습니다.

## 2. 환경변수
`.env.example`을 복사해 `.env`로 이름을 바꾸고 아래 값을 입력합니다.
- `VITE_SUPABASE_URL`: Supabase Project URL
- `VITE_SUPABASE_ANON_KEY`: Publishable key (`sb_publishable_`로 시작)

`service_role` 또는 `secret` 키는 절대 사용하지 마세요.

## 3. 실행 및 배포
```bash
npm install
npm run dev
```
Vercel에 배포할 때 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 등록한 뒤 Deploy합니다.
