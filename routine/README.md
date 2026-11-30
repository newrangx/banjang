# 실행 아카이브 (newrang-routine)

뉴랑(한성) 님의 100일 실행 루틴 기록 페이지. 정적 HTML 한 장 + localStorage, 구글 드라이브(Apps Script) 백업.

- 라이브: https://newrangx.github.io/newrang-routine/
- 구성: `오늘`(3블록 체크 · 태도 점검 5문항 · 3줄 기록) / `기록`(달력 · 회고 · 누적 지표) / `로드맵`(월 415만 방어선 · 500만 목표 · 100일 판정) / `데이터`(드라이브 동기화 · JSON)
- 데이터: 브라우저 localStorage `newrang-routine-v1`. 기기·브라우저가 바뀌면 `데이터` 탭에서 드라이브 불러오기 또는 JSON 가져오기.
- 백업: `데이터` 탭 → Apps Script 웹 앱 URL·토큰 입력 → `지금 드라이브에 백업`. 드라이브 루트에 `newrang-routine.json`(+ 날짜별 스냅샷).
- 홈 화면 추가: 안드로이드 크롬 → 메뉴 → `홈 화면에 추가` (manifest·아이콘 포함).

## 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체 (CSS·JS 인라인) |
| `manifest.json`, `icon*.png`, `icon.svg` | 홈 화면 추가용 |
| `sync-apps-script.gs` | 드라이브 백업용 Apps Script 원본 (사이트에도 복사 버튼으로 내장) |

## 수정 시 주의

- 날짜는 브라우저 시간대와 무관하게 `Asia/Seoul` 기준으로 계산합니다(`nowKST()`).
- 텍스트 입력(회고·메모)은 input 이벤트에서 상태만 갱신하고 다시 그리지 않습니다. 다시 그리면 포커스가 풀립니다.
- 저장 키를 바꾸면 기존 기록이 보이지 않습니다. 키 변경 시 마이그레이션을 넣으세요.
