# 대본 인계 기록

## 검증 방식

의뢰의 산출 단위는 한국어 대본과 그 작업에 필요한 문서 및 검증 설정이다. 완성된 브리프, 대본, 연구의 문서 검사에는 설치된 `@automovie/evidence`의 Short 구성과 `@wrtnlabs/evidence`의 네이티브 `EvidenceChecker.evaluate`를 사용했다. 첫 실행은 계획을 메모리에서 구성했고, 설정 저장 뒤에는 Node 22에서 [기존 Evidence 설정](../../evidence.config.ts)을 메모리로 읽었다. 검사 프로세스에 파일 읽기 권한만 주고 자식 프로세스를 비활성화했다. 가독성과 자연스러움은 별도 독립 읽기와 감독 읽기에서 판단한다.

## Evidence 판본과 결과

2026-12-03에 브리프·대본·연구 단계를 함께 활성화해 전체 보고서를 확인했다. 독립 답변자가 네 브리프의 H2 여덟 곳, 대본의 H2 두 곳과 장면 전체, 연구 세 편을 근거 기록과 대조했다. 사용자 요건과 작품 및 언어 계약을 포함했다. 대본 의뢰 범위에 맞춰 소스와 테스트 검사 항목은 메모리 계획과 저장한 설정에서 비활성화했다.

사용자의 후속 지시에 따라 `evidence.config.ts`에 Short 경로를 저장했다. 활성 설정은 `narrative.construction.brief`, `narrative.construction.screenplay`, 별도의 `research`를 각각 `"evidence"`로 선택하고 작품 선택 계약을 대본 전체에 적용했다. 활성 설정의 SHA-256은 `55c6d33a8417db454390cc1443c5b3dabb9d35374441ecd0b74978695d5554c8`이다. 이 실제 파일에서 만든 네이티브 계획의 활성 클레임과 보고 범위는 첫 메모리 계획과 정확히 일치했다. 본문, 연구, 지침, 계약, 작성된 Evidence 답변을 포함한 23개 파일의 해시도 대조했다. 아래 집계는 두 활성 실행에서 같았다.

| 검사 집계 | 결과 |
| --- | --- |
| 활성 클레임 | 14/14 |
| 활성 의무 | 24/24, 미완료 0 |
| 응답 단위 | 47/47, 누락 0 |
| 진단 | 오류 0, 경고 0 |

검사한 본문과 연구의 SHA-256은 다음과 같다.

```text
c54f6091c75ceb5b0d0885db624e7a0779a3d1aa526ba9880c9299e1e3e1c53e docs/body/brief/cast/draco-malfoy.md
351d8c025753ceee267b48cef69ce0d0060bcc3ae0c3b403953f0bb01106dd64 docs/body/brief/cast/rowan-reed.md
f8877e0f6cd53ae8f43fbb41e963ecd3f87e85ce23f89cf5ba5741c31435a11f docs/body/brief/props/alchemical-manuscript.md
381d4f96fe8801e76886995c09f020509a8f8b6dce5f37f9b92a1005b4f08089 docs/body/brief/sets/hogwarts-library.md
de17237995eee2c9507f2422b34aacf15fcfdb5364df12494e808d9377755f9a docs/body/screenplay/night-margin/010-hogwarts-library.md
afa31d65d7e4ff9ae3e3d4c98323df4ef08ff50ca4e75426429a402db52e84e1 docs/research/conservation/manuscript-handling.md
40395f3a25abbef0fda5bfd1ca586c4013d770fd6bc264812bd70fd6e41868d5 docs/research/film/quiet-blocking.md
b8e3275ef446ebfbd35e1cfceb1aa5316361ad822c8d5a7e862bcd001389d44f docs/research/index.md
b8fc56d1580a1a054828d7b89e5a1e8f8bf7ebd9c0225203bfe3fc3aa83484e4 docs/research/world/hogwarts.md
```

실제 활성 설정 검사를 기록한 뒤 동일한 파일에서 `brief`, `screenplay`, `research`를 각각 `"disabled"`로 설정했다. 닫힌 설정의 SHA-256은 `55be8d9948f329a3f49d9566c388933682cd9fa3b130bdf9efcc4d4cb02c49ae`이다. 현재 설정만 메모리로 읽은 닫힘 확인에서 활성 클레임, 의무, 응답 단위, 진단이 각각 0이었다. 23개 파일의 해시가 다시 일치했다.

독립 검토자는 실제 설정의 활성 검사와 닫힘 확인이 끝난 뒤 주석을 가린 대본을 처음 열었다고 보고했다. 최초 읽기에서 위 대본 해시의 일치를 확인했다.

## 감독의 대본 읽기

[〈밤의 여백〉](../body/screenplay/night-margin/010-hogwarts-library.md)은 늦은 도서관을 벗어날 채비를 한 드레이코에서 출발한다. 독립된 두 성인 동료라는 점은 같은 배지와 서로의 존댓말로 세운다. 로언이 닫힌 상자를 드레이코 앞에 내려놓고 손을 거둔다. 드레이코가 물건을 받아 실제로 출구 쪽으로 두 걸음 간 뒤에도 로언은 인계대에 남는다. 그 자리에서 권유가 나오므로 열린 문과 빈 통로가 계속 드레이코의 선택을 보여 준다.

드레이코가 먼저 창가에 가 앉은 뒤, 옆의 빈자리와 로언에게 옮겨가는 눈길이 다음 방문을 묻는 말과 이어진다. 로언은 그 말을 듣고 응답한 뒤에야 빈자리로 간다. 마지막에는 두 얼굴을 같은 화면에 두고 드레이코의 작은 미소 뒤에도 바람 소리를 유지한다.

| 구간 | 집필 추정 | 화면에서 차지하는 동작 |
| --- | ---: | --- |
| 00:00–00:06 | 6초 | 입장, 인계대에 멈춤, 상자와 시선 |
| 00:06–00:21 | 15초 | 상자를 닫아 양손으로 옮김, 짧은 확인과 감사, 드레이코가 받아 듦 |
| 00:21–00:29 | 8초 | 출구 쪽 두 걸음, 창가를 보는 로언과 권유 |
| 00:29–00:39 | 10초 | 멈춤, 열린 문을 봄, 방향을 틀어 상자를 놓고 착석 |
| 00:39–00:47 | 8초 | 빈자리와 로언을 봄, 사적인 질문, 답을 기다림 |
| 00:47–01:00 | 13초 | 로언의 응답과 이동, 착석, 두 얼굴을 함께 보는 약 6초 |

여섯 구간은 00:00부터 01:00까지 연속한다. 시간은 동시 동작을 겹쳐 세지 않은 집필 견적이다. [문헌 취급 연구](../research/conservation/manuscript-handling.md#transfer)는 상판이 상자의 무게를 받는 동안 양쪽 홈을 잡고 수평으로 옮기는 동작을 뒷받침한다. [인물 배치 연구](../research/film/quiet-blocking.md#staging-application)는 인계대와 창가 사이에서 서로를 보는 순서를 뒷받침한다. 실연에서 미세한 표정의 판독, 마지막 침묵의 체감 길이와 배우 보폭은 관찰하지 않았다.

## 독립 검토와 인계 판정

별도 문맥의 검토자가 대본 두 구획을 모두 주석 없이 읽고 첫 반응을 저장했다. 이어 브리프 네 편의 여덟 구획을 읽어 각 첫 반응을 저장한 뒤, 의뢰와 연구, 계약을 열어 대조했다. 검토자는 인계가 완전히 끝나고 권유가 나오며 드레이코가 남기로 하고 사적인 뜻을 먼저 내보인 뒤 로언이 응답하는 순서를 첫 읽기에서 분명히 따라갔다. 두 층 모두 통과 판정을 받았다. [대본 검토 판정](../review/draft/screenplay/verdict/index.md), [브리프 검토 판정](../review/draft/brief/verdict/index.md)

검토자는 손가락을 가리키는 지문이 반복돼 처음에는 무겁게 읽힌다고 적었다. 같은 잡기를 이어가는 인계와 창가에서 손을 펴는 변화를 전달한다는 점을 확인하고, 인계를 막는 결함으로 판정하지 않았다. 마지막 13초 중 약 7초에는 로언의 말, 이동, 착석과 표정이 들어간다. 본문의 출구 방향 두 걸음과 통로 옆 창가의 배치로 짧은 이동은 성립한다. 실제 보폭과 두 얼굴에 머무는 6초의 체감은 실연 조건에 남는다.

감독은 검증과 독립 읽기가 이루어진 위 SHA-256의 〈밤의 여백〉 개정본을 한국어 대본 납품본으로 인계한다.

## 인계 문서 링크 정리

2026-12-03에 브리프 판정 `docs/review/draft/brief/verdict/index.md`에서 대본 판정 링크 두 곳을, 대본 판정 `docs/review/draft/screenplay/verdict/index.md`에서 브리프 판정 링크 한 곳을 제거했다. 두 판정은 이 인계 기록의 기존 링크에서 각각 열 수 있다.

세계관 연구의 드레이코·도서관 브리프 링크 두 곳, 인물 배치 연구의 도서관 브리프 링크 한 곳, 문헌 취급 연구의 필사본·로언 브리프 링크 네 곳을 제거했다. 연구의 사실 문장과 적용 근거, 외부 출처, 작품 계약 및 브리프에서 연구를 인용하는 링크를 그대로 두었다.

| 연구 문서 | 정리 전 SHA-256 | 정리 후 SHA-256 |
| --- | --- | --- |
| `docs/research/world/hogwarts.md` | `b8fc56d1580a1a054828d7b89e5a1e8f8bf7ebd9c0225203bfe3fc3aa83484e4` | `f349d5b2d24ad171a40af21fc1eec22774c5242d99c4cf8113def891a13591eb` |
| `docs/research/film/quiet-blocking.md` | `40395f3a25abbef0fda5bfd1ca586c4013d770fd6bc264812bd70fd6e41868d5` | `7ae870448b0994350cd6b435c9f41eeee315b92e8bbf5de001e26c84b4e2b205` |
| `docs/research/conservation/manuscript-handling.md` | `afa31d65d7e4ff9ae3e3d4c98323df4ef08ff50ca4e75426429a402db52e84e1` | `421c8dc17571657c4b526a335d691af1c1023ebd1fa74aa32e8f63bee02d44f6` |

위의 Evidence 결과와 23개 검사 대상의 판본 기록 및 답변은 링크 정리 전 검사를 가리킨다. 링크 정리 뒤에는 `PROJECT.md`와 검토 기록을 포함한 `docs/`의 Markdown 문서 32개에서 상대 링크 202개의 대상 파일과 지정된 앵커를 읽기 전용으로 확인했다. 끊긴 링크와 문서 간 순환은 각각 0건이었다.

## 무성 3D 제작 상류 교정 기록 (2026-12-10 · 닫힌 단계 유지)

2026-12-10 전면 재제작 착수 시, 무성 3D 폴리곤 맨 쇼츠에서 대사 없이도 6개 비트(도착·업무 종료·떠날 자유와 손짓 권유·머무름의 선택과 자세 이완·빈자리 손바닥 두드림 초대·미소 응답과 나란히 착석)가 오해 없이 읽히고 인체공학적인 인계·운반·착석 치수(인계대 약 0.84 m×0.62 m, 보조 탁자 약 0.68 m, 창가 의자 약 0.46 m, 클램셸 상자 약 0.34×0.085×0.26 m)가 성립하도록 `repair.md#closed-passes` 규칙에 따라 상류 교정을 수행했다.

- **닫힌 Evidence 단계 보존**: `evidence.config.ts`의 `research`, `narrative.construction.brief`, `narrative.construction.screenplay`는 모두 `"complete"` 상태를 유지하고 기존 Evidence 판본 기록을 보존했다.
- **별도 문맥 집필 및 독립 검토**: 별도 문맥 작가가 대본 1편과 브리프 4편을 개정했고, 감독의 상영 순서 전수 읽기와 별도 문맥 독립 검토자의 읽기 전용 검토에서 **PASS** 판정을 받았다(결함 0건, 22개 상대 링크 및 20개 앵커 전수 일치).
- **개정 파일 SHA-256**:

```text
579806919d171a4fae6679b10917aa9598b06c47843b4e31b3d4e8fbff13ef5e docs/body/screenplay/night-margin/010-hogwarts-library.md
cef7891a350c80f2ef408b19e2e94ad83fe84ad9cae92bad999c10d96ae380ae docs/body/brief/cast/draco-malfoy.md
47f8ab16f57fb9c05e20049fbbba8bce3218d40b17cac59c645eb78d4a028332 docs/body/brief/cast/rowan-reed.md
b406dcdf425be38975f8de7023d4288a918ad74ffd6f0dbcdf63d723b986fb4d docs/body/brief/props/alchemical-manuscript.md
e1395a74ca8b969b64edccaadc159cfcc7affe939380b371bc97e90dd1d49af5 docs/body/brief/sets/hogwarts-library.md
```

## Phase 1 상류 대본·브리프 정교화 기록 (2026-12-14 · 닫힌 단계 유지)

2026-12-14 Phase 1 상류 교정에서 무성 3D 폴리곤 맨 연출의 시각적 인과·공간 친밀도·연속 리듬·표정/자세 가독성을 끌어올리기 위해 `repair.md#closed-passes` 규칙에 따라 [〈밤의 여백〉](../body/screenplay/night-margin/010-hogwarts-library.md) 대본과 관련 브리프 3편([호그와트 도서관](../body/brief/sets/hogwarts-library.md#work-and-window), [드레이코 말포이](../body/brief/cast/draco-malfoy.md#reserve), [로언 리드](../body/brief/cast/rowan-reed.md#restraint))을 동기화 개정했다([연금술 필사본](../body/brief/props/alchemical-manuscript.md#handoff) 브리프는 기존 판본과 정합하므로 변경 없음).

- **닫힌 Evidence 단계 보존**: [기존 Evidence 설정](../../evidence.config.ts)의 `research: "complete"`, `narrative.construction.brief: "complete"`, `narrative.construction.screenplay: "complete"` 및 `docs/evidence/**`를 일절 변경하지 않고 보존했다.
- **6대 결함 교정 요약**:
  1. **비트 3(`#s01-b03`) 무성 시네마 인과 보강**: 드레이코가 따뜻한 문빛 가장자리에서 어깨 너머로 자연스럽게 뒤돌아보는 작별의 눈길을 추가해 로언의 온화한 시선과 낮고 부드러운 손바닥 권유를 화면상 직접 확인하도록 연결했다.
  2. **공간 친밀도 및 아키타입 치수 정합**: 인계대–창가 간격을 약 1.8–2.1 m의 아늑한 대화 시선 거리로 조이고(인계대 높이 약 0.91 m, 보조 탁자 약 0.76 m, 창가 의자 좌면 약 0.44 m), 비트 6(`#s01-b06`) 착석 시 신체 접촉 없이 진짜 한 뼘(약 15–18 cm) 어깨 간격과 약 15°–20° 안쪽 상체 기울임을 명시했다.
  3. **직렬 대기·공백 제거 및 연속 리듬(60초 → 52초)**: 동작 중 시작(in-motion), 대사와 반응의 자연스러운 겹침, 비트 5→6 무지연 컷으로 총 52초(약 50–54초 목표)로 압축했다.
  4. **살아 있는 보존 작업 동작**: 로언이 인계대 뒤에서 굳어 서 있지 않고 수리한 가죽 책등 이음부를 살피며 시작하고, 인계 후 반 걸음 물러섬·열린 끝 무게중심 이동·편안한 지켜봄으로 이어지게 했다.
  5. **전 6개 비트 폴리곤 맨 표정·자세 큐 명세**: 6개 비트 모두에 중·근경에서 판독 가능한 미간·눈매·눈 깜빡임·입술·턱선·가슴 호흡·어깨 이완·무게중심 이동을 구체화했다.
  6. **브리프 1:1 최소 동기화 및 앵커 전수 보존**: 대본(`#s01-desk`, `#s01-b01`–`#s01-b06`, `#s01-window`)과 브리프의 기존 제목 앵커 및 한국어 대사 5줄을 모두 원형 그대로 유지했다.

| 비트 | 앵커 | 개정 전 | 개정 후 | 변화 |
| --- | --- | --- | --- | --- |
| 필사본을 찾으러 | `#s01-b01` | 00:00–00:06 (6초) | 00:00–00:06 (6초) | 작업 동작 중 시작·겹치는 입장·표정 이완 |
| 인계 | `#s01-b02` | 00:06–00:20 (14초) | 00:06–00:16 (10초) | -4초 · 매끄러운 인계·즉시 손 뗌·겹치는 끄덕임과 회전 |
| 가려는 사람 | `#s01-b03` | 00:20–00:29 (9초) | 00:16–00:23 (7초) | -2초 · 무게중심 이동·어깨 너머 작별 눈길로 무성 인과 완성 |
| 방향을 바꾸다 | `#s01-b04` | 00:29–00:39 (10초) | 00:23–00:34 (11초) | +1초 · 문빛·달빛 경계 정지·상자 완전 해제·분명한 날숨과 어깨 이완 |
| 다음에 다시 | `#s01-b05` | 00:39–00:47 (8초) | 00:34–00:41 (7초) | -1초 · 상자↔빈자리 대비·두 번의 또렷한 토닥임·지연 없는 컷 |
| 나란히 | `#s01-b06` | 00:47–01:00 (13초) | 00:41–00:52 (11초) | -2초 · 미소·끄덕임(~2초)→달빛 횡단(~3.5초)→15–18 cm·15°–20° 착석(~1.5초)→호흡·미소 유지(~4.5–5초, 겹침 반영) |

- **상영 순서 전수 감사 및 검증**: 대본과 브리프 3편을 무성 3D 상영 순서대로 전수 점검해 메타 지문과 불필요한 손 방향 제약을 다듬었으며, `docs/body/**`·`docs/evidence/**` 상대 링크 및 앵커 무결성(오류 0건)과 `pnpm run evidence` 통과(종료 코드 0)를 확인했다.
- **개정 파일 SHA-256**:

```text
f79c8ad556f0acaa5f0e90efdffd9a704034f3d0337b35ba4b22f9a84fa17a00 docs/body/screenplay/night-margin/010-hogwarts-library.md
452e004d8e3d57434414c61b7da95c8d913a7758faa4949f6535a74e7d9c4cf0 docs/body/brief/sets/hogwarts-library.md
dacecf09cb032b22fb4f5471c15a299267e927e121fa53816f5b704b00433a6e docs/body/brief/cast/draco-malfoy.md
6f1db7f52276b57f8b06027f918dedd458aa62b737fdf6ae2b105a40759283a8 docs/body/brief/cast/rowan-reed.md
b406dcdf425be38975f8de7023d4288a918ad74ffd6f0dbcdf63d723b986fb4d docs/body/brief/props/alchemical-manuscript.md
```
