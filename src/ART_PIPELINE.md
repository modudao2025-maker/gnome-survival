# 그림 작업 준비 (GNOME SURVIVAL)

## 생성 규칙
- 모델: GPT Image 2.6, quality medium, resolution 1k.
- 무제한 생성은 **사용자 PC 크롬(Claude in Chrome, "Browser 2", deviceId e5ea780c-2365-47cb-bebc-5dc69a48e75b)에 로그인된 Higgsfield 웹사이트**에서 직접 눌러서만 쓸 수 있습니다.
  - 주소: https://higgsfield.ai/ai/image?model=gpt-image-2-6-sunburst
  - 모델 두 개(GPT Image 2.6 **Sunburst**, GPT Image 2.6 **Flare**)에 하나씩 동시에 요청하면 한 번에 2장씩 만들 수 있습니다.
  - Higgsfield MCP(API)는 다른 계정이라 무제한이 없고 크레딧도 거의 없습니다. 그림 생성에는 쓰지 않습니다.
  - 크레딧이 차감되는 표시가 보이면 누르지 말고 멈춘 뒤 사용자에게 알립니다. 자동 재생성이나 추가 결제는 하지 않습니다.
  - 다른 대화가 같은 계정에서 작업 중일 수 있습니다. 입력창에 남아 있는 남의 프롬프트를 덮어쓰기 전에 확인합니다.
- 받은 그림은 생성 기록에서 이미지 주소(CDN)를 가져와 사용합니다.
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
