# 병기 및 방어구 제원 (`weapons-and-harness`)

단편 《좁은 돌다리》에 등장하는 15세기 후기 판금 갑옷과 6종 7점의 병기·방패에 대한 실측 기반 치수, 중량, 파지 규칙, 초기 소유 상태 및 갑옷 물성 상호작용을 고정한다([갑옷전·협로 조사](../../../research/combat/harnischfechten-chokepoint.md), [SDK 기준](../../../research/index.md#src-automovie-sdk)).

## 기사의 장비 {#knight-gear}

### 15세기 후기 완전 관절식 판금 갑옷 (`plate-harness`) {#plate-harness}

- **기반 및 구성**: [Met `29.150.8a–q`](../../../research/index.md#src-met-23205) 및 [Met API 부위별 실측](../../../research/index.md#src-met-api-pieces)에 근거한 `~23 kg` 전신 야전 갑옷(`AutoMovieArchetypeArmour` + 관절 정렬 견갑·대퇴갑).
  - 폐쇄형 아르메 투구(`Armet`, `2.75 kg`, 좁은 시야 슬릿·호흡구, 바이저 닫힘), 돔형 곡면 흉갑(`Cuirass`, `4.54 kg`, 강철 두께 `1.5~3.0 mm` 설정), 경사진 좌우 견갑(pauldrons), 뱀브레이스(`0.35 kg`/쪽), 관절식 강철 건틀릿(`0.79 kg`/쪽), 대퇴갑·그리브(`0.67 kg`/쪽), 쇄자갑 겨드랑이·사타구니 보강. 망토는 착용하지 않는다(판자형 망토 금지, [의뢰서](../../../instructions/commission.md)).
- **표면 물성**: 광택을 죽인 단조 강철(satin-brushed hardened steel, `300~400 VPH` 수준, [윌리엄스(2003)](../../../research/index.md#src-williams-2003)). 경사진 곡면은 팔션·도검의 베기 날을 바깥으로 미끄러뜨리며([편향 물성](../../../research/combat/harnischfechten-chokepoint.md#edge-deflection)), 둔기(철퇴) 강타 시 관통은 막되 운동량 충격으로 중심을 흔든다([실제 위협](../../../research/combat/harnischfechten-chokepoint.md#true-threats)).
- **초기 상태**: 장면 시작부터 끝까지 기사 전신에 밀착 장착. 바이저는 닫혀 있으며 투구·갑옷 파손이나 탈락은 일어나지 않는다.

### 기사 장검 (`knight-longsword`) {#knight-longsword}

- **제원**: [Royal Armouries `IX.16`](../../../research/index.md#src-royal-armouries-115) 기준 전장 `118 cm`, 검신 `93 cm`, 질량 `1.53 kg`, 직선 크로스가드와 중량 폼멜을 갖춘 강성 테이퍼링 양손 장검(`AutoMovieArchetypeSword` — `longsword`).
- **파지 규칙 및 전환**:
  1. **기본 양손 손잡이 파지**(`Pflug`, `Vom Tag`, `Ochs`, `Alber`): 오른 건틀릿이 크로스가드 바로 아래 상단 손잡이를, 왼 건틀릿이 폼멜 위 하단 손잡이를 잡는다.
  2. **하프소딩 파지**(`Halbschwert`): 오른손은 손잡이를 유지하고 왼 강철 건틀릿이 검신 중앙(`손잡이 기준 약 55 cm 전방`)을 단단히 감싸 쥔다([하프소딩 조사](../../../research/combat/harnischfechten-chokepoint.md#guards-and-longsword)). 이 자세로 창대 제압과 정밀 압박 찌르기를 수행한다.
  3. **폼멜·크로스가드 타격**: 초근접(`0.5~0.8 m`)에서 손잡이 끝 폼멜이나 가드를 상대 턱·안면으로 직선 충격한다([폼멜·갑옷 씨름](../../../research/combat/harnischfechten-chokepoint.md#pommel-and-ringen)).
- **초기 및 최종 소유 상태**: 장면 시작(`#s010-b010`)부터 종료(`#s010-b190`)까지 기사가 단 한 번도 놓치지 않고 보유한다.

## 산적 5인의 병기 및 방패 {#brigand-weapons}

### 보병창 (`brigand-spear-weapon`) {#brigand-spear-weapon}

- **제원**: 전장 `210 cm`(물푸레나무 창대 `156 cm` + [Met `24939`](../../../research/index.md#src-met-api-pieces) 기준 강철 창촉 `54 cm`, 촉 중량 `444 g`, 총중량 약 `1.9 kg`, `AutoMovieArchetypePolearm` — `spear`).
- **운용 및 갑옷 상호작용**: 장검보다 긴 사거리로 기사의 바이저·목·겨드랑이 틈새를 직선 찌르기로 견제한다. 반대로 기사가 창촉 안쪽(`0.8 m` 이내 사각)으로 파고들면 지렛대 효력을 잃는다.
- **소유 상태 추적**: 장면 개시 시 창잡이 양손 파지(왼손 앞쪽 창대, 오른손 뒤쪽 창대). `#s010-b150`에서 창잡이가 쓰러질 때 손에서 벗어나 우측 난간 앞 석판 위에 비스듬히 떨어진다.

### 철제 띠 중량 철퇴 (`brigand-mace-weapon`) {#brigand-mace-weapon}

- **제원**: 전장 `78 cm`, 단단한 떡갈나무 자루에 철제 띠와 징이 박힌 두부, 총중량 약 `1.8 kg`(`AutoMovieArchetypeStageMaceProp`).
- **운용 및 갑옷 상호작용**: 본 작품에서 기사의 판금 갑옷에 실질적인 운동량 충격을 주는 유일한 둔기다([실제 위협](../../../research/combat/harnischfechten-chokepoint.md#true-threats)). 경사진 왼 팔갑·견갑을 스치더라도 강철을 뚫지는 못하나 기사의 무게 중심을 반 보 뒤로 밀어 `balanceRecovery`를 강제한다.
- **소유 상태 추적**: 장면 개시 시 철퇴잡이 오른손(필요 시 양손 보조) 파지. `#s010-b110`에서 철퇴잡이가 쓰러질 때 좌측 석판 위로 굴러 떨어진다.

### 만곡 팔션 (`brigand-falchion-weapon`) {#brigand-falchion-weapon}

- **제원**: 전장 `82 cm`, 검신 `67 cm`, 끝쪽으로 넓어지는 외날 만곡 베기 도검, 총중량 약 `1.2 kg`(`AutoMovieArchetypeSword` — `sabre`). 기사의 직선 양날 장검과 실루엣·길이·용도가 완전히 구별된다.
- **운용 및 갑옷 상호작용**: 비무장·경장 상대에게는 위력적인 베기 무기이나, 기사의 경사 곡면 강철 견갑·흉갑에 닿으면 관통하지 못하고 날이 바깥으로 미끄러져 빗나간다([날붙이 편향](../../../research/combat/harnischfechten-chokepoint.md#edge-deflection)).
- **소유 상태 추적**: 장면 개시 시 도검잡이 오른손 파지. `#s010-b060`에서 도검잡이가 쓰러질 때 오른손에서 빠져나가 좌측 난간 아래 석판 위로 쇳소리를 내며 떨어진다.

### 손도끼와 강철 버클러 (`brigand-axe-and-buckler`) {#brigand-axe-and-buckler}

- **제원**:
  - **손도끼**: 전장 `56 cm`, 단조 강철 도끼날, 총중량 약 `1.1 kg`(`AutoMovieArchetypeForestAxe`). 철퇴보다 가볍고 짧아 근접 견제·측면 틈새 타격용이다.
  - **강철 버클러**: 지름 `32 cm`, 중앙 돌출 보스(boss)가 있는 둥근 한손 방패, 중량 약 `1.1 kg`(`AutoMovieArchetypeShield` — `buckler`).
- **운용 및 갑옷 상호작용**: 도끼잡이는 버클러를 전방으로 내밀어 장검 끝을 견제하며 우측 틈을 엿보지만, 정면에서 판금을 깨부술 중량이 부족해 신중하게 거리를 잰다.
- **소유 상태 추적**: 장면 개시 시 도끼잡이 오른손에 손도끼, 왼손 중앙 손잡이에 버클러 파지. 도끼잡이는 끝까지 무기를 버리지 않고 쥔 채 북쪽으로 후퇴·도주한다(`#s010-b180`).

### 론델 단검 (`brigand-dagger-weapon`) {#brigand-dagger-weapon}

- **제원**: 전장 `38 cm`, 송곳형 강성 검신 `25 cm`, 원반형 가드·폼멜, 총중량 약 `0.38 kg`(`AutoMovieArchetypeSword` — `dagger`).
- **운용 및 갑옷 상호작용**: 베기용이 아니라 기사가 넘어지거나 묶였을 때 바이저·겨드랑이·사타구니 틈새를 찌르기 위한 보조 병기다([실제 위협](../../../research/combat/harnischfechten-chokepoint.md#true-threats)). 서 있는 기사 정면에서는 사거리가 절대적으로 열세다.
- **소유 상태 추적**: 장면 개시 시 단검잡이 오른손 역수 또는 순수 저자세 파지. 단검잡이는 끝까지 단검을 쥔 채 `#s010-b170`에서 가장 먼저 북쪽으로 도주한다.
