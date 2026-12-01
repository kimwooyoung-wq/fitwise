# ADR-001: 개인 데이터 요청의 JWT/RLS 실행 문맥

- 작성일: 2026-12-01
- 상태: 권장 구현 결정, 코드/CI 검증 전
- 관련 계획: [2027-01-31 MVP 상세 명세](../product/january-mvp-detailed-spec.md), [1월 압축 계획](../../tasks/JANUARY-MVP-PLAN.md)
- 관련 작업: [Issue #5](https://github.com/kimwooyoung-wq/fitwise/issues/5), [Issue #16](https://github.com/kimwooyoung-wq/fitwise/issues/16), [PR #6](https://github.com/kimwooyoung-wq/fitwise/pull/6)

## 맥락: 지금 확인된 상태

- API의 `/health`, `/v1/catalog/search`, `/v1/recommendations`는 현재 사용자 Bearer token을 요구하거나 검증하지 않는다.
- 카탈로그 검색은 합성 데이터만 반환하고, 추천은 DB와 분리된 정적 합성 배열을 사용한다. 따라서 현 상태는 개인 데이터 API가 아니라 로컬 프로토타입이다.
- API의 카탈로그 쿼리는 직접 Psycopg 연결을 연다. 사용자 JWT를 Postgres의 `auth.uid()` 문맥으로 설정하는 코드가 없다.
- CI의 `db/tests/bootstrap.sql`은 테스트용 `auth.uid()` 함수가 `request.jwt.claim.sub`를 읽게 하는 호환 shim이다. 이 shim은 인증 서버가 아니고 로그인이나 JWT 검증을 제공하지 않는다.
- 로컬 실행 문서는 DB 계정으로 migration·API를 실행하는 방법을 설명하지만, API에 연결하는 역할의 `rolsuper`/ `rolbypassrls` 상태를 보증하지 않는다.
- PostgreSQL은 superuser와 `BYPASSRLS` 역할이 RLS를 우회한다고 명시한다. 그러므로 정책이 존재하거나 migration CI가 통과했다는 사실만으로 API의 사용자 격리가 입증되지는 않는다. [PostgreSQL RLS 문서](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

## 결정

개인 데이터 요청은 **Supabase Auth JWT를 FastAPI에서 검증하고, 전용 비-superuser/non-BYPASSRLS DB 로그인 아래에서 한 transaction 동안만 `authenticated` role과 검증된 JWT claims를 적용하는 직접 PostgreSQL 경로**로 구현한다. 현재 Psycopg 기반 API와 PostgreSQL 로컬 실행을 유지하기에 가장 작은 변경이다.

### 요청 처리 흐름

1. 모바일은 Supabase Auth에서 받은 access token을 `Authorization: Bearer …`로 API에 보낸다. 앱에는 publishable/anon key만 둔다.
2. FastAPI가 JWT 서명과 허용된 알고리즘, 서명 key ID, issuer, audience, expiration/not-before를 검증한다. JWT는 decode만 해서 신뢰하지 않는다.
3. 사용자 UUID는 검증 결과의 `sub`에서만 얻는다. 요청 본문의 `owner_id`/사용자 ID는 권한 판단에 쓰지 않는다.
4. 서버는 전용 런타임 DB 로그인으로 connection을 열고 transaction을 시작한다. 이 로그인은 superuser도 `BYPASSRLS`도 아니어야 한다.
5. transaction 안에서만 `SET LOCAL ROLE authenticated`와 검증된 subject/claims를 `set_config(..., true)` 방식으로 설정하고, parameterized SQL을 실행한다.
6. transaction이 끝나면 role과 claims가 함께 되돌아가야 한다. connection pool에서 세션 상태가 다음 사용자에게 남으면 안 된다.
7. 개인 테이블의 RLS와 SQL 소유자 조건을 둘 다 적용한다. service_role/secret은 모바일과 일반 사용자 요청 경로에서 쓰지 않는다.

`request.jwt.claim.sub` 하나만 설정하는 것은 현재 CI shim에 맞춘다. 실제 Supabase Auth/Postgres 버전에서는 검증된 전체 claim 설정 이름을 확인하고, subject와 claim JSON의 일치 여부를 integration check에 포함한다. 토큰 검증과 권한 상승/역할 변경은 한 서버 모듈에 묶어 임의 route가 owner를 지정하지 못하게 한다.

## 로컬 개발 기준

- 현 Compose의 기본 DB 계정과 현재 `DATABASE_URL`을 곧바로 사용자 데이터 API에 쓰지 않는다. DB 초기화 때 `fitwise_api` 같은 별도 LOGIN 역할을 만들고, 권한은 필요한 schema/table과 `authenticated` role로 한정한다. role 생성/비밀번호는 로컬 개발 환경 설정으로 관리하며 저장소에 실비밀번호를 커밋하지 않는다.
- `authenticated`와 테스트 Auth shim을 로컬에 적용할 경우 버릴 수 있는 개발 DB에서만 쓴다. CI shim은 토큰 발행/검증을 하지 않으므로 실사용 인증의 증거가 아니다.
- 로컬에서 Supabase Auth access token을 쓸 수 있도록 Supabase 프로젝트/로컬 Auth issuer가 정해져야 한다. issuer 설정 없이 임의 UUID나 고정 Bearer 문자열을 사용자 인증으로 가장하지 않는다.
- 현재 합성 전용 API는 내부 데모용으로 유지할 수 있지만 개인 프로필/옷장/결정 기록 API를 추가하기 전 인증 경로를 먼저 완료한다.

## 보안 수용 기준

- [ ] 인증 누락·잘못된 서명·만료·issuer/audience 불일치 요청이 개인 데이터 경로에서 401을 반환한다.
- [ ] 런타임 DB 역할에 `rolsuper = false`, `rolbypassrls = false`가 확인된다.
- [ ] 개인 데이터 요청 시 DB의 `current_user`/role과 `auth.uid()`가 검증된 JWT subject와 일치한다.
- [ ] A 사용자로 생성된 데이터에 B의 조회·수정·삭제가 API에서 허용되지 않는다.
- [ ] request body의 owner ID 변조가 권한 범위를 바꾸지 않는다.
- [ ] 두 사용자 요청을 하나의 connection pool에서 연속 처리해도 이전 사용자의 claims가 남지 않는다.
- [ ] 앱 bundle과 로그에 service_role, JWT signing secret, DB 비밀번호가 들어가지 않는다.
- [ ] 자동 통합 증거와 사람이 확인한 로컬 실행 증거를 각각 기록한다. 한쪽이 다른 쪽을 대신하지 않는다.

## 작업 순서와 차단 조건

1. Supabase Auth issuer/JWKS와 로컬 개발 토큰 공급 방식, 환경변수 이름을 정한다. signing key 자체는 Issue/Notion/채팅에 붙이지 않는다.
2. DB 전용 런타임 role과 권한을 추가하고, 실제 role attribute를 검사한다.
3. FastAPI JWT dependency와 transaction-scoped RLS context helper를 구현한다.
4. 프로필/옷장 CRUD를 이 helper 뒤에 구현한다.
5. 사용자 A/B, 만료·위조 token, pool 재사용을 포함한 통합 검증을 만든다.
6. 검증 통과와 로컬 재현 후에만 개인 데이터 경로를 완료 처리한다.

실제 Supabase Auth issuer/테스트 계정이 없으면 1번을 임의로 만들지 않는다. 현재 8주차 사람 로컬 DB/API 확인은 별도 완료 조건이며, 팀원 5인 테스트는 요청대로 대기한다.

## 참고 근거

- [Supabase Auth](https://supabase.com/docs/guides/auth): JWT가 RLS와 함께 사용자별 행 접근을 제한하는 흐름.
- [Supabase signing keys](https://supabase.com/docs/guides/auth/signing-keys): key/JWKS 기반 검증과 key rotation.
- [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): superuser 및 BYPASSRLS 역할은 RLS를 우회한다.
