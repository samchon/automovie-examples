# 북산 고교 농구부 연습 경기

## 납품 범위

같은 브리프를 공유하는 독립 한국어 단편 두 편을 무성 직접 3D 영상(`film.mp4`)으로 납품한다.

- **《한 발》 (`one-step`)**: `15.0s` (30 fps, 450 프레임). 제작자 선택안 ②(Full-Tension `0.0–11.5s` 논스톱 마지막 공격 + `11.5–15.0s` 림 밑 폭발 엔딩)를 적용해 정적 도입 없는 실시간 `10.0 -> 0.3` 핑거롤 투구 -> `0.0` 백보드 붉은 LED 종료 버저 -> `60–59` 득점과 림 밑 근접 하이파이브(`13.3–13.6s`)를 그린다. [원고](docs/body/screenplay/one-step/010-gym.md), [인수 기록](docs/acceptance/one-step.md)
- **《여기 있어》 (`right-here`)**: `66.0s` (30 fps, 1980 프레임). 군더더기 없는 5막 구성으로 앞선 턴오버·속공 실점(`0:52 -> 0:38`, `56–57 -> 56–59`), 12초 사이드라인 벤치 호흡·공간 합의(`0:38` 정지), 공격 리바운드 풋백(`58–59`, `0:30`) 및 정석 박스아웃 수비(`0:28 -> 0:21`), 이타적 추가 패스(`0:21 -> 0:16`)와 미야기의 클러치 스틸(`11.2 -> 8.5 -> 6.2`)을 거쳐 결정적 마지막 공격(`6.2 -> 0.3 -> 0.0 -> 60–59`)과 림 밑 하이파이브에 이른다. [원고](docs/body/screenplay/right-here/010-gym.md), [인수 기록](docs/acceptance/right-here.md)

이 설정은 제작자(Commissioning User)의 사전 승인에 따라 기존의 각본 단독·`ttsc` 금지·편당 3라운드 보정 상한·각본 고정 제약을 모두 해제하고, 무성 3D 가독성과 농구 액션 밀도를 극대화하는 상류 각본·`PROJECT.md` 개정을 반영한다. 이미 닫힌 서사 Evidence 단계(`research`, `brief`, `screenplay`)는 `"complete"` 상태로 유지하며, 개발 Evidence 단계(`entities`, `behaviors`, `composition`)와 `lint`, `evidence`, `test`, `capture`, `render` 검증을 수행한다.

## 인물과 표현 (Representation)

- **인물**: 모든 등장인물은 `@automovie/human`의 정규 **폴리곤 맨(Polygon Man)**(`AutoMovieHumanCanonicalBody` + `AutoMovieRenderHumanPolygon`)만 사용한다. 사실적 Human/F1 메시나 피부 표현은 사용하지 않는다.
  - 북산 고교: 흰 유니폼 + 붉은 번호/포인트 (#7 미야기 168cm, #10 붉은 머리 사쿠라기 188cm, 코트 동료 3명, 벤치·감독).
  - 상대 고교: 짙은 남색 유니폼 + 흰 번호/포인트 (#6 볼 수비수, #12 어깨 넓은 도움 수비수, 코트 상대 3명).
- **세트와 소품**: `@automovie/archetypes`(농구 골대, 경기용 농구공, 벤치)와 절차적 Three.js 코트·체육관·전광판·백보드 붉은 종료 LED 프레임으로 구성한다.
- **모션**: `@automovie/motions`의 설치된 템플릿과 공개 명령(`AutoMovieMotionHumanAuthoring`)으로 동작을 한 번 준비하고 시간으로 샘플링한다.

## 시각 연출과 마무리 (Overview, Look & Finishing)

- **조명·톤**: 낮 시간 고교 체육관의 밝은 상부 자연광·실내 형광등 조명 아래 따뜻한 나무 마루 코트와 고대비 팀 유니폼(흰/붉은색 대 짙은 남색)으로 동선과 수비 발의 이동을 한눈에 읽히게 한다.
- **무성 3D 가독성**: 전광판(`4쿼터 북산 58 6.2 59 상대`, `연습 경기` 표지)은 각 장면의 실제 경기 시계로 카운트다운한다. 마지막 공격에서 `0.3` 투구 직후 공이 공중에 떠 있을 때 **백보드 붉은 LED 테두리 점등**과 전광판 `0.0` 강조로 종료 버저를 시각적으로 분명히 알리고, 그물 통과 직후 `60–59`로 갱신한다.
- **마무리 기준**: 직접 3D 렌더, 기본 sRGB 풀레인지 톤 매핑, 의도적 정지 화면 없는 연속 동작.

## 납품 프로파일 (Delivery Profile)

- **해상도 및 프레임레이트**: `1280 × 720` (16:9, progressive), `30/1 fps` (정수 프레임).
- **상영 시간**: `one-step` `15.0s` (450 frames), `right-here` `66.0s` (1980 frames).
- **컨테이너·코덱·색공간**: H.264 MP4, full-range sRGB (`bt709` primaries/matrix, sRGB transfer), 무성 직접 3D (silent direct 3D).

## 작업 권한과 제약

- 수정 범위는 이 제작 폴더(`examples/movies/shorts/bench-basketball/**`)로 엄격히 제한한다.
- 제작자의 사전 승인에 따라 기존의 3라운드 시각 보정 상한 및 각본 고정 제약은 해제되었으며, 무성 3D 관객 기준으로 모든 결함을 해소할 때까지 검수·개선을 진행한다.
- 닫힌 서사 Evidence 설정(`evidence.config.ts`, `docs/evidence/**`)은 임의 변경하지 않는다. [창작 요구사항](docs/instructions/commission.md)
