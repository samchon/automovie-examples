# 《한 발》 각본 인수

[각본 원고](../body/screenplay/one-step/010-gym.md) · 예상 상영 시간 15초

## 두 편의 공통 Evidence 패스 {#common-evidence}

2026년 12월 3일. 별도 Evidence 답변자가 공통 브리프 10개, 《한 발》 3개와 《여기 있어》 7개 원고 구간, 농구 연구를 대조했다. 단위·전체 답변 200개를 [분리 답변](../evidence/construction/files/screenplay/right-here/010-gym.md)에 연결했다. 첫 전체 검사에서 발견 계약의 태그가 파일 제목 아래에 붙어 범위 오류가 났다. 감독이 파일 단위에 붙도록 옮긴 뒤 전체 보고서를 다시 확인했다.

브리프·각본·연구 단계가 활성일 때 Node와 esbuild 인메모리 로드로 설치본의 `createEvidenceConfigPlan`과 `EvidenceChecker.evaluate`를 호출했다. 필터 없는 최종 보고서에서 활성 클레임 13개, 활성 의무 30개, 대상 49개 중 49개 충족, 미완료 의무·오류·경고 0건을 확인했다. 이 패스를 닫고 브리프·각본·연구 단계를 비활성화했다.

| 대조한 입력 | SHA-256 |
| --- | --- |
| [《한 발》 원고](../body/screenplay/one-step/010-gym.md) | `0b12638ddd7216a5a05bd43a230748350ba55017419870c725786b4d169fa148` |
| [《여기 있어》 원고](../body/screenplay/right-here/010-gym.md) | `8d008b47342038842d33c6a510c8cf2fee31bdc76488bf656723f3f3ea414ba3` |
| 활성 상태의 `evidence.config.ts` | `53bd691e42b1cc2dfa460b9d0d13e37b0940b014243d092de9a7ae11c01dc72f` |
| 프로젝트 문서·설정과 `docs/{body,contracts,instructions,research,evidence}`를 합친 입력 35개 | `18b0960e967bbad82423dc50a1b624ffe013c887cbeae45a0dcef5566b1fe360` |

전체 입력 해시는 경로를 `/`로 표기해 정렬하고, 각 입력의 소문자 SHA-256과 공백 두 칸, 제작 폴더 기준 경로, LF를 이어 붙인 바이트를 SHA-256으로 계산했다.

## 최종 원고 수락 {#accepted}

2026년 12월 3일. 별도 독립 검토자가 주석을 제외한 각본 두 편의 10개 구간을 관객과 제작자 시점에서 읽은 뒤, 공통 브리프 10개 구간을 각본 작가와 설계자 시점에서 읽었다. 첫 반응을 각각 남긴 뒤 제작 요구사항과 농구 원전을 대조했다. 작가는 일곱 지적을 수용했고 감독과 독립 검토자가 수정본 두 편을 각기 처음부터 끝까지 다시 읽었다. [공통 브리프 판정](../review/draft/brief/verdict/index.md), [두 각본 판정](../review/draft/screenplay/verdict/index.md)

《한 발》에서 6번이 미야기의 가속에 뒤처져 바깥쪽으로 따라가는 동선을 확인했다. 그 앞에서 사쿠라기가 12번의 발을 보고 왼쪽 골밑에 패스받을 자리를 만들고, 12번이 그쪽으로 체중을 옮긴 순간 미야기가 오른쪽 길로 들어간다. 공이 손을 떠난 뒤 종료음이 나고, 득점과 60–59 표시에 이어 두 사람이 서로를 인정한다. 공통 브리프는 팀별 목표 골대와 공수 전환의 방향을, 연구는 드릴 11이 제시한 출발 조건을 바로잡았다. 수정 범위의 독립 재검토에서 남은 수리 사항은 없다. 이미 닫힌 Evidence 기록은 위에 적은 이전 판본을 보존한다.

| 수락한 변경 입력 | SHA-256 |
| --- | --- |
| [《한 발》 최종 원고](../body/screenplay/one-step/010-gym.md) | `710ee9fb3bd9ab3f7bc2e02bfe0ffe773cba84ceb36db20167ac4c53d3738d3b` |
| [체육관 브리프](../body/brief/sets/gym.md) | `9c87346fa7ccdd2a816d319d7ebc8369eecac94690386a0aae9c8d0bbe03203e` |
| [농구 연구](../research/basketball/last-possession.md) | `0dd5bf6844ad95bb621e83d091fbae6ae44dba2166bff1a4194b4d1bee5ed7c2` |

감독은 두 편의 독립적인 읽기, 요청한 경기 흐름과 인물 선택, 수리와 상영 시간 추정을 확인하고 이 원고를 수락했다. 15초는 행동과 대사, 겹치는 소리를 기준으로 한 각본상의 추정이다. 시선과 발이 경기 속도에서 읽히는 정도와 정확한 상영 시간은 실제 촬영에서 측정할 사항이다.
