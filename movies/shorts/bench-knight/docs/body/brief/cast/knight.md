# 기사 (`knight`)

15세기 후기 완전 관절식 판금 갑옷을 착용한 중세 전사. 대사 한 마디 없이 절제된 보폭, 가드 전환, 폭발적 진입과 갑옷전 기술(`Harnischfechten`)만으로 좁은 돌다리 위에서 산적 5명을 꺾는다([의뢰서](../../../instructions/commission.md), [갑옷전 조사](../../../research/combat/harnischfechten-chokepoint.md)).

## 체격과 외형 {#build-and-appearance}

### 신체 제원과 실루엣 {#knight-build}

- 신장 `180 cm`, 비무장 체중 `82 kg`, 갑옷 포함 전투 중량 `~105 kg`(`~23 kg` 전신 판금 하니스 포함, [전신 중량 실측](../../../research/combat/harnischfechten-chokepoint.md#plate-mass-distribution)).
- `@automovie/human` 정규 폴리곤 맨 체형 위에 15세기 후기 고딕·이탈리아 복합 야전 갑옷이 관절 축에 맞게 밀착되어 어깨·허리·무릎의 날렵한 전사 실루엣을 이룬다.

### 복장과 장비 구성 {#knight-wardrobe}

- 전신 [판금 갑옷](../props/weapons-and-harness.md#plate-harness)(닫힌 아르메 투구, 곡면 흉갑, 경사 견갑, 뱀브레이스, 강철 건틀릿, 대퇴갑, 그리브) 아래 짙은 차콜색 아밍 더블릿과 어두운 가죽 스트랩이 관절 틈새에 비친다.
- 망토나 휘날리는 겉옷은 일절 착용하지 않는다.
- 무기는 [기사 장검](../props/weapons-and-harness.md#knight-longsword) 한 자루뿐이며, 장면 시작 시 양손 `Pflug` 가드로 쥐고 있다.

## 전투 기량과 행동 습관 {#proficiency-and-habits}

### 체력 절약과 폭발적 단발 진입 {#economy-of-motion}

- 불필요한 예비 동작이나 위협 몸짓을 하지 않는다. 평시에는 어깨를 낮추고 무릎을 부드럽게 굽힌 균형 보폭으로 에너지를 아끼며, 상대의 빈틈이 열리는 순간에만 `0.35~0.55 s`의 폭발적 스텝으로 간합을 닫는다([관절 가동성 조사](../../../research/combat/harnischfechten-chokepoint.md#plate-rom-and-agility)).
- 시선은 아르메 투구 정면 방향의 절제된 머리 회전으로 드러나며, 늘 가장 즉각적인 위협(베기 → 창·철퇴 → 창 → 잔여 2인)에 정확히 고정된다.

### 갑옷전(`Harnischfechten`) 숙련과 물리적 한계 {#harnischfechten-mastery}

- [피오레·링게크 교범](../../../research/combat/harnischfechten-chokepoint.md#harnischfechten-techniques)의 원칙대로 베기 교환을 피하고, 곡면 갑옷으로 날을 흘린 뒤 **하프소딩(`Halbschwert`)**, **폼멜·건틀릿 근접 충격**, **갑옷 어깨·골반 밀어붙이기(`Ringen`)**로 상대를 돌바닥에 제압한다.
- 철퇴의 둔기 충격을 받았을 때는 초인처럼 무반응하지 않고 반 보 밀리며 무게 중심을 재정렬(`balanceRecovery`)한 뒤 즉시 반격으로 전환한다.
- 쓰러져 무기를 놓친 적을 불필요하게 확인 사살하지 않는다. 남은 산적들이 달아나자 검끝을 바닥으로 낮춘 `Alber` 자세로 숨을 고르며 다리를 지킨다.
