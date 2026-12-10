# 중갑 기사 대 산적 다섯 (bench-knight)

## 의뢰

- 한국어 무대사 극영화 단편(Direct 3D 렌더링, `1280 × 720`, `30 fps`, 약 `45~60초`).
- **핵심 소재**: 완전 관절식 판금 갑옷(15세기 후기 플레이트 하니스)을 착용한 중세 기사가 산적 5명과 맞서 싸우는 실전 중심의 고증 전투 단편.
- **고증 및 실전성 원칙**: 중갑옷의 실제 무게 배분과 기동성, 날붙이 베기가 강철판에 미끄러지는 물성, 타격·관절 틈새·중심 무너뜨리기·하프소딩(half-swording)·폼멜·체중 싣기·그래플링(Harnischfechten), 좁은 지형(교량·협로·폐허 아치 등)을 이용한 수적 열세 극복, 산적 5명의 무장(곤봉·창·단검·팔션 등)과 망설임·측면 포위 시도·2~3명 무력화 이후 사기 붕괴까지 철저한 역사·HEMA 조사에 근거해 구축한다.
- **정규 단편 경로(Short route)**: 이전 `toll` 모듈은 전면 폐기하였으며, 조사(`research`) → 브리프(`brief`) → 대본(`screenplay`) → 서사 Evidence(`research`/`brief`/`screenplay` 검증 후 `"complete"` 닫기) → 독립 서사 검토 및 대본 인수 → 결정적 구간(first programming assignment) 선행 검증 → 전체 3D 필름 구현 → 개발 Evidence(`entities`/`behaviors`/`composition`) → 최종 비차단 `film.mp4` 렌더링 → 독립 영상 검토 및 인수 기록까지 정규 워크플로를 처음부터 끝까지 완수한다.

## 납품 프로파일

- **전달 방식**: Direct 3D 렌더링 (`media/automovie/<slug>/videos/film.mp4`, H.264 MP4, sRGB, `status: "completed"`, `hasBlockingFinding: false`)
- **해상도 및 프레임레이트**: `1280 × 720` (16:9), `30 fps`, 약 `45~60 s`
- **인물 표현**: `@automovie/human` 정규 폴리곤 맨(Polygon Man, `AutoMovieHumanCanonicalBody` + `AutoMovieRenderHumanPolygon`) 기반에 15세기 후기 판금 갑옷 및 산적 복식·무장을 관절·실루엣이 깨끗하게 읽히도록 구현한다.
- **문서·작성 경로**: 한국어 문서·대본. 에이전트 작성 단편 정규 경로(별도 문맥 작가·Evidence 답변자·독립 검토자 사용). 무대사 시각 서사 중심.

## 작업 범위

- 이 단편 폴더(`examples/movies/shorts/bench-knight/**`) 내부 파일만 작성·수정한다. 루트 저장소(`packages/**`, `test/**`, `gallery/**`, `.github/**`) 및 다른 단편 폴더는 절대 수정하지 않는다.
- Git 커밋·푸시 및 저장소 내 임시·로그·스크래치 파일 생성을 금지한다.

## 위임 및 확인된 접수 결정

- **작성 경로**: 정규 단편 경로 (`narrative.mode: "short"`, 별도 문맥의 연구/작가·Evidence 답변자·독립 검토자 투입 승인).
- **제목·슬러그·지형·전투 전개 세부**: 감독과 작가가 역사·HEMA 조사와 `@automovie/motions` 실전 동작 검증에 근거해 결정한다.
- **시각·물리 품질 기준**: 공중 부유 무기/소품, 비접촉 허공 휘두르기, 좀비 A-포즈, 카메라 관통, 붕 뜬 판자형 망토, 차단된 렌더(`film.blocked.mp4`)는 즉시 불합격 처리한다.
