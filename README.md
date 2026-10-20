# OpenClaw Quest

> AI 에이전트(OpenClaw)의 작업 상태를 터미널 속 픽셀아트 사무실로 보여주는 Node.js CLI 뷰어

## 소개

- 메인 에이전트와 서브에이전트가 지금 무엇을 하고 있는지(코딩, 생각, 읽기 등)를 **터미널 안의 작은 픽셀 사무실**에서 캐릭터 애니메이션으로 시각화
- 에이전트 쪽에서 상태 파일(`~/.openclaw/quest-state.json`)에 현재 작업을 기록하면, 뷰어가 이를 주기적으로 읽어 화면에 반영
- 외부 의존성 없이 Node.js 표준 모듈과 ANSI 이스케이프 코드만으로 구현

## 주요 기능

- **픽셀아트 오피스 렌더링**: 바닥 타일, 러그, 창문, 책장, 화분, 책상·모니터·키보드·커피잔으로 구성된 72×40 픽셀 장면
- **상태별 캐릭터 애니메이션**
  - `coding` · `writing` · `editing` → 타이핑 모션
  - `thinking` · `planning` · `analyzing` → 생각 포즈 + 말풍선
  - `reading` · `reviewing` · 그 외 → 눈 깜빡임이 있는 대기 모션
- **서브에이전트 표시**: 최대 4명까지 책상이 동적으로 추가되며, 에이전트마다 머리·셔츠 색이 다른 캐릭터로 구분
- **상태 표시줄**: 현재 시각, 메인/서브에이전트별 동작 아이콘과 작업 설명
- **데모 모드**(`--demo`): 상태 파일 없이 미리 정의된 시나리오(대기 → 설계 → 코딩 → 리뷰 → 배포 …)를 순환 재생

## 핵심 구현

- **하프 블록 렌더링** ([`src/viewer.js`](src/viewer.js) `bufferToString`)
  - 문자 `▀` 하나에 전경색(위 픽셀)과 배경색(아래 픽셀)을 24비트 ANSI 색으로 지정해 **터미널 한 칸에 픽셀 2개**를 표현
  - 매 프레임 화면 전체를 지우지 않고 커서를 홈 위치로 옮겨 덮어써 깜빡임 최소화 (200ms 간격)
- **스프라이트 데이터** ([`src/sprites.js`](src/sprites.js))
  - 모든 그림을 `[r, g, b]` 또는 투명(`null`)으로 이루어진 2차원 배열로 정의
  - `makeChar(shirt, hair)`가 색상만 바꿔 대기·깜빡임·타이핑·생각 프레임 세트를 생성, `makeSubChar(index)`로 서브에이전트별 팔레트 적용
- **장면 합성** ([`src/scene.js`](src/scene.js), [`src/characters.js`](src/characters.js))
  - 픽셀 버퍼에 배경 → 서브에이전트 책상·캐릭터 → 메인 캐릭터 순으로 `blitSprite` 합성 (경계 밖 픽셀은 클리핑)
  - 프레임 번호로 모니터 깜빡임, 창문 반짝임, 타이핑 모션을 구동
  - `getFrame`에서 동작 문자열을 애니메이션 프레임에 매핑, 서브에이전트 스프라이트는 `Map`으로 캐시
- **상태 감시** ([`src/watcher.js`](src/watcher.js) `StateWatcher`)
  - `EventEmitter` 기반, 500ms 주기로 상태 파일을 읽고 파싱 실패 시 이전 상태 유지
  - 구버전 형식(`{ action, detail, timestamp }`)과 신버전 형식(`{ main, subagents }`)을 모두 지원
  - 상태 파일을 기록하는 헬퍼 `setState(action, detail, subagents)` 제공
- **종료 처리**: `SIGINT` · `SIGTERM` 수신 시 커서 복원 후 종료, Windows에서는 `readline`으로 Ctrl+C 처리

## 상태 파일 형식

`~/.openclaw/quest-state.json` (Windows는 `%USERPROFILE%\.openclaw\quest-state.json`)

```json
{
  "main": { "action": "coding", "detail": "implementing player movement", "timestamp": 1700000000000 },
  "subagents": [
    { "id": "a1", "action": "testing", "detail": "unit tests" }
  ]
}
```

- `action` 값: `idle`, `coding`, `writing`, `editing`, `thinking`, `planning`, `analyzing`, `reading`, `reviewing`, `searching`, `running`, `testing`, `deploying` (그 외 값은 기본 아이콘으로 표시)
- 이 저장소에는 뷰어만 포함되어 있으며, 상태 파일은 에이전트 측(훅, 스크립트 등)에서 기록해야 합니다.

## 기술 스택

- Node.js (ES Modules), 표준 모듈 `fs` · `path` · `events` · `readline`
- ANSI 이스케이프 시퀀스 (24비트 트루컬러, 커서 제어)
- 외부 npm 의존성 없음

## 프로젝트 구조

```
openclaw-quest/
├─ bin/oq.js          # CLI 진입점 (--demo 옵션 처리)
└─ src/
   ├─ viewer.js       # 프레임 합성 · 하프 블록 변환 · UI 테두리/상태줄 · 데모 시나리오
   ├─ scene.js        # 사무실 배경 · 책상 배치
   ├─ characters.js   # 캐릭터 애니메이션 프레임 선택 · 생각 말풍선
   ├─ sprites.js      # 픽셀 스프라이트 데이터
   └─ watcher.js      # 상태 파일 감시
```

## 실행 방법

24비트 트루컬러를 지원하는 터미널(예: Windows Terminal, iTerm2)과 가로 80칸 정도의 창이 필요합니다.

```bash
git clone https://github.com/lee775/openclaw-quest.git
cd openclaw-quest

npm run demo    # 데모 모드 (상태 파일 불필요)
npm start       # 상태 파일 감시 모드
```

- `npm link`로 등록하면 `oq`, `oq --demo` 명령으로도 실행할 수 있습니다.
- 환경 변수나 설치할 의존성은 없습니다. (`HOME` 또는 `USERPROFILE`로 상태 파일 위치를 결정)

## 개발 기간

- 2026-02-25 (개인 프로젝트, v2.0.0)
