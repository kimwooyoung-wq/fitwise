# 현재 우선순위와 주차 상태

## ▶ 8주 (2026-11-26 ~ 2026-12-02) — 앱·API 개발 기반과 CI · 진행 중

| 항목 | 내용 |
|---|---|
| 과제 | [8주/01_모노레포와_CI_기반.md](8주/01_모노레포와_CI_기반.md) |
| 단계 | Foundation |
| 이슈 / PR | [Issue #13](https://github.com/kimwooyoung-wq/fitwise/issues/13) · [Draft PR #14](https://github.com/kimwooyoung-wq/fitwise/pull/14) |

기존 Expo 모바일·FastAPI·PostgreSQL을 재사용하고, 로컬 pgvector 실행 환경과 Windows 설정 안내를 준비했다. [Actions run 46275255857](https://github.com/kimwooyoung-wq/fitwise/actions/runs/46275255857)에서 mobile·API·database 세 작업이 통과했다.

아직 사람이 Windows에서 Docker Compose, migration·합성 seed, API `/health`를 새 환경에서 확인하지 않았다. 따라서 8주차 완료는 미확정이며 PR #14는 초안·미병합이다. Week 7의 5인 테스트는 대기 상태이고 결과 0건, 검증 게이트 미완료를 유지한다.

## 우선순위 변경 · DB/RLS 초기 검증을 앞당김

- 경쟁 서비스 동일 과업 비교와 실기기 검증은 **대기**한다. 미완료 상태를 유지하고 3주차 행동 검증 설계의 진입 근거로 계산하지 않는다.
- 사용자가 데이터 안전성과 상품 연동 기반을 우선 요청하여 원래 9주차의 일부를 [Issue #5](https://github.com/kimwooyoung-wq/fitwise/issues/5) 초기 기술 스파이크로 앞당겼다.
- 초기 범위는 로컬/CI PostgreSQL migration, 사용자 데이터 RLS 격리, 합성 카탈로그, 출처 권한·최신성 게이트다. 이는 9주차 전체 완료가 아니며 이번 이슈의 PR이 통과되기 전까지 완료로 표시하지 않는다.
- **실제 상품 피드/API 연결은 아직 불가**: 공식 브랜드/판매처 공급원, 계약상 저장·표시 권리, 테스트 계정이 정해지지 않았다. 이 전에는 크롤링하지 않고 합성 데이터만 쓴다.
- 이번 조정은 계획 변경이지 검증 통과가 아니므로 주차·전체 진행률을 올리지 않는다.

단, 사용자 흐름 검증을 앞당기기 위한 `검색 → 추천 결과` 기술 프로토타입은 합성 데이터로 병행한다. 프로토타입 결과를 제품 가치가 검증된 것으로 해석하거나 실제 브랜드 상품을 연결하지 않는다.

## 대기된 Discovery 게이트와 별도 확인 항목

1. PR #2와 PR #4 사람 검토·병합 결정은 여전히 사용자 승인 대기이며 본 DB 작업과 분리한다.
2. Android/iOS 프로토타입 정상·빈 결과·오류·재시도 스모크 테스트는 대기 중이며 앱 전체 최종 검토로 해석하지 않는다.
3. [사람 검증 실행표](../docs/research/human-validation-runbook.md)의 경쟁 서비스 동일 과업 비교는 사용자가 재개할 때까지 보류한다.
4. 5인 사용성 테스트 후 MVP PRD와 데이터 사전·ERD를 확정한다. DB 초기 스파이크는 사용자 가치 검증을 대체하지 않는다.

## 진행률 기준

진행률은 작성한 코드나 파일 수가 아니라 각 주차의 필수 산출물·완료 조건·검증 증빙으로 계산한다. 열린 PR과 선행 기술 프로토타입은 검수와 해당 게이트가 끝나기 전까지 다음 주차 완료로 앞당겨 계산하지 않는다.

| 범위 | 산식 | 현재 진행률 | 해석 |
|---|---:|---:|---|
| 전체 22주 | 주차별 게이트 충족도 합계 ÷ 22 | **4%** | 1주차 0.9, 2~22주차 0으로 계산한 4.1%의 반올림 |
| Discovery 1~4주 | Discovery 주차 게이트 충족도 합계 ÷ 4 | **23%** | 0.9 ÷ 4 = 22.5%의 반올림 |
| 현재 8주차 | CI 통과·사람의 새 환경 재현 | **진행 중** | CI 3개 job은 통과했으나 Windows 로컬 실행과 `/health` 확인이 남아 완료 게이트 미통과 |

1주차 진행 기록은 제출 상태이며, Discovery의 경쟁 서비스 비교와 5인 사용성 검증은 보류/대기 상태다. 현재 진행 중인 8주차는 CI 통과만으로 완료 처리하지 않고 Windows 로컬 실행을 확인해야 한다.

## 프로토타입 병행 준비

- [x] 검색 → 추천 API 계약과 앱 상태 프로토타입
- [x] 앱 기술 스택·저장소·도입 순서 문서화
- [x] 오류 분류와 개인 Error Center 운영 기준 문서화
- [x] 설문 종료, 최종 집계와 가설 판정
- [x] 경쟁 서비스 6개 비교 대상·공통 시나리오·기록표 확정
- [x] 검색·추천·핏 근거·옷장 조합·구매 결정 Figma v1 설계와 구조 검증
- [ ] Android 또는 iOS 개발 빌드에서 정상·빈 결과·오류·재시도 스모크 테스트
- [ ] 경쟁 서비스 동일 과업 비교
- [ ] 5인 사용성 테스트 후 MVP PRD와 데이터 사전·ERD v0 확정

실기기 스모크 테스트는 PR #4 프로토타입의 실행 가능성을 확인하는 검사이며 앱 전체의 최종 검토가 아니다. 경쟁 비교와 행동 검증이 끝나기 전에는 프로토타입 기능을 제품 요구사항으로 확정하지 않는다.

기준 문서: [프로젝트 헌장](../docs/product/project-charter.md) · [제품 요구사항 기준선](../docs/product/requirements.md) · [경쟁 서비스 검증 계획](../docs/research/competitive-analysis.md) · [공통 완료 기준](DEFINITION_OF_DONE.md)

기술 기준: [App foundation](../docs/architecture/app-foundation.md) · [Error management](../docs/operations/error-management.md)

데이터 기준: [Database Design & SQL Contract v0](../docs/architecture/database-design-and-sql.md) — Issue #5에서 개발용 migration·RLS 격리와 합성 카탈로그를 먼저 검증 중이다. 실제 공급자 연동과 9주차의 전체 인증·복구 게이트는 여전히 미완료다.

추가 기준: [기능 결정 등록부](../docs/product/feature-decision-register.md)에서 설문 근거와 채택·보류·제외 상태를 관리하고, [데이터 증가와 앱 성능 계획](../docs/architecture/scalability-and-data-growth.md)에 따라 전체 카탈로그를 앱에 내려받지 않는다. [Figma 모바일 프로토타입 v1](../docs/design/figma-mobile-prototype.md)은 중복 경고와 `구매·보류·사지 않음` 결정을 포함한 사용성 검증 입력물이며, 문서나 디자인 추가만으로는 검증 게이트를 통과한 것이 아니므로 현재 진행률에는 가산하지 않는다.

사업 기준: [실용적 옷장 가치와 수익 모델 v0](../docs/business/practical-wardrobe-and-revenue.md)에 따라 `사지 않음`도 유효한 결정으로 기록하고, 중복 경고·보유 옷 활용·제휴 표시와 유료 기능 지불 의향을 5인 테스트에서 검증한다. 이 문서 추가는 사업 가설의 명확화이며 현재 주차 진행률에는 가산하지 않는다.


## 2026-11-30 / 1월 말 내부 MVP 목표로 일정 압축

- 다음 목표를 **2027-01-31 내부 MVP 데모**로 변경했습니다. 범위와 주차별 일정은 [압축 계획](https://github.com/kimwooyoung-wq/fitwise/blob/docs/22-week-execution-plan/tasks/JANUARY-MVP-PLAN.md), 변경 이슈는 [Issue #16](https://github.com/kimwooyoung-wq/fitwise/issues/16), 기존 계획 PR은 [PR #2](https://github.com/kimwooyoung-wq/fitwise/pull/2)입니다.
- 최신 PR #14 문서 커밋의 [CI run 46280869308](https://github.com/kimwooyoung-wq/fitwise/actions/runs/46280869308)에서 mobile·API·database 세 job이 통과했습니다. 현재 8주차는 계속 진행 중이며 CI만으로 완료 처리하지 않습니다. Windows 로컬 Compose·migration/seed·API `/health` 확인은 사람 작업으로 남아 있습니다.
- 1월 MVP **구현물 커버리지 40%**는 열린 PR 안의 증빙된 구현 범위를 새 MVP 분모로 계산한 값입니다. PR 미병합, 로컬 재현 미완료, 사용자 검증 전입니다. 이전 22주 게이트 통과율 4%와 다른 지표이므로 전체 프로젝트 완료율이나 출시 준비율로 해석하지 않습니다.
- 팀 5인 테스트는 요청대로 계속 대기하며 참여 0명·결과 0건입니다. 실제 상품원 API/피드 권한과 자격증명이 확보되지 않으면 1월 데모는 합성 데이터로 유지합니다.
- 1월 데모에 포함: 앱/API/DB 로컬 흐름, 최소 인증·RLS, 프로필/옷장, 상품 검색과 출처·최신성, 결정적 추천 근거, 후보 비교 및 구매/보류/사지 않음 결정, 재현 가능한 내부 시연.
- 1월 이후: Review Lens/생성형 요약, 5인 테스트·비공개 베타, 공개 배포·운영 부하검증, 판매자/관리자 포털, 결제·주문·ERP.
- 다음 개발 우선순위는 인증·RLS의 최소 수직 흐름이며, 8주차 사람의 로컬 확인과 병행합니다. 이 업데이트는 계획과 지표 정의를 조정한 것이며 실제 구현량을 부풀리지 않습니다.