# 호그와트 도서관 쇼츠

원작을 모르는 관객도 두 성인 동료가 서로의 마음을 처음 받아들이는 순간을 읽을 수 있는 약 60초의 한국어 쇼츠다. 늦은 도서관에서 업무의 단정한 리듬이 둘만의 조용한 시간으로 옮아간다.

## 의뢰 범위

완료된 기획·연구·대본([〈밤의 여백〉](docs/body/screenplay/night-margin/010-hogwarts-library.md))을 바탕으로 무성 3D 폴리곤 맨(Polygon Man) 영상 `night-margin` (1280×720, 30 fps, 60초, 6비트)을 제작한다.

- **기획·대본·연구**: [Evidence 설정](evidence.config.ts)에서 `"complete"` 상태를 유지하며 기존 서사 문서와 링크를 보존한다.
- **개발 및 렌더링**: `src/` 엔티티(드레이코, 로완, 연금술 필사본 상자, 호그와트 도서관 세트), 동작 법칙(`src/laws/`), 씬·필름 합성(`src/composition/`), 단위 테스트(`test/`), 그리고 `development` Evidence 단계(`entities`, `behaviors`, `composition`)를 구현·검증한다.
- **출연자 표현**: `@automovie/human` 정규 폴리곤 맨(Polygon Man)만 사용하며 실사 Human/F1 경로는 사용하지 않는다.

## 집필 경로

사용자가 2026-12-03 재개 메시지에서 지정한 [Short 경로](../../../.agents/skills/story/workflow/short.md)를 따라 완료된 기획·연구·대본을 제작 입력으로 삼는다. [의뢰 조건](docs/instructions/commission.md)과 [요건 점검](docs/contracts/work/discovery/results.md)이 모든 6개 비트의 기준이다.

## 권한과 실행 조건

사용자와 프로듀서가 전제, 사건 순서, 분위기, 무성 3D 폴리곤 맨 연출 지침 및 최종 영상 제출 범위를 정했다. 감독은 `bench-malfoy` 제작 폴더 내부에서만 작업하며, `pnpm run lint`, `pnpm run evidence`, `pnpm test`, `pnpm run capture`, 그리고 최종 `pnpm run render`를 통해 품질을 검증한다. 루트 저장소나 다른 쇼츠 폴더는 변경하지 않으며 커밋과 푸시는 수행하지 않는다.
