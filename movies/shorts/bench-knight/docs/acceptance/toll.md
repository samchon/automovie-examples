# 「통행료」 대본 인수 기록

## Evidence 종료 판본

2026년 12월 3일. 독립 답변자가 브리프 6개, 대본 1개, 연구 2개와 자료 목록, 의뢰 및 작품·언어 기준을 읽고 문서 답변 11개를 작성했다. 대본과 브리프를 같은 단계에서 점검했다. 접지 위치, 짧은 충돌에 참여한 인물, 기사의 시선과 입끈이 모호했던 지점은 작가가 고쳤다. 연구 목록에는 열람·재사용 상태를 보완했다. 답변 첫 문단의 형식 때문에 근거를 인식하지 못했던 진단은 답변자가 수정했다.

최초 작가 인수 대본의 SHA-256은 `F887285ACA95B1C97AAF4AE9644806A9F89CD526D1DCD54F7586CE26793F7DC0`이다. 위 수리를 한 뒤 설치 API로 답변을 예비 확인했다. 사용자가 저장된 설정 파일의 직접 확인을 요구했고, 아래 결과로 인수 검증을 실시했다.

[이 단편의 Evidence 설정](../../evidence.config.ts)에 브리프·대본·연구의 `evidence` 선택을 저장했다. 평가에 쓴 설정의 SHA-256은 `CA1D43D89C25674BBAD0AE886E1E66896FF4036B72B2EA18B2F21306C690E511`이다. 파일을 읽기 전용 Node 프로세스에서 직접 불러 기본 내보내기 값을 설치 패키지의 `createEvidenceConfigPlan`과 `EvidenceChecker.evaluate`에 넘겼다. 설정이 실행 중 동일함을 확인했다.

전체 보고는 종료 코드 0, 상태 `complete`다. 총 18개 주장과 30개 의무 중 활성 상태인 14개 주장과 26개 의무의 대상 52/52개가 확인됐다. 미완료 의무, 누락 대상, 오류, 경고 및 진단 목록 항목은 모두 0개다.

| 번호 | 설치 평가기가 확인한 주장 | 보고 상태 | 의무 수 | 대상 확인 |
| --- | --- | --- | ---: | ---: |
| 1 | brief H2 units answer their principle checklists | 선택 | 2 | 2/2 |
| 2 | brief documents answer each obligations/common.md item once | 선택 | 1 | 1/1 |
| 3 | brief documents answer each obligations/brief.md item once | 선택 | 1 | 1/1 |
| 4 | the brief work-specific contract accounts for its open-world discovery duties | 선택 | 2 | 2/2 |
| 5 | screenplay H2 units answer their principle checklists, and account for the layers they inherit | 선택 | 4 | 12/12 |
| 6 | screenplay H2 consumers cite their brief dependencies | 선택 | 6 | 11/11 |
| 7 | screenplay documents answer each obligations/common.md item once | 선택 | 1 | 1/1 |
| 8 | screenplay documents answer each obligations/narratives.md item once | 선택 | 1 | 2/2 |
| 9 | screenplay documents answer each obligations/screenplay.md item once | 선택 | 1 | 5/5 |
| 10 | screenplay documents answer each language/obligations/screenplay.md item once | 선택 | 1 | 1/1 |
| 11 | the screenplay work-specific contract accounts for its open-world discovery duties | 선택 | 3 | 3/3 |
| 12 | the screenplay canon realizes every user instruction | 선택 | 1 | 7/7 |
| 13 | screenplay documents answer the commissioned screenplay duties | 선택 | 1 | 2/2 |
| 14 | production types | 비활성 | 1 | 0/2 |
| 15 | production functions | 비활성 | 1 | 0/2 |
| 16 | production tests | 비활성 | 1 | 0/3 |
| 17 | production documentation | 비활성 | 1 | 0/1 |
| 18 | research studies | 선택 | 1 | 2/2 |

다음 SHA-256 판본이 이 Evidence 결과의 브리프·대본·연구 입력이다.

- `CEE1CB912A71CC37367B83B9B59E417E91519183C330FD62E4023BA7906F8F76` [brief/cast/knight.md](../../docs/body/brief/cast/knight.md)
- `A49A8FD09A42F7BBC0C20AF0874F7B104E7F493BD9F87DAC62E392009971A6B8` [brief/crowds/brigands.md](../../docs/body/brief/crowds/brigands.md)
- `C83C85962501C7033BD3EF22E2C1BFBB4E13D19D9889AD90C2596858ADB8FE1C` [brief/props/panel.md](../../docs/body/brief/props/panel.md)
- `D2C868FE0B959277FBAAFA996DA0DBEEB0963E7E6197AA0778332F3A673472C8` [brief/props/pledge-note.md](../../docs/body/brief/props/pledge-note.md)
- `36092EE9F7FE636300B0FDFF851EF0A4154A850B5566183E466B7A14364E36A2` [brief/props/purse.md](../../docs/body/brief/props/purse.md)
- `FC0B149DB6D980F4BEE5AF88EDD3AEF87E566D92A27DF67CA8E3FE8BBB05682D` [brief/sets/mountain-path.md](../../docs/body/brief/sets/mountain-path.md)
- `57FE2D8D8722BFE96FBB6A7D82358F473BA29772819E6C61260AD06D817E5F4E` [screenplay/toll/010-mountain-path.md](../../docs/body/screenplay/toll/010-mountain-path.md)
- `FCF5842F98B11AA7D1144282C673B2FC23769F26DD98EFC659151C58DF78FADA` [history/mont-cenis.md](../../docs/research/history/mont-cenis.md)
- `B059932A78BCE26CB3EBA886C28822DF67EC6E811E56721F4324800BC74BC007` [index.md](../../docs/research/index.md)
- `D115DC801DE12F7720458A634A5773430ECCE7F74E03FC58963CE77D9F703935` [performance/load-carriage.md](../../docs/research/performance/load-carriage.md)

독립 읽기 전 같은 설정 파일에서 브리프·대본·연구와 대본의 작품 계약을 각각 비활성화했다. 닫은 설정의 SHA-256은 `4A03377E0BDB3D9625BE0BFE4E5FC5AA3A9B87DBE5123DC2C9F338B88EF36D88`이다. 같은 읽기 전용 로더로 다시 확인한 결과는 종료 코드 0, 활성 서사·연구 0개, 전체 오류·경고 0개였다.

## 세션과 역할

같은 감독 세션 `01a23877-43ef-7831-aba3-18e16489ab8c`에서 로컬 쓰기 권한이 복구된 뒤 작업을 재개했다. 실제 스레드는 각 작업자 문맥에서 읽었다.

| 역할 | 에이전트 | 스레드 ID |
| --- | --- | --- |
| 감독과 인수 | `/root` | `01a23877-43ef-7831-aba3-18e16489ab8c` |
| 연구, 브리프, 대본 원고 및 수리 | `/root/writer` | `01a2387b-cf1a-7d00-ac84-92a7501e44c4` |
| 독립 Evidence 답변 | `/root/evidence` | `01a23885-8f91-70f0-a8a0-b6aa0fc4de85` |
| 독립 독해, 비교 및 판정 | `/root/reviewer` | `01a23891-a371-72f3-b8c6-d815641bdc54` |

## 독립 읽기와 감독 인수

검토자는 대본 SHA-256 `57FE2D8D8722BFE96FBB6A7D82358F473BA29772819E6C61260AD06D817E5F4E`의 보이는 본문을 먼저 관객, 이어 제작 독자로 읽었다. 브리프, 의뢰, 계약, 연구, 이전 판정과 추가 검토 기준을 받기 전에 세 절의 첫 반응과 실제 인용을 잠갔다. [대본 독해 기록](../review/draft/screenplay/toll/010-mountain-path.md)의 최초 SHA-256은 `E0D29969837F147069E131E6BDE02E4A35B6C6E0C2AA198CDAFF66AA9EDFB197`이다.

같은 검토자가 이어 브리프 6개 파일의 11개 절을 작가와 디자이너 입장에서 읽고 잠갔다. 그 뒤 의뢰와 기준, 연구·원전, 두 원고를 대조했다. 중앙 대치가 단편의 주된 사건이며 다섯의 존재가 모두 기사에게 부담이어야 한다는 사용자의 추가 기준은 대본과 브리프의 첫 독해가 잠긴 뒤 전달했다.

첫 대조의 판정은 수리 후 재검토였다. 다섯 모두의 부담이 지불을 압박하도록 무리의 역할을 보강하고, 보이는 먼 목적지와 닫힌 발앞의 길을 구분하고, 충돌에서 오른쪽 무릎이 땅에 닿는 때를 감각으로 읽히게 해야 했다. [브리프 판정](../review/draft/brief/verdict/index.md) · [대본 판정](../review/draft/screenplay/verdict/index.md)

## 최종 인수

**인수 승인.** 같은 작가가 위 세 수리를 모두 적용했다. 독립 검토자는 수정 대본의 세 절과 일곱 동작 단위를 처음부터 다시 읽고, 수정한 브리프 두 편의 네 절과 나머지 브리프 네 편의 인용·연속성을 확인했다. 검토자는 세 수리와 추가 기준을 모두 닫았다. 수리 후 [브리프 판정](../review/draft/brief/verdict/index.md)의 SHA-256은 `5D71964FDE596BC65646CB41803F36367878F3B73B786E4F920345FCD2FCD176`, [대본 판정](../review/draft/screenplay/verdict/index.md)은 `6FBF1C8B06486D21702BAFD932771BBCD839B1B7ECBA4DF4788C0267C850CD91`이다.

감독은 같은 수정 대본 전편을 보는 순서로 읽고 두 브리프에 대조했다. 시작의 고른 발소리와 약속 쪽지가 몸과 물건을 세운다. 기사가 길 양옆을 살필 때 다섯의 신이 가장자리까지 이어지고, 오른쪽 무릎을 다친 뒤에도 다섯이 제자리에 서서 그를 본다. 먼 십자가와 막힌 발앞을 동시에 보아 선택의 압박이 지불까지 지속된다. 동전을 확인하고 다섯이 비키자 젖은 흙길이 이어지며 기사가 그 사이를 지난다. 무릎이 땅에 닿는 약 2초의 충돌은 둔탁한 소리, 흙물과 끊기는 숨으로 전해진다. 늦은 오른발 소리와 걸으면서 망토로 목판을 덮는 동작까지 확인했다.

작가는 첫 보행의 1초를 첫 대치로 옮겼다. 대본의 시간 배분은 도입 17초, 중앙 대치와 교환 34초, 결말 9초다. 독립 문서 추정은 54~63초다. 압박과 부상의 체감, 자막과 소리가 보이고 들리는 타이밍의 판단은 이 대본 독해에 근거한다. 남은 문서 수리는 없다.

| 인수 판본 | SHA-256 |
| --- | --- |
| [최종 대본](../body/screenplay/toll/010-mountain-path.md) | `D2AF75EA807CA98EE9E44A1C53EA9D3C16FE6E6CEF12E8C98CE2943DF3B3221B` |
| [산적 브리프](../body/brief/crowds/brigands.md) | `BA4A9D626102C0790DE67AB2310ECD3AB17CF80C91E20278C48147F0555ABAD9` |
| [소로 브리프](../body/brief/sets/mountain-path.md) | `0D2A7A1C75E20252875A3E311B75640D700C5500981360DD03521C60B744A11F` |

최종 대본과 위 두 브리프에는 Evidence를 닫은 뒤의 독립 검토 수리가 포함됐다. Evidence 답변과 통과 결과는 이 기록 앞부분의 확인 판본에 연결한다. 이후 변경분은 독립 재독과 감독 인수로 닫았다.

작업 폴더에는 접수·의뢰·발견 및 작품과 언어 기준 5문서, 브리프 6편, 연구와 목록 3개, 대본 1편, Evidence 답변 11개, 독립 검토 기록 9개, 이 인수 기록, 닫은 Evidence 설정을 남겼다. 접수 기록 · [연구 목록](../research/index.md)

## 인수 전 문서 링크 정리

쪽지 브리프는 목판의 식별을, 목판과 산적 브리프는 소로의 시야와 폭을, 기사와 목판 브리프는 보행 연구를 참조하도록 두었다. 대본 판정에서 브리프 판정을 참조하며, `PROJECT.md`에서 이 인수 기록으로 들어온다. 역방향 링크 9개의 표시 문구와 이야기·연출·검토 기록 본문을 평문으로 보존했다. 링크 대상만 원래대로 복원했을 때 다섯 문서의 SHA-256이 작업 전과 일치했다.

| 링크를 정리한 문서 | 이전 SHA-256 | 정리 후 SHA-256 |
| --- | --- | --- |
| `docs/body/brief/props/panel.md` | `C83C85962501C7033BD3EF22E2C1BFBB4E13D19D9889AD90C2596858ADB8FE1C` | `51C3E897D4268DF4E0B75E480B31CA0F4F6AA9D766FBFEC46F2F904090B212CA` |
| `docs/body/brief/sets/mountain-path.md` | `0D2A7A1C75E20252875A3E311B75640D700C5500981360DD03521C60B744A11F` | `BBA688061ED9964C5CA532849C30ED49EC4622C56FF9013E70F8DFB33AFB3B5E` |
| `docs/research/performance/load-carriage.md` | `D115DC801DE12F7720458A634A5773430ECCE7F74E03FC58963CE77D9F703935` | `BCC30C0B6C2ABD28F46B5CD58C005F0FCD9B15E15F8E103DFC41511225CFD5BE` |
| `docs/review/draft/brief/verdict/index.md` | `5D71964FDE596BC65646CB41803F36367878F3B73B786E4F920345FCD2FCD176` | `60CB1839E84F7E0B6FD52E0F170EA617EFF4611F37B637BB0DD0F8FFB8F8A1A8` |

인수 기록의 이전 SHA-256은 `EF2BAB1121188E2282E8325DE7C9FC7C975C61EDA959ADD4CD8B400C22527081`이다. `PROJECT.md`로 돌아가는 링크만 제거했을 때의 SHA-256은 `5D461B7507057CBA36FA5773F1CBAE17F4186D5A3F271034F1E630AA4D539F57`이며, 이어 이 절을 추가했다.

`PROJECT.md`와 `docs/`의 Markdown 총 36개에서 내부 링크 142개의 파일과 앵커를 확인했다. 문서 간 링크를 따라 출발 문서로 돌아오는 경로는 0개, 끊긴 내부 대상은 0개였다. 인용 원자료 링크는 41개다. 외부 주소 13곳 중 11곳에 접근했고, 이탈리아 문화부의 삼면화 항목은 HTTP 401, 카네기멜런대의 보행 논문은 연결 재설정으로 이 환경에서 직접 열람이 제한됐다. 두 주소의 자료는 검색 색인에서도 확인했다.

Evidence의 확인 판본, 답변, 결과는 앞의 기록에 해당한다. 설정은 닫힌 상태를 유지했다.
