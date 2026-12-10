# 호그와트 도서관 쇼츠

원작을 모르는 관객도 두 성인 동료가 서로의 마음을 처음 받아들이는 순간을 읽을 수 있는 약 60초의 쇼츠다. 늦은 도서관에서 업무의 단정한 리듬이 둘만의 조용한 시간으로 옮아간다.

## 의뢰 범위 (2026-12-10 전면 재제작 확정)

이전 실패본(`src/`, `test/`, `media/` 일체)을 폐기하고 정규 제작 워크플로우에 따라 처음부터 완전히 새로 제작한다. 무성 3D 폴리곤 맨(Polygon Man) 영상 `night-margin` (1280×720, 30 fps, 약 60초)을 최고 수준의 연출·동작·조명·카메라로 완성하여 `status: "completed"`, `hasBlockingFinding: false`의 비차단 `film.mp4`를 납품한다.

- **기획·대본·브리프 상류 수정 권한**: 무성 3D 시각 서사, 동선, 상자 인계·운반 인체공학, 감정의 가독성을 위해 필요하다면 [〈밤의 여백〉](docs/body/screenplay/night-margin/010-hogwarts-library.md) 대본과 `docs/body/brief/` 문서를 상류 수리 의무(별도 문맥 작가 집필, 독립 검토, Evidence 닫힘 기록)에 따라 과감하게 전면 개정할 수 있다.
- **개발 및 렌더링**: `src/` 엔티티(드레이코, 로언, 연금술 필사본 상자, 호그와트 도서관 세트), 동작 법칙(`src/laws/`), 씬·필름 합성(`src/composition/`), 실행 검증(`src/executable/check.ts`), 단위 테스트(`test/`), 그리고 `development` Evidence 단계(`entities`, `behaviors`, `composition`)를 처음부터 새로 구현·검증한다.
- **출연자 표현**: `@automovie/human` 정규 폴리곤 맨(Polygon Man)만 사용하며 실사 Human/F1 경로는 사용하지 않는다.

## 집필 경로

[Short 경로](../../../.agents/skills/story/workflow/short.md)와 [의뢰 조건](docs/instructions/commission.md), [요건 점검](docs/contracts/work/discovery/results.md)을 기준으로 삼되, 무성 3D 화면만으로 업무 종료 → 떠날 자유 → 머무름의 선택 → 먼저 건네는 사적인 초대 → 상대의 응답과 나란히 앉는 여운이 오해 없이 선명하게 읽히도록 상류 대본·브리프를 필요에 따라 전면 보강한다.

## 권한과 실행 조건

사용자와 프로듀서(위임 대리인)가 전제, 사건 순서, 분위기, 무성 3D 폴리곤 맨 연출 지침 및 최종 영상 제출 범위를 확정했다. 감독은 `bench-malfoy` 제작 폴더 내부에서만 작업하며, 정규 워크플로우에 따라 작가·필름 구현자·Evidence 답변자·독립 검토자를 별도 문맥으로 배정할 권한을 가진다. `pnpm run lint`, `pnpm run evidence`, `pnpm test`, `pnpm run check`, `pnpm run capture`, 그리고 최종 `pnpm run render`를 통해 품질을 검증하고 `docs/acceptance/night-margin.md`에 인수 기록을 남긴다. 루트 저장소나 다른 쇼츠 폴더는 변경하지 않으며 커밋과 푸시는 수행하지 않는다.
