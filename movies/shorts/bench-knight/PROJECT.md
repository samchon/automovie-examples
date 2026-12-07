# 통행료

## 의뢰

- 한국어 극영화 단편, 약 60초 (`toll`, `1280 × 720`, `30 fps`, 무대사 7비트 구성 + 비트 2 화면 번역 자막).
- 1410년 무렵 몽스니를 넘어 수사로 향하는 길, 노발레사 인근의 가상 소로. 당시의 물성과 몸의 부담 속에서 약속을 지키는 선택을 보여 준다.
- 서사 원고(조사, 브리프, 대본)는 기존 단편 워크플로에서 완료되어 `evidence.config.ts`에 `"complete"`로 닫혀 있다.
- **전면 3D 직접 렌더링 제작 위임(갱신)**: 기존의 텍스트 전용 제한을 해제하고, `@automovie/human` 표준 폴리곤 맨(Polygon Man) 기반의 3D 프로그램드 퍼포먼스, 세트·소품·카메라·조명 구현, 개발 Evidence 검증(`entities`, `behaviors`, `composition`), `pnpm run lint`, `pnpm run evidence`, `pnpm test`, `pnpm run capture`, 최종 `pnpm run render`(`film.mp4`)까지 전 과정을 제작한다.
- [창작 의뢰와 소스 경계](docs/instructions/commission.md) 및 [발견 결과](docs/contracts/work/discovery/results.md)를 따른다.

## 납품 프로파일

- **전달 방식**: Direct 3D 렌더링 (`film.mp4`, H.264 MP4, sRGB)
- **해상도 및 프레임레이트**: `1280 × 720` (16:9), `30 fps`, 총 `60.0 s` (`1800` 프레임)
- **인물 표현**: `@automovie/human` 정규 폴리곤 맨(Polygon Man) 전용 (`AutoMovieHumanCanonicalBody` + `AutoMovieRenderHumanPolygon`). 사실적 인체 스킨은 사용하지 않는다.
- **사운드 및 자막**: 무대사 시각 서사 중심(무음 직접 3D 영상). 비트 2(접힌 천 아래 쪽지 확인)에서 한국어 화면 번역 자막 `약속대로 이 성모상을 예배당에 맡겨 주십시오.`를 그림을 가리지 않는 하단 안전 영역에 선명하게 표시한다.

## 작업 범위

- 이 단편 폴더(`examples/movies/shorts/bench-knight/**`) 내부 파일만 작성·수정한다. 루트 저장소(`packages/**`, `test/**`, `gallery/**`, `.github/**`) 및 다른 단편 폴더는 수정하지 않는다.
- 닫힌 서사 Evidence(`research`, `brief`, `screenplay`)는 대본 비트를 수정하지 않는 한 재개하지 않는다.
- `src/` 소스 구현과 테스트, 개발 Evidence 답변(`@evidence`), 키프레임 시각 검수 캡처 및 라운드 수정을 거쳐 프로듀서 확인 후 최종 렌더링으로 인도한다.
- Git 커밋·푸시 및 임시·로그 파일 생성을 금지한다.

## 납품과 판정

- [대본의 인수 기록](docs/acceptance/toll.md)에 원고 인수 기록을 보존한다.
- 개발·시각 검수 결과는 캡처 키프레임과 테스트·린트·Evidence 실행 결과로 검증한다.
