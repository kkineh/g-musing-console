# 엔진 API 계약

콘솔(서비스팀)과 엔진(엔진팀) 사이의 유일한 접점. 이 문서에 적힌 것만 지키면
엔진 내부 구현은 콘솔이 몰라도 된다 — 프롬프트를 어떻게 구성하든, Claude Agent SDK를
어떻게 부르든, 지식베이스를 어떻게 참조하든.

콘솔 쪽 구현은 `src/lib/engine.ts` 한 파일에만 있다.
엔진 쪽 구현은 musing_sonar 저장소의 `src/server/routes/process.ts`,
`src/agent/agent-runner.ts`다.

## 전제

- 되묻기는 musing의 주요 기능이다. 한 번 묻고 끝나는 구조가 아니다.
- 되묻기는 두 층위로 나뉜다. 아래 "되묻기" 절 참고.
- 콘솔은 대화(chat)와 턴(turn)을 저장하고, 엔진은 세션을 들고 있다.
- 개발 단계에서는 콘솔이 `memberId`를 항상 골라서 보낸다. 회원사를 특정하지 않는
  공통 이슈 문의(`memberId` 없음)는 이후에 다룬다.

## 엔드포인트

### `POST /process`

새 대화를 시작하거나, 기존 대화를 이어간다.
엔진은 `Accept` 헤더와 관계없이 항상 **SSE 스트림**으로 응답한다. 이벤트는 아래 "SSE 이벤트" 절 참고.

**요청**

```jsonc
{
  "requestId": "…",         // 콘솔 발급. 취소와 재시도 중복 차단에 쓴다.
  "memberId": "gist-v2",
  "question": "...",

  // 이어가기일 때만. 첫 턴에는 없다.
  "sessionId": "5b3f2c1a-...",

  // 되묻기에 답할 때만. 아래 "되묻기" 절 참고.
  "answers": {
    "어느 화면에서 조회한 결과인가요?": "개인별 명세"
  }
}
```

질의 유형(`LOGIC_REVIEW` | `ERROR_CAUSE`)은 요청에 없다. 엔진이 질문을 보고 판별해
응답의 `type`으로 돌려준다.

**응답 — 완료**

```jsonc
{
  "status": "done",
  "sessionId": "5b3f2c1a-...",   // 항상 반환. 콘솔이 저장해 다음 턴에 보낸다.
  "type": "LOGIC_REVIEW",        // 엔진이 판별한 유형
  "answer": "지급규정 개정이 원인입니다. ...",
  "references": [
    { "locator": "PKG_SU_CALC:412", "description": "합산 기준 분기" }
  ],
  "trace": [
    { "label": "유형 판별", "detail": "로직 확인", "elapsedMs": 400 }
  ],
  "usage": { "elapsedMs": 107000, "tokens": 38200, "filesRead": 7, "dbQueries": 4 }
}
```

`locator`는 코드면 `파일경로:줄번호`, DB면 테이블명이다.

**응답 — 되물음**

```jsonc
{
  "status": "waiting_input",
  "sessionId": "5b3f2c1a-...",
  "type": "LOGIC_REVIEW",
  "questions": [
    {
      "question": "어느 화면에서 조회한 결과인가요?",
      "header": "조회 화면",
      "options": [
        { "label": "지사 소계", "description": "지사 단위로 합산한 화면" },
        { "label": "개인별 명세", "description": "설계사 단위 내역 화면" }
      ],
      "multiSelect": false
    }
  ],
  "trace": [ /* 되묻기 전까지의 단계 */ ]
}
```

**응답 — 실패**

```jsonc
{
  "status": "failed",
  "sessionId": "5b3f2c1a-...",   // 있으면 반환
  "error": "저장소 사본 최신화 실패: ..."
}
```

위 세 응답은 콘솔이 쓰는 형태(`EngineResponse`)다. 엔진은 이것을 한 번에 돌려주지 않고
SSE 이벤트로 나눠 보낸다.

### SSE 이벤트

```
connected → trace … → token … → done | clarification | error
```

| 이벤트 | 데이터 | 콘솔에서의 처리 |
| --- | --- | --- |
| `connected` | `{ sessionId }` | `sessionId`를 보관한다 |
| `trace` | `{ label, detail?, elapsedMs }` | 단계(`step`)로 화면에 보인다 |
| `token` | `{ text }` | 답변 조각(`delta`)으로 화면에 이어 붙인다 |
| `done` | `{ answer, references, type?, usage }` | `status: "done"` 응답으로 조립한다 |
| `clarification` | `{ questions, type? }` | `status: "waiting_input"` 응답으로 조립한다 |
| `error` | `{ sessionId, error }` | `status: "failed"` 응답으로 조립한다 |

- `token.text`를 순서대로 이어 붙인 값이 `done.answer`와 같다. `token`을 무시해도
  `done`만으로 동작한다.
- `token`의 단위는 보장하지 않는다. 엔진 쪽 SDK가 조각을 주면 조각 단위로, 주지 않으면
  완성된 메시지나 결과 전체가 한 덩어리로 온다.
- `trace`에는 `trace` 배열이 따로 없다. 콘솔이 받은 `trace` 이벤트를 모아서 응답의
  `trace`로 만든다.
- `clarification`의 질문에는 `header`가 없다. 콘솔이 질문 앞 20자로 채운다.

### `POST /cancel`

```jsonc
{ "requestId": "…", "sessionId": "…" }   // → { "canceled": true }
```

`requestId`로 실행 중인 `/process`를 찾아 중단한다. 이미 끝났거나 모르는
`requestId`면 `canceled: false`.

### `GET /health`

```jsonc
{ "ok": true, "running": 1, "queued": 0 }
```

엔진에는 대기열이 없어 `queued`는 항상 0이다.

## 되묻기

두 층위가 있고, **계약상으로는 똑같이 `waiting_input`으로 표현된다.**
콘솔은 둘을 구분할 필요가 없다.

### (1) 실행 중 되묻기

에이전트가 처리 도중 판단이 필요해 되묻는 경우. 요청에 조회 기준이나 대상
식별 정보가 없어서 스스로 유추하면 위험한 지점.

Agent SDK의 기본 방식(`AskUserQuestion` + `canUseTool` 콜백)은 콜백이 답을
돌려줄 때까지 `query()`가 끝나지 않는다. 사용자가 몇 분씩 답을 안 할 수 있는
웹 서비스에서는 그동안 HTTP 요청과 프로세스를 붙잡고 있을 수 없어서,
SDK는 `PreToolUse` 훅의 `defer`(프로세스를 종료하고 나중에 세션에서 재개)를 제공한다.

**현재 엔진은 둘 다 쓰지 않는다.** 자체 도구 `request_clarification`을 에이전트에게
주고, 프롬프트로 "호출 후 분석을 중단하라"고 지시한다.

```
에이전트가 request_clarification 호출
  → 엔진은 질문을 저장만 하고 도구는 바로 반환
  → query()가 정상 종료
  → clarification 이벤트를 보내고 스트림을 닫는다   (프로세스를 붙잡지 않음)
사용자가 답하면
  → answers + 같은 sessionId로 새 /process 요청
  → 엔진이 "이전 추가 정보 응답: …" 텍스트를 만들어 agentSessionId로 resume
```

- 중단은 프롬프트 지시에 의존한다. 호출 뒤 에이전트가 분석을 이어가는 것을 강제로
  막는 코드는 없다.
- 질문은 `options` 선택지 형태만 있다. 자유 입력 질문은 없다.

### (2) 실행 후 되묻기 — 세션 재개

턴이 완료된 뒤 사용자가 추가 질문을 하는 경우. 콘솔이 저장해둔 `sessionId`를
그대로 보내면 엔진이 `resume`으로 이어간다.

## 세션의 수명

엔진은 세션을 두 겹으로 들고 있다.

| 층 | 위치 | 사라지는 때 |
| --- | --- | --- |
| 엔진 세션 (`sessionId` → 상태) | 엔진 프로세스 메모리 (`Map`) | 엔진 프로세스를 재시작하면 |
| Agent SDK 세션 (resume용) | 파일: `~/.claude/projects/<encoded-cwd>/<session-id>.jsonl` | 컨테이너 디스크가 휘발되면, 다른 머신으로 가면 |

재시작 뒤 이전 `sessionId`로 요청하면 엔진은 `error` 이벤트
`세션을 찾을 수 없습니다: <sessionId>`로 응답한다.

### TODO — 세션 유지

- [ ] 엔진을 여러 대로 늘릴 때 어떻게 할지: 로드밸런서 세션 고정, 또는
  `sessionStore` 어댑터로 외부 저장소에 미러링
- [ ] 엔진 세션 상태를 메모리에서 외부 저장소로 옮길지
- [ ] SDK 세션 파일(`.jsonl`)이 컨테이너 재시작 뒤에도 남도록 디스크를 영속화할지
- [ ] 콘솔의 "이 대화는 이어갈 수 없습니다. 새 대화로 시작해주세요" 안내 구현 — 현재 콘솔
  코드에는 이 문구가 없고, 재개 실패는 `failed`로만 처리된다
- [ ] 재개 실패를 일반 오류와 구분할 신호(오류 코드)를 엔진과 정한다. 지금은 `error` 문자열뿐이다

## 타임아웃

한 턴이 1~2분 걸린다. 되묻기가 걸리면 사용자 응답 시간만큼 더 길어진다.

- 콘솔 → 엔진 HTTP 타임아웃: 5분 (되묻기 응답은 그 전에 와야 한다)
- 되묻기 대기는 타임아웃에 포함하지 않는다 — `clarification`으로 일단 스트림을 닫고,
  사용자 답이 오면 새 요청으로 보낸다

## 권한 경계

엔진이 지켜야 한다. 지금 범위는 읽기만 필요하다.

| 대상 | 허용 |
| --- | --- |
| 회원사 저장소 | 읽기 전용 |
| 회원사 DB | 조회 전용 (DML 미실행) |

쓰기 권한은 필요해지는 시점에 열고, 그때 이 표를 고친다.

## 엔진 구현 현황

2026-09-28 회의에서 엔진팀이 정하기로 했던 것의 현재 구현 상태다.

- **요청 필드**: 지금 필드로 동작한다. `type`은 요청에서 빠졌다.
- **`type`**: 엔진이 요청으로 받지 않고 `set_query_type` 도구로 스스로 판별한다.
- **`memberId`로 저장소·DB 찾기**: 아직 하지 않는다. `/process`는 `memberId`를 시스템
  프롬프트에만 넣고, 저장소와 DB는 `HANWHA_ERP_*` 환경변수의 고정 값을 쓴다.
- **되묻기 형태**: `options` 선택지만 있다. 자유 입력은 없다.
- **`locator` 형식**: 코드는 `파일경로:줄번호`, DB는 테이블명이다.

## 아직 안 정한 것

- 인증 방식 (지금은 없음. 사내망 전제)
- 동시 실행 제한 — 저장소 사본 충돌 때문에 큐가 필요했는데, 엔진에는 대기열이 없다
  (`queued`는 항상 0). 동시에 여러 건이 같은 저장소 사본을 쓰는 문제는 그대로다
- `memberId`에 따른 저장소·DB 선택
