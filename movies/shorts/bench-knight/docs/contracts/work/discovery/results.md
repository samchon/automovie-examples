# 요구사항 탐색 결과 (Discovery Results)

단편 《좁은 돌다리》(`narrow-bridge`, `narrative.mode: "short"`)의 의뢰 조건, 위임 결정, 조사 근거, 제작 범위 및 계약 소유자를 기록한다.

## 점검 시점 상태 {#checkpoints}

| 점검 시점 | 상태 | 비고 |
| --- | --- | --- |
| 단편 착수 탐색 (Brief·Screenplay 착수 전) | 완료 | [의뢰서](../../../instructions/commission.md), `PROJECT.md`, [갑옷전·협로 조사](../../../research/combat/harnischfechten-chokepoint.md) 점검 완료 |
| 구성 전 탐색 (결정적 구간 구현 및 전체 3D 컴포지션 전) | 열림 (미실시) | 대본 인수 후 결정적 구간 선행 검증 및 전체 3D 구현 착수 전 별도 수행 |
| 최종 출력 검토 후 탐색 | 열림 (미실시) | `film.mp4` 최종 렌더링 및 독립 영상 검토 이후 수행 |
| 장편 설정 이후 탐색 | 해당 없음 | 정규 단편 경로(`short`)이므로 `settings`·`treatments`·`scripts` 계층을 사용하지 않음 |

## 사용자 결정 분류 (고정 / 위임 / 미결) {#user-decisions}

### 고정 조건 (사용자 확정) {#fixed-decisions}

1. **핵심 설정(1 대 5 판금 기사 전투)**: 15세기 후기 완전 관절식 판금 갑옷을 착용한 기사 1명이 산적 5명과 실전 중심으로 싸운다([의뢰서](../../../instructions/commission.md)). → 소유자: [기사 브리프](../../../body/brief/cast/knight.md), [대본 계약](../screenplay.md#plate-vs-threats).
2. **역사·실전 고증(`Harnischfechten`)**: 무게 분산과 민첩한 기동성, 곡면 강철판의 날붙이 편향, 둔기 충격·창 사거리·관절 틈새 위협, 하프소딩·폼멜·체중 싣기·넘어뜨리기, 협로를 이용한 수적 열세 극복, 산적 5인의 개별 무장·견제·2~3명 무력화 후 사기 붕괴를 구현한다([의뢰서](../../../instructions/commission.md)). → 소유자: [갑옷전·협로 조사](../../../research/combat/harnischfechten-chokepoint.md), [대본 계약](../screenplay.md).
3. **무대사 한국어 단편 프로파일**: 한국어 문서·대본, 무대사 시각 극영화, Direct 3D 렌더링(`1280 × 720`, `30 fps`, 약 `45~60 s`, `status: "completed"`, `hasBlockingFinding: false`). → 소유자: [언어 계약](../../language/principles/screenplay.md), [대본 계약](../screenplay.md#duration-and-silence).
4. **정규 폴리곤 맨 및 물리 금지 기준**: `@automovie/human` 정규 폴리곤 맨 기반 인물 표현, 공중 부유 무기·손 그립 이탈·허공 휘두르기·좀비 A-포즈·판자형 망토·카메라 관통·원시 도형 배경·차단 렌더 금지. → 소유자: [병기·갑옷 브리프](../../../body/brief/props/weapons-and-harness.md), [석교 브리프](../../../body/brief/sets/stone-bridge.md), 추후 3D 개발·컴포지션 Evidence.
5. **작업 범위 및 위생**: `examples/movies/shorts/bench-knight/**` 내부만 수정하며 루트·패키지·타 단편 수정 및 Git 커밋/푸시·임시 파일 생성을 금지한다(`PROJECT.md`). → 소유자: 프로젝트 운용 규칙(`PROJECT.md`).

### 위임 결정 (감독·작가 확정) {#delegated-decisions}

1. **작품 제목 및 슬러그**: 《좁은 돌다리》 (`narrow-bridge`)([의뢰서](../../../instructions/commission.md)). → 소유자: [석교 브리프](../../../body/brief/sets/stone-bridge.md), [대본](../../../body/screenplay/narrow-bridge/010-stone-bridge.md).
2. **무대 지형 및 수치**: 길이 `14 m`(`z ∈ [-7, +7]`), 유효 보행 폭 `2.6 m`(`x ∈ [-1.30, +1.30]`), 평탄 석판 `y = 0`, 양측 높이 `0.88 m` 풍화 돌 난간(`x = ±1.45 m`), 늦오후 흐린 호박빛 사광. → 소유자: [석교 브리프](../../../body/brief/sets/stone-bridge.md).
3. **산적 5인의 개별 역할·무장·기질**: 창잡이 두목(2.1 m 창), 철퇴잡이(중량 철퇴), 도검잡이(팔션), 도끼잡이(손도끼+버클러), 단검잡이(론델 단검)로 확정. → 소유자: 각 [인물 브리프](../../../body/brief/cast/brigand-spear.md) 및 [병기·갑옷 브리프](../../../body/brief/props/weapons-and-harness.md).
4. **전투 5막 전개 및 잠정 시간 배분(`52 s`)**: 대치(`10 s`) → 팔션 편향·폼멜 반격(#1, `10 s`) → 하프소딩 창 제압·철퇴 충격 회복·밀어붙이기(#2, `14 s`) → 창 하방 제압·사각 진입(#3, `10 s`) → 전진 압박 및 단검·도끼 패주(`8 s`). → 소유자: [대본](../../../body/screenplay/narrow-bridge/010-stone-bridge.md).
5. **카메라 구도와 편집 세부**: 결정적 구간 선행 검증 및 전체 3D 연출 단계에서 감독이 최종 확정한다([의뢰서](../../../instructions/commission.md)). → 소유자: 추후 3D 연출·컴포지션 단계.

### 미결 사항 (열린 검증 항목) {#open-items}

- 서사·브리프 단계에서 사용자에게 추가 질문이 필요한 창작 충돌은 없다.
- 단, 물리 구현 계층의 5개 수치(하프소딩 왼손 검신 파지 정렬, 팔션 편향 접촉 프레임 각도, 둔기 충격 `balanceRecovery` 진폭, 쓰러진 3인·낙하 무기의 난간/보행 비간섭 간격, `30 fps` 실측 실행 시간)는 [갑옷전·협로 조사](../../../research/combat/harnischfechten-chokepoint.md#open-verification-targets)에 미검증 항목으로 명시하였으며, 구성 전 탐색 및 결정적 구간 3D 캡처 검증에서 확정한다.

## 요구사항 소유권 매트릭스 {#ownership-matrix}

| 요구사항 영역 | 구체적 실패 위험 | 관객 영향 | 최소 검증 단위 | 계약·기록 소유자 |
| --- | --- | --- | --- | --- |
| 협로 공간 가독성 | 폭이 너무 넓어 5명이 동시에 둘러싸거나, 반대로 너무 좁아 메쉬가 겹침 | 1 대 5 승리의 전술적 설득력 붕괴 | [석교 브리프](../../../body/brief/sets/stone-bridge.md), 대본 전 섹션 | [대본 계약](../screenplay.md#chokepoint-legibility), [석교 브리프](../../../body/brief/sets/stone-bridge.md) |
| 판금 편향 vs 둔기·틈새 대비 | 베기가 갑옷을 뚫거나, 기사가 철퇴를 맞아도 미동 없는 초인처럼 보임 | 역사 고증 붕괴 및 전투 긴장 상실 | 대본 `#s020-glancing-cut`, `#s030-spear-and-mace` | [대본 계약](../screenplay.md#plate-vs-threats), [갑옷전 조사](../../../research/combat/harnischfechten-chokepoint.md#deflection-and-threats) |
| 무대사 시각 인과성 | 대사 없이 인물 의도·반응·사기 붕괴 동기가 끊김 | 상황 오독 또는 단조로운 난투화 | 대본 각 비트(`#s010-b010`~`#s010-b190`) | [대본 계약](../screenplay.md#silent-causality), [언어 계약](../../language/principles/screenplay.md) |
| 한국어 동작 문체 일관성 | 내면 독백·추상 심리 라벨·영문 직역투·중복 설명 혼입 | 3D 연출자 오해 및 시각 대본 밀도 저하 | 대본 전체 | [언어 계약](../../language/principles/screenplay.md) |
| 소품 파지·소유권 추적 | 하프소딩 전환이나 쓰러짐 이후 무기 위치·손 그립이 모호함 | 공중 부유 무기·파지 이탈 유발 | [병기·갑옷 브리프](../../../body/brief/props/weapons-and-harness.md), 대본 전 비트 | [병기·갑옷 브리프](../../../body/brief/props/weapons-and-harness.md), [대본 계약](../screenplay.md#custody-and-continuity) |
| `45~60 s` 시간 예산 | 동작 밀도 과다로 `60 s` 초과하거나 공백 과다로 `45 s` 미만 | 납품 프로파일 위반 및 전투 리듬 붕괴 | 대본 전체 및 섹션별 시간 합산 | [대본 계약](../screenplay.md#duration-and-silence) |

## 점검 범위 및 부재 확인(Negatives) {#inspected-negatives}

- **점검 범위**: `PROJECT.md`, `docs/instructions/commission.md`, `docs/research/index.md`, `docs/research/combat/harnischfechten-chokepoint.md`, `docs/body/brief/**`(장소 1, 인물 6, 병기·갑옷 1), `docs/body/screenplay/narrow-bridge/010-stone-bridge.md`.
- **검토한 부재 위험 및 기존 소유자**:
  1. **대사·화자 언어 변이 위험**: 본 작품은 전면 무대사 시각 극영화이므로 화자 방언·경어법·대화 수익성(`speaker plausibility`, `speech yield`)을 위한 별도 대화 계약이 불필요하다. 무대사 원칙과 동작 서술 규범은 [언어 계약](../../language/principles/screenplay.md)이 소유한다.
  2. **자막·화면 텍스트·내레이션 위험**: 화면 텍스트·내레이션·오프스크린 보이스오버를 일절 사용하지 않는다. 무대사 순수 시각 서사 제한은 [대본 계약](../screenplay.md#duration-and-silence)이 소유한다.
  3. **복수 장면·시간 도약 위험**: 단일 연속 공간·단일 연속 시간(`010-stone-bridge.md`, `~52 s`)이므로 장면 전환·회상·병렬 편집 계약이 필요하지 않다. 시간 연속성은 공유 대본 원칙(`performance timing`)과 [대본 계약](../screenplay.md#duration-and-silence)이 소유한다.
  4. **유동 의복(망토) 시뮬레이션 위험**: 판자형 망토 금지 조건에 따라 기사와 산적 전원에게 길게 펄럭이는 망토를 배제하고, 몸에 밀착된 아밍 더블릿·겜베슨·튜닉·조끼·두건만 사용한다. 해당 복식 제약은 각 인물 브리프와 [병기·갑옷 브리프](../../../body/brief/props/weapons-and-harness.md)가 소유한다.
  5. **실존 인물·실제 사건 각색 위험**: 15세기 후기 유럽의 역사적 갑옷·병기·검술 고증을 따르는 창작 단편이며 특정 실존 인물·전투 기록을 각색하지 않는다. 역사 물성·기술 근거는 [갑옷전·협로 조사](../../../research/combat/harnischfechten-chokepoint.md)가 소유한다.
