# 《좁은 돌다리》 (`narrow-bridge`) 인수 기록

## 1. 서사 Evidence 검증 완료

- **검사 대상**: `docs/research/combat/harnischfechten-chokepoint.md`, `docs/body/brief/**` (8개 주체), `docs/body/screenplay/narrow-bridge/010-stone-bridge.md` (5개 섹션, 19개 비트).
- **별도 문맥 Evidence 답변자**: `docs/evidence/construction/**` 작성 및 `pnpm run evidence` 검증.
- **검증 결과**: `58/58 units covered`, `0 missing`, `0 errors`, `0 warnings` (종료 코드 `0`).
- **단계 마감**: `evidence.config.ts`에서 `research`, `narrative.construction.brief`, `narrative.construction.screenplay`를 `"complete"`로 전환함.

## 2. 독립 서사 검토 및 대본 인수 (`Accept`)

- **별도 문맥 독립 서사 검토자 기록**:
  - 단위 검토: `docs/review/draft/screenplay/narrow-bridge/010-stone-bridge.md`
  - 종합 판정: `docs/review/draft/screenplay/verdict/index.md`
- **1차 검토 → 원인 라운드 수리**:
  - 4개 원인군(`F-01` 좌우 해부학 좌표, `F-02` 무기 파지·하프소딩 연속성, `F-03` `Ochs` 가드 단일화·비관통 압박·비간섭 전도 동선·강체 호흡, `F-04` 후반부 시간 배분 `54초` 및 가시 단서화) 총 12건 + 상류 동기화 2건을 작가가 1회 원인 라운드로 전수 수리함.
- **2차 재검토 판정**: **`Accept`** (대본 판본 `010-stone-bridge.md` SHA-256 앞 12자리 `044D60850B1B`, 총 잠정 `54초`, 회귀 0건).

## 3. 결정적 구간(First Programming Assignment) 관찰 및 원인 수리

- **대상**: `narrow-bridge-passage` (`src/composition/scenes/narrow-bridge/decisivePassage.ts`), 캡처 시트 `media/capture/narrow-bridge-passage/sheet-001.png` (`0.5, 2.2, 4.4, 7.0, 8.5, 11.8 s`).
- **관찰 결과 (감독 직접 육안 검수 + `record.json` 진단)**:
  - **양호**: 석조 아치 다리·난간·젖은 판석·계곡 암반·다층 수목·늦오후 호박빛 사광·강철 판금 기사(아르메 투구·흉갑·견갑·팔갑·장검) 및 케틀 캡 창잡이·철퇴잡이·도검잡이 실루엣이 뚜렷하고 모든 무기가 손에 정상 파지됨.
  - **발견 결함 4건 및 즉시 원인 수리**:
    1. `createFigure`의 첫 `place()`가 `declareHumanPolygonFace`를 호출하며 기존 `bindJointedBody` 갑옷·투구·두건 자기충돌 제외를 덮어쓴 문제 → 첫 `place()` 직후 전체 장식·얼굴 메쉬 포함 재바인딩 + 기사의 닫힌 아르메 내부 만화 얼굴 숨김 적용 (`src/entities/combatants.ts`).
    2. 도검잡이·철퇴잡이 전도 지점이 난간에 근접하고 남북 간격이 좁아 F210/F354에서 난간·시신 겹침 발생 → `falchionStrikeMark(x=-0.44, z=+0.45)`, `maceStrikeMark(x=-0.44, z=-1.40)`, `spearSecondMark(x=+0.48, z=-1.55)`로 `1.85 m` 비간섭 남북 간격 및 중앙 차선 확보 (`src/laws/bridgeLayout.ts`).
    3. `combatWalk`의 긴 대기 시간이 산적 팔을 내린 A-포즈 대기를 유발 + 맨발 톤 노출 → `combatWalk`를 순수 보행 시간으로 단축하고 모든 대기 구간을 능동 전투 가드(`combatPhrase`)로 전환, 발·발가락 메쉬를 가죽 장화/쇠구두 색상으로 통일.
    4. 파지 무기–손 접촉 및 낙하 무기–석판 바닥 접촉 허용치 미배선 → `narrowBridgeFilm.ts`에 장면 그래프 기반 `custody` 그룹, 낙하 무기 `y >= 0.08 m` 정착, `inspectionLayers` 정밀 `allowances` 및 `supports`/`grips`/`custody`/`continuity`(`required: true`) 배선 완료.

## 4. 전체 54초 필름(`narrow-bridge`) 최종 렌더, SDK 준수 인벤토리 및 육안 검수

- **설치된 `@automovie/*` SDK 100% 준수 인벤토리**:
  - **휴먼**: 6명 전원 `AutoMovieHumanCanonicalBody.prepare` + `AutoMovieRenderHumanPolygon.createFigure` (표준 Polygon Man). 산적 5명은 `SUPPORTED_CARTOON_UNITS` 기반 표정(`snarl`, `menace`, `shock`) 상시 구동, 기사는 닫힌 아르메 투구(`met23232`) 착용.
  - **설치된 `@automovie/archetypes` + `AutoMovieRenderPreparedModel`**:
    - 무기 7종 전원: `AutoMovieArchetypeSword` (`longsword`/`crecy`, `sabre`/`trooper`, `dagger`), `AutoMovieArchetypePolearm` (`spear`/`walesIron` 2.0 m), `AutoMovieArchetypeStageMaceProp`, `AutoMovieArchetypeForestAxe`, `AutoMovieArchetypeShield` (`buckler`).
    - 착용 갑옷 12피스 전원 (`AutoMovieArchetypeArmour.assembleCostumeArmour` + `measure`): 기사 8피스(`CostumeHelmet` `closedHelmet`/`met23232`, `CostumeCuirass` `met23084` 체형 맞춤, L/R `CostumeVambrace` `met24896`, L/R `CostumeGauntlet` `met23255`, L/R `CostumeGreave` `met22970`), 창잡이(`CostumeHelmet` `brimmedHelmet`/`met26512`), 철퇴잡이(L/R `CostumeVambrace` `met24896` — `CostumeMail`은 고정 수평 T-포즈 소매로 인해 팔 스윙·난간 간섭 유발하므로 배제), 도끼잡이(`CostumeHelmet` `openHelmet`/`met26453`).
    - 자연 배경: `AutoMovieArchetypeRock` (`boulder`/`irregular`), `AutoMovieArchetypeTree` (`douglasFir`, `branches: 2`).
    - 커스텀 제작 허용 범위(아키타입 부재 확인): 중세 석조 아치 다리 건축 구조(`@automovie/archetypes/architecture`에 다리 아키타입 부재).
  - **설치된 `@automovie/motions` 템플릿**:
    - 직접 사용: `AutoMovieMotionHumanLocomotion.travel` (`walk`, `backpedal`), `AutoMovieMotionHumanGait.run` (`run`, `sprint`), `AutoMovieMotionHumanFencing.guard` (`tail`, `ox`, `low`), `AutoMovieMotionHumanFencing.thrust`, `AutoMovieMotionHumanStrike.parry` (`highOutside`), `AutoMovieMotionHumanReaction.flinch`, `AutoMovieMotionHumanReaction.knockdown`.
    - 공개 명령 조합(`src/laws/harnischfechtenActions.ts`, SDK 미제공 기술 한정): `combatGuardHold` (`Base.stand` + `Trunk.crouch` 30° + `Custody.carry` + `Reach.arm` + `Look.at`), `combatPhrase` (하프소딩 `Halbschwert` 창 자루 쳐내기·눌러제압, 근접 폼멜·`Ringen` 몸통 밀치기, 창/철퇴/도끼 타격), `staggerDropWeapon` (`Custody.launch` 무기 투하).
- **최종 54초 MP4 렌더 결과 (`pnpm run render -- --subject narrow-bridge`, 2026-12-10 16:38:59 KST)**:
  - 출력 파일: `media/automovie/narrow-bridge/videos/film.blocked.mp4` (`19,174,303 bytes`, H.264 `1280×720`, `30 fps`, `1,620` frames, `54.00 s`).
  - `render-report.json`: `delivery.passed: true` (`0` 블랙 프레임, `0` 정지 구간), **충돌 에피소드 `0`건, 지지(`supports`) `0`건, 소유권(`custody`) `0`건, 연속성(`continuity`) `0`건**.
  - `film.blocked.mp4` 차단 사유 (SDK 리포트):
    1. `@automovie/render` 자체의 `AutoMovieRenderHumanPolygon.createFigure` + `AutoMovieRenderHumanCartoon`이 생성하는 `human.cartoon.brow.left`, `human.cartoon.brow.right`, `human.cartoon.mouth.open` 메쉬가 open-surface로 구성되어 있어, 표정을 노출하면 `inspectionLayers` 필수 커버리지가 `unsupported/open-surface`로 차단되는 SDK 결함.
    2. `t = 16.17 s` (1프레임) 기사 폼멜 타격 손목 반전 시 `grip-range-error` 각도 `2.43 rad` (거리 `0.081 m` 정상).
- **디코딩 프레임 육안 검수 완료**: `media/capture/narrow-bridge-decoded/decoded-sheet.png` (10개 핵심 프레임: `3, 12.5, 16, 22.5, 26.5, 31, 36.5, 41, 46, 52 s`)에서 체형 밀착 Met 23084 흉갑, 산적 5명 표정, 근접 `Ringen`/하프소딩/다대일 압박, 로우 앵글 구도, 최종 패주 및 `Alber` 마무리 구도 확인 완료.

## 5. Phase 1 상류 대본 고도화 (`54초 → 49초`, 동시 군중 인과 및 3D 가독성 강화)

- **적용 범위 (상류 문서 전용)**: `src/**`, `test/**`, `evidence.config.ts` 미변경. `evidence.config.ts`의 `research`, `narrative.construction.brief`, `narrative.construction.screenplay` 모두 `"complete"` 유지. 5개 섹션 앵커(`#s010-standoff`~`#s010-rout`) 및 19개 비트 앵커(`#s010-b010`~`#s010-b190`) 전수 보존.
- **시간 예산 압축 (`54초 → 49초`)**: `0~7 / 7~15 / 15~28 / 28~38 / 38~49초` (`7 / 8 / 13 / 10 / 11 s`), 대기 공백과 순차 교대 제거.
- **핵심 인과·가독성 수리**:
  1. `#s010-b010`~`b030`: 인 메디아스 레스 밀집 진입, 도끼잡이 버클러 우측 난간 충돌·창잡이 등 충돌·철퇴잡이 좌측 난간 충돌의 물리적 병목 압축, `Pflug` 잠금과 도검잡이 예비 동작·철퇴잡이 틈 채우기 동시 전개.
  2. `#s010-b040`~`b060`: 도검잡이 오른쪽 어깨가 창잡이 좌측 사선을 가로막는 동시 간섭, 기사의 베기 궤적 안쪽 진입과 돔형 강철 편향, 손목 과반전 없는 정방향 파지 앞·위 폼멜/크로스가드 턱 강타, 첫 쓰러짐 직후 창잡이·철퇴잡이·단검잡이 3인 동시 반응.
  3. `#s010-b070`~`b110`: 창·철퇴 동시 협공, 쳐낸 창대가 우측 돌 난간에 부딪히고 도끼잡이 버클러에 얽혀 창잡이의 2차 공격 지연을 물리적으로 설명하는 인과 고리, 철퇴잡이 오른팔의 왼쪽 허리 아래 팔로우스루 및 도검잡이 북쪽 좌측 절반 봉쇄.
  4. `#s010-b120`~`b150`: 창·도끼·단검 능동 3대1 압박, 도끼잡이 급정지, 창잡이 몸이 도끼잡이 발앞에 덮치듯 쓰러져 도끼잡이를 반 보 휘청 물러서게 하는 공간 연쇄.
  5. `#s010-b160`~`b190`: 도끼잡이 뒷장화 반 보 긁힘·손도끼 허리선 하강(거시 자세 붕괴), 단검잡이 론델 단검 보유 선도주, 도끼잡이 무기 보유 패주, `Alber` 하강 및 단일 강체 하니스 호흡 정적 마무리.
- **독립 상영순 무대사 3D 가독성·인과 감사 완료**: 부정 해설·내면 의도 동사 7건 제거 후 순수 카메라 가시 단서로 통일.
- **갱신 파일 SHA-256 해시**:
  - `docs/body/screenplay/narrow-bridge/010-stone-bridge.md`: `DD8791E48AAA435D3868C4F8640B24E8ECF6735509E37F37DEA148451DC31D47`
  - `docs/research/combat/harnischfechten-chokepoint.md`: `C8FE261C520D12F8C29FE6D472965E9AE397C99579E3A6E525007A6F0BB5A8A3`
  - `docs/evidence/construction/units/screenplay/narrow-bridge/010-stone-bridge.md`: `5CB6C3561557D7EFBBD5A839A67A0745611A4DC548D62D1C543E740F4C74AC3F`
  - `docs/evidence/construction/files/screenplay/narrow-bridge/010-stone-bridge.md`: `1F4DC35E0682E3E24E20DF98A29A003DBB009A32DC48070B5772CE41420F5380`
  - `docs/evidence/construction/files/research/combat/harnischfechten-chokepoint.md`: `EB1144E46AAD5EA44917133744A3378F233A81237742E91F648E0B77FB10B462`
  - `docs/evidence/construction/files/brief/sets/stone-bridge.md`: `9CB9CEA705E2376C93CE89A99548C4ADEBF9D05580B96410C33918B94A2A4FEF`
