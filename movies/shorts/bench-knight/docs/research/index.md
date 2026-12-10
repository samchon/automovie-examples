# 조사 출처 색인 (Research Source Index)

《좁은 돌다리》(`narrow-bridge`)의 15세기 후기 관절식 판금 갑옷(`plate harness`), 갑옷 전투술(`Harnischfechten`), 병기 제원, 협로 전술 및 SDK 구현 가능성 판단에 사용한 1차 사료·박물관 실측 기록·학술 연구·엔진 구현 기준을 정리한다.

## 1차 사료 및 박물관 소장품 실측 {#primary-and-museum}

### 메트로폴리탄 미술관 고딕 야전 갑옷 (`29.150.8a–q`) {#src-met-23205}

- **작성/소장**: The Metropolitan Museum of Art (The Met), Department of Arms and Armor
- **자료명**: Composite Gothic Field Harness (Acc. `29.150.8a–q`, c. 1480–1500, 독일·이탈리아 복합 야전 갑옷)
- **URL**: https://www.metmuseum.org/art/collection/search/23205
- **연도 및 위치**: c. 1480–1500; 소장품 카탈로그 실측치(동체 약 `20.53 kg` / `45 lb 4 oz`, 쇄자갑 소매 포함 약 `24.7 kg` / `54 lb 7 oz`)
- **권리 및 용도**: 박물관 공개 카탈로그 메타데이터(CC0 / 공개 학술 참조). 15세기 후기 전신 야전 갑옷의 총중량(`20~25 kg`)과 아밍 더블릿(arming doublet)을 통한 전신 하중 분산 근거로 사용한다.

### 메트로폴리탄 미술관 오픈 컬렉션 API 부위별 실측 (`23232` 외 5건) {#src-met-api-pieces}

- **작성/소장**: The Metropolitan Museum of Art Open Access Collection API
- **자료명 및 위치**: `@automovie/archetypes` 기준 모델과 직접 대조되는 15세기 후기~16세기 초 개별 방어구·무기 실측 레코드 6건
  - 아르메 투구(Armet, Object `23232`): `29.2 × 21.6 × 28.6 cm`, `2.75 kg` — https://collectionapi.metmuseum.org/public/collection/v1/objects/23232
  - 흉갑(Cuirass, Object `22359`): `35.6 × 30.5 cm`, `4.54 kg` — https://collectionapi.metmuseum.org/public/collection/v1/objects/22359
  - 건틀릿(Gauntlet, Object `23255`): 길이 `29.4 cm`, `0.79 kg` — https://collectionapi.metmuseum.org/public/collection/v1/objects/23255
  - 뱀브레이스(Vambrace, Object `24896`): 길이 `21.0 cm`, `0.35 kg` — https://collectionapi.metmuseum.org/public/collection/v1/objects/24896
  - 그리브(Greave, Object `22970`): 길이 `35.3 cm`, `0.67 kg` — https://collectionapi.metmuseum.org/public/collection/v1/objects/22970
  - 창촉(Spearhead, Object `24939`): 길이 `54.0 cm`, `444 g` — https://collectionapi.metmuseum.org/public/collection/v1/objects/24939
- **권리 및 용도**: Met Open Access API 공개 데이터(CC0). 기사 갑옷의 부위별 치수·질량 비율과 산적 보병창 창촉 규격의 기준치로 사용한다.

### 영국 왕립 무기고 기사 장검 (`IX.16`) 및 고딕 갑옷 {#src-royal-armouries-115}

- **작성/소장**: Royal Armouries Collection (Leeds)
- **자료명**: 15th-century Knightly Longsword (`IX.16`, c. 1400–1430) 및 15세기 고딕 야전 갑옷군(약 `18~22 kg`)
- **URL**: https://royalarmouries.org/collection/object/object-115
- **연도 및 위치**: c. 1400–1430; `IX.16` 실측치(전장 `118 cm`, 검신 `93 cm`, 질량 `1.53 kg`, 갑옷 틈새 찌르기와 하프소딩에 적합한 강성 테이퍼링 검신)
- **권리 및 용도**: 공개 박물관 온라인 컬렉션 참조. 기사의 장검 제원·무게 중심 및 강성 찌르기·하프소딩 용도 설정의 1차 근거로 사용한다.

### 피오레 데이 리베리, 《전투의 꽃 (Fior di Battaglia)》 {#src-fiore-getty}

- **작성/소장**: Fiore dei Liberi / J. Paul Getty Museum (MS Ludwig XV 13)
- **자료명**: *Fior di Battaglia* (Getty MS Ludwig XV 13)
- **URL**: https://www.getty.edu/art/collection/object/103RWR
- **연도 및 위치**: c. 1409–1410; *Armizare* 갑옷 장검(`mezzo spada` / 하프소딩), 폼멜·크로스가드 타격, 근접 갑옷 씨름(`Abrazare`) 및 넘어뜨리기 장(fols. 32v–37v 일대)
- **권리 및 용도**: Getty Open Content 공개 사본 참조. 갑옷 착용 상태의 하프소딩 검신 파지, 근접 폼멜·가드 타격 및 무너뜨리기 기술의 역사적 근거로 사용한다.

### 지그문트 링게크 / 요하네스 리히테나워 검술 주해서 {#src-ringeck-dresd}

- **작성/소장**: Sigmund Ringeck (Johannes Liechtenauer 전통 주해) / Sächsische Landesbibliothek (MS Dresd.C.487) / Wiktenauer 판독본
- **자료명**: Sigmund ain Ringeck's *Fechtbuch* — *Harnischfechten* 장
- **URL**: https://wiktenauer.com/wiki/Sigmund_ain_Ringeck
- **연도 및 위치**: 15세기 중반 사본(MS Dresd.C.487); 4대 기본 가드(*Vom Tag*, *Pflug*, *Ochs*, *Alber*), 하프소딩(*Halbschwert*: 왼 건틀릿 손으로 검신 중앙을 잡아 지렛대·창대 제압·정밀 찌르기 수행), 폼멜·가드 충격 및 *Ringen*(갑옷 레슬링) 투기 항목
- **권리 및 용도**: 공개 학술 전사·번역 아카이브 참조. 기사 가드 자세 명칭, 하프소딩 전환 동선, 창대 제압과 근접 붕괴 시퀀스 설계의 1차 교범으로 사용한다.

## 현대 학술·야금·생체역학 연구 {#academic-studies}

### 다니엘 자케 외 (2016), 중세 말기 중갑 전사의 가동 범위와 보행 에너지 비용 {#src-jaquet-2016}

- **저자**: Daniel Jaquet, Alice Bonnefoy-Mazure, Stéphane Armand, Caecilia Charbonnier, Jean-Luc Ziltener, Bengt Kayser
- **논문명**: "Range of motion and energy cost of locomotion of the late medieval armoured fighter: A proof of concept of confronting the medieval technical literature with modern movement analysis"
- **게재지 및 DOI**: *Historical Methods: A Journal of Quantitative and Interdisciplinary History*, 49(3):169–186 (2016), https://doi.org/10.1080/01615440.2015.1112753
- **위치**: 모션 캡처 관절 가동 범위(ROM) 측정 및 고전 검술서 동작 대조 섹션
- **권리 및 용도**: 학술 논문 서지·결론 인용(원문 비복제). 잘 맞춘 관절식 판금 갑옷이 고관절·슬관절·견관절·주관절 가동성을 치명적으로 저해하지 않으며 폭발적 런지, 깊은 스텝, 신속한 회전 및 자세 복구가 가능함을 입증하는 근거로 사용한다.

### 앨런 윌리엄스 (2003), 《기사와 용광로》 {#src-williams-2003}

- **저자**: Alan Williams
- **도서명**: *The Knight and the Blast Furnace: A History of the Metallurgy of Armour in the Middle Ages & the Early Modern Period*
- **출판사 및 URL**: Brill (2003), https://brill.com/display/title/7217
- **위치**: 유럽 갑옷 약 600점 야금·경도·두께 분석 종합(15세기 흉갑 `1.5~3.0 mm`, 사지 판금 `0.8~1.5 mm`, 담금질 강철 경도 `300~400 VPH`, 곡면·플루팅 경사면의 타격 각도 편향)
- **권리 및 용도**: 학술 단행본 실측 결과 인용(원문 비복제). 팔션·도검 베기가 경사·곡면 경화 강철판에서 미끄러져 빗나가는 물성과, 반대로 둔기 충격량 및 관절 틈새 찌르기가 실제 위협으로 작동하는 물리적 근거로 사용한다.

## 제작 엔진 및 SDK 실현 가능성 기준 {#sdk-feasibility}

### AutoMovie SDK 인물·장비·전투 동작 프리미티브 기준 {#src-automovie-sdk}

- **소속**: `@automovie/human`, `@automovie/archetypes`, `@automovie/motions` (저장소 내장 패키지 사양)
- **대상 요소**:
  - 인물 바디: `AutoMovieHumanCanonicalBody` + `AutoMovieRenderHumanPolygon` (정규 폴리곤 맨)
  - 방어구 및 무기: `AutoMovieArchetypeArmour`(아르메 투구·흉갑·뱀브레이스·건틀릿·그리브 + 관절 정렬 견갑·대퇴갑), `AutoMovieArchetypeSword`(`longsword`, `sabre`, `dagger`), `AutoMovieArchetypePolearm`(`spear`), `AutoMovieArchetypeForestAxe`, `AutoMovieArchetypeShield`(`buckler`), `AutoMovieArchetypeStageMaceProp`
  - 동작 어휘: 접지 보행·스텝, 양손 파지 및 하프소딩 검신 전환, 가드(`Pflug`, `Vom Tag`, `Ochs`, `Alber`), 베기·찌르기·흘리기·바인드, 둔기 충격 후 균형 회복 스태거(`balanceRecovery`), 움찔거림(`flinch`), 근접 클린치·밀어붙이기, 평탄 석교 노면(`y = 0`) 위 넘어짐(`knockdown`)
- **용도**: 대본의 모든 물리적 비트가 Direct 3D 파이프라인에서 접촉·파지·접지를 유지하며 구현 가능한지 사전 검증하는 기준으로 사용한다.
