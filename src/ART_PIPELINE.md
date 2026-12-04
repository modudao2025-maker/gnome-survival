# 그림 작업 준비 (GNOME SURVIVAL)

## 생성 규칙
- 모델: GPT Image 2.6, quality medium, resolution 1k.
- 무제한 생성(`use_unlim: true`)만 사용합니다. 크레딧이 드는 상황이면 멈추고 사용자에게 알립니다. 자동 재생성이나 추가 결제는 하지 않습니다.
- 무제한이 되는 Higgsfield 계정: sayeonbot@gmail.com
  - 2026-12-04 확인: 이 Claude 세션에 연결된 계정은 무제한이 꺼져 있음("free trial 필요" 응답), 크레딧 0.15.
- 화풍 기준 그림: `assets/world/` 시트(외곽 신호탑·관문·위성·도크), 레이스 시트. 매번 참고 이미지로 넣습니다.
  - 화풍: 회색 금속에 보라·금 테두리와 청록 빛, 위에서 내려다본 시점.
- 배경: 투명(`background: transparent`). 3×3 시트로 만들 때는 칸끼리 넓게 띄우고 글자는 넣지 않습니다.

## 게임에 넣는 법
1. 생성 결과는 Higgsfield CDN(`d8j0ntlcm91z4.cloudfront.net`, CORS 허용) 주소로 받습니다.
2. Higgsfield 샌드박스에서 내려받아 1024px webp로 줄이고, `media_upload`로 올려 고정 주소를 얻습니다.
3. 알파 연결 성분으로 각 칸의 사각형을 찾아 코드에 적습니다. 예: `RS.boxes`, `WA.boxes`.
4. 시트 로더(`WA`, `RS` 패턴)로 런타임에 불러오고, 실패하면 코드로 그린 대체 그림을 씁니다.
5. 저장소에 파일을 직접 넣으려면 사용자가 채팅에 올려 준 파일을 `assets/...`에 복사합니다. 이 세션에서는 CDN에 접근할 수 없기 때문입니다.
6. 확인은 공개 사이트를 Higgsfield 샌드박스 Playwright(node)로 캡처해서 합니다.
