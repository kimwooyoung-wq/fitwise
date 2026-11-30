# FITWISE 합성 의류 카탈로그와 이미지 자산 계획

- 기준일: 2026-11-30
- 상태: 내부 MVP 구현 계획, 코드 변경 전 검토 기준
- 연결 문서: [1월 MVP 상세 명세](../product/january-mvp-detailed-spec.md), [상품 카탈로그 입력 설계](product-catalog-ingestion.md)
- 데이터 경계: 내부 UI/API/알고리즘 점검에만 쓰는 합성 데이터다. 실제 브랜드 상품·가격·재고 또는 구매 증거로 표시하지 않는다.

## 현재 저장소에서 확인한 기준선

열린 DB 기반 브랜치 `feat/5-database-rls-catalog-foundation` 기준으로 확인했다.

- `db/supabase/seed.sql`은 synthetic source 하나, 상품 하나(네이비 셔츠 재킷, `outerwear`), M 변형 하나, ₩129,000 offer 하나만 넣는다.
- 해당 SQL의 상품 링크는 `example.invalid`이며 실제 판매처 연결이 아니다.
- `services/api/app/catalog.py`의 메모리 카탈로그는 4개 상품이며 상의/아우터만 있다. 하의·신발은 없다.
- `/v1/catalog/search`는 DB의 합성 fixture를 검색하지만, `/v1/recommendations`는 별도 정적 배열을 사용한다. 아직 DB 상품 조합 추천 흐름은 연결되지 않았다.
- 현재 `db/tests/assert_seed_idempotent.sql`은 상품·옵션·offer 각각 정확히 한 행인지 검사한다. 따라서 seed를 늘리면 검증 SQL의 기대값과 테스트 시나리오를 함께 고쳐야 한다.
- 카탈로그 테이블에는 상품/변형의 이미지 경로나 자산 키가 아직 없다. 모바일 `assets`에는 앱 아이콘류만 있고 상품 사진 라이브러리는 확인되지 않았다.

이 차이는 꼭 해결해야 할 구현 누락이다. 테스트가 있던 seed를 조용히 부풀리거나 현재 추천이 DB 기반인 것처럼 설명하지 않는다.

## 권장 fixture 크기와 구성

### 첫 통합 시나리오 fixture

1. **상의 10 + 하의 10 + 신발 10 = 상품 30개**를 작은 내부 데모 카탈로그로 만든다.
2. 카테고리별 10개 후보를 검색/조합 풀로 두고, UI에는 한 번에 3개 정도만 노출한다. 나머지는 사용자가 좌우로 넘겨 살핀다. (10개의 서로 다른 후보가 존재해야 캐러셀과 순환 끝 동작을 제대로 검토할 수 있다.)
3. 가격대를 합성으로 다양화해 ₩500,000 예산 안의 유효 조합, 정확한 예산 경계 조합, 1원 초과로 탈락하는 조합, 재고 없음/만료 offer, 카테고리 후보 없음 케이스를 명시적으로 포함한다.
4. **실행 가능한 핵심 장면은 회사 면접:** 셔츠/니트/재킷 등 상의, 슬랙스/치노 등 하의, 구두를 조합한다. 면접 시나리오에서 필요한 품목을 빠뜨리지 않고, 사용자가 이미 보유/불필요로 체크한 카테고리만 구매 목록에서 제외한다.
5. 스타일, 계절, 색, 핏, 소재, 세탁 정보는 테스트에 필요한 수준까지만 채운다. 신체 치수/브랜드별 실측이나 후기 정보가 없는 합성 데이터를 진짜 핏 근거처럼 표현하지 않는다.
6. 같은 상품에 사이즈 변형을 2~4개 두되 offer 가격은 fixture용으로 단순하게 설정한다. 사이즈별 실측을 임의 생성한 경우 “예시 수치”로 표시하고 핏 추천 정확도를 주장하지 않는다.
7. 의도적으로 입력이 부족한 상품과 빈 결과를 남겨 필수 조건·낮은 데이터 신뢰도·추천 불가 화면을 확인한다.

왜 30개부터인가: 세 카테고리를 가진 end-to-end flow와 10개 내외의 후보 탐색을 볼 수 있지만, 수백 개 공급·중복정제·운영 동기화는 아직 필요하지 않다. 기존 카탈로그 ingestion 문서의 200~500개는 다음 Stage 0 data-quality rehearsal 규모이며, 1월 MVP의 첫 fixture 최소량과 구분한다.

### 데이터 필드와 명시적 표식

모든 fixture는 같은 안정 ID로 재실행할 수 있어야 한다.

| 필드 | 예시/규칙 |
|---|---|
| `source_key` | `fitwise-synthetic-v2` |
| `source_product_id` | `demo-top-001`처럼 재실행·업서트 가능한 고정 ID |
| `brand_name` | `FITWISE Demo` 또는 합성 브랜드명. 실제 브랜드 상표는 쓰지 않음 |
| `category_code` | canonical `top`, `bottom`, `shoes`. 기존 `outerwear`는 top 하위 유형으로 정규화하는 매핑 문서를 둠 |
| `product_name` | 일반적 합성 제품명, 실판매 제품을 연상시키는 상표/모델명 피함 |
| `price_minor` / currency | KRW 정수. 정확한 합계 경계·초과 조건은 fixture 데이터로 재현 |
| `stock_status` | in_stock, low_stock, out_of_stock, unknown를 상태별로 준비 |
| `observed_at` / `expires_at` | 테스트가 매번 같은 상태를 보도록 고정된 fixture 시계 또는 seed가 넣는 명시 시각 사용 |
| `rights_status`, `is_synthetic` | 모든 합성 행에 유지하고 API/UI 응답 끝까지 전파 |
| 속성 | color, fit, season, material, occasion tags, size system. 없는 값은 null로 두며 만들어 채우지 않음 |
| 이미지 참조 | 다음 절의 asset key + synthetic/license 상태. 실제 판매 URL로 위장하지 않음 |

`top/bottom/shoes` 카테고리 계약을 API·추천 모델·DB fixture에서 공통으로 사용한다. 기존 `outerwear`와 화면의 한글 카테고리를 한 레이어에서 정규화하고, 검색 API와 추천이 서로 다른 카탈로그 배열을 보는 상태를 없앤다.

### 구체적인 가격 조합 의도

가격은 시장 조사/판매가가 아니라 합계 알고리즘을 점검하는 테스트 값이다.

- 정상 조합 예: 상의 ₩89,000 + 하의 ₩149,000 + 신발 ₩159,000 = ₩397,000.
- 예산 경계 예: 각 카테고리 합이 정확히 ₩500,000인 조합은 허용.
- 초과 예: 합이 ₩500,001인 조합은 반환/선택 불가.
- 상의·하의·신발 후보 각각의 단가가 예산 이하여도 전체 합이 예산을 넘으면 조합을 제외.
- 가격 미상/통화 미상/만료 가격은 총액 계산에 쓰지 않고 해당 후보를 제외하거나 확인 필요로 표시.

위 금액은 합성 검증 fixture 값이며 실상품 평균가나 추천 기준이라는 의미가 없다.

## 이미지 자산 운영 방식

### 1단계 — 데모 전

- 상품 사진을 웹에서 임의로 저장하지 않는다. 사용자가 보낸 브랜드/판매처 화면도 디자인 참조로만 사용하고, 이미지 재사용 허가 증거로 간주하지 않는다.
- 카테고리당 10개를 스크롤할 예정이라면 제품별 실제 사진처럼 보이는 30개 이미지를 다른 브랜드 자료에서 복사하지 않는다.
- FITWISE 전용의 오리지널 벡터 일러스트 또는 생성된 합성 상품 렌더를 사용한다. 로고/브랜드명/읽을 수 있는 라벨은 넣지 않는다.
- 상의·하의·신발 카드에서 일관된 배경/광원/구도/크기로 제작한다. 초기에 각 항목은 대표 앞면 한 장으로 시작하고, 상세에서 보여줄 필요가 있으면 측면/뒷면은 별도 원본으로 생성한다.
- 색상/소재/디테일을 UI에 표시한다면 이미지와 서로 모순되지 않게 한다. 생성 이미지는 실상품의 정확한 색상·소재·핏 증거가 아니므로 합성 데이터 배지를 붙인다.
- 이미지가 준비되지 않은 항목은 깨진 URL/브라우저 원격 이미지를 쓰지 말고, 카테고리 실루엣과 색상칩이 있는 명시적 “합성 예시” 대체 뷰를 쓴다.

### 2단계 — 데이터 계약

현 스키마에는 이미지 필드가 없으므로 API/DB를 연결할 때 아래 중 하나를 명시적으로 설계한다.

- Variant별 `image_asset_key` 및 `image_kind` (synthetic, partner, user_upload), 대체 텍스트와 권리 상태를 저장한다.
- 실제 판매처 이미지라면 source/terms/허용된 표시·캐시·변환 여부, 관측/만료 시각, 원본 URL 또는 보안된 참조를 기록한다.
- 앱은 원본 URL을 그대로 임의 캐시/복제하지 않는다. 허가 범위에 따라 direct URL, 썸네일 변환, 서버 저장 중 하나만 선택한다.
- 합성 자산은 앱 정적 파일로 시작해 전체 카탈로그에 공개 업로드하지 않는다. DB에는 안정 asset key를 둔다.
- 사용자 옷장 사진은 상품 카탈로그 자산과 별도 비공개 Storage 경로에 두고 사용자별 RLS/삭제를 적용한다. 파일 키에 사용자 ID와 항목 ID를 포함하고 public URL을 만들지 않는다.
- 허용 MIME type, 최대 업로드 크기, EXIF/위치 메타데이터 제거, 썸네일, signed URL 만료, 삭제/계정 종료 처리를 정의한다.

Supabase Storage는 파일 경로 접근 정책을 RLS로 제어하며, private bucket은 JWT/RLS 또는 만료되는 signed URL로 읽게 할 수 있다. 사용자 옷장 사진은 이 원칙을 적용한다. 공개 상품 이미지는 공개/비공개 bucket 선택 전에 공급처 사용 허가와 보관·캐시 조건을 확인한다.

### 3단계 — 실제 판매처 데이터로 전환할 때

- 브랜드/판매처 API/피드와 상품 이미지 저장·표시·크롭/리사이즈·CDN 캐시 권리를 사람이 확인한다.
- variant의 색상/사이즈와 이미지가 실제 판매되는 정확한 variant를 가리키는지 검증한다.
- source ID, 상품/variant ID, 통화, 가격/재고 관측 시각, 만료 시각을 함께 저장한다.
- 실제 공급처 연결 전에는 UI에 “실제 상품”, “구매 가능”, “재고 확인”이라고 표시하지 않는다.
- 계약 종료/삭제 요청 시 이미지, thumbnail/cache, DB, 검색 결과, CDN 복제본을 회수할 절차를 준비한다.

Google Merchant의 공식 가이드는 이미지가 선택한 정확한 variant를 보여야 한다고 안내하고, placeholder 이미지를 실제 쇼핑 피드에 쓰지 말라고 한다. 이는 실제 판매 데이터로 전환할 때 적용할 품질 기준이다. 내부 합성 데모는 사용자가 합성임을 명확히 알 수 있는 별도의 fixture UI로 다룬다.

## 코드 반영 순서와 완료 조건

1. 카테고리 사전(top/bottom/shoes)과 속성/이미지 DTO를 확정한다.
2. 정적 API 카탈로그와 DB 검색의 불일치를 정리해 한 공급원/계약으로 통합한다.
3. DB seed를 상품 30개와 필요한 변형/offer로 늘린다. 기존 idempotency assertion을 고정 개수 의존이 아닌 지정 fixture ID/기대 카테고리/offer 조건을 검증하도록 같은 변경 묶음에서 수정한다.
4. 합성 이미지 30개 또는 명시적 category fallback을 연결해 모든 카드가 로컬에서 깨짐 없이 표시되는지 확인한다.
5. 상의→하의→신발 조합과 총액 ₩500,000 hard constraint, 경계값 및 후보 없음 상태를 API/화면에서 검증한다.
6. CI 이후 사람이 로컬 앱에서 상품 이미지·실제 표시 상태·카테고리/합계 화면을 확인한다.

완료로 표시하려면 DB 검색과 추천이 같은 fixture를 사용하고, 3개 필수 카테고리가 각각 존재하며, 예산 경계 조합/초과 조합/빈 상태가 재현되고, 합성 상태 표시가 이미지·API·화면까지 유지되어야 한다.

## 출처

- [Google Merchant Center — Image best practices](https://support.google.com/merchants/answer/18353357?hl=en)
- [Google Merchant Center — Image link and exact variant guidance](https://support.google.com/merchants/answer/6324350?hl=en)
- [Shopify Storefront API — Product and featured image](https://shopify.dev/docs/api/storefront/latest/objects/Product)
- [Supabase Storage — access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Supabase Storage — bucket fundamentals](https://supabase.com/docs/guides/storage/buckets/fundamentals)
