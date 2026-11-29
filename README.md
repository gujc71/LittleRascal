# 개구쟁이들

오늘은 누가 어떤 사고를 쳤을까? 개구쟁이들의 변명을 듣고 모순을 찾아내는 추리 게임 모음.

- 빌드도, 서버도, 로그인도 필요 없는 **정적 HTML**입니다. 게임마다 HTML 한 파일이고, 여러 게임이 같이 쓰는 스크립트만 `games/lib/`에 따로 있습니다.
- [index.html](https://gujc71.github.io/LittleRascal/index.html)을 브라우저로 열면 바로 실행됩니다. `lib/`는 일반 `<script src>`로 불러오므로 GitHub Pages에서도, 파일을 직접 열어도 동작합니다. (`type="module"`은 `file://`에서 막히니 쓰지 않습니다.)
- 한 편당 플레이 시간 5~10분, 전부 한국어입니다.

```
index.html            카드 목록 (GAMES 배열 하나로 관리)
games/*.html          게임 한 편 = 한 파일 (화면, 스타일, 게임만의 데이터와 대사)
games/lib/common.js   모든 게임 공용: $, shuffle, replay(애니메이션 다시 재생), reducedMotion,
                      해결 기록 markSolved / solvedGames / clearSolved (index.html도 함께 씀)
games/lib/persuade.js 설득 게임 엔진 — Persuade({...})
games/lib/friend.js   친구 찾기 엔진 — FriendGame({...})
.nojekyll             GitHub Pages에서 Jekyll 처리 끄기
```

## 웹으로 실행하는 방법

### 1. 온라인에서 바로 하기

설치 없이 아래 주소를 브라우저로 열면 됩니다. PC, 태블릿, 휴대폰 모두 됩니다.

https://gujc71.github.io/LittleRascal/

### 2. 내 컴퓨터에서 파일로 열기

1. 저장소를 내려받습니다 — `git clone https://github.com/gujc71/LittleRascal.git` 또는 GitHub의 **Code → Download ZIP** 후 압축 풀기
2. 폴더 안의 `index.html`을 더블클릭하거나 브라우저 창에 끌어다 놓습니다.

빌드나 설치할 것이 없습니다.

### 3. 로컬 웹 서버로 열기 (선택)

`file://`로 열 때 브라우저 설정 때문에 문제가 생기면, 폴더에서 간단한 웹 서버를 띄웁니다.

```bash
# Python이 있으면
python -m http.server 8000

# Node.js가 있으면
npx serve . -l 8000
```

그다음 브라우저에서 `http://localhost:8000`을 엽니다.

> 다른 프로그램이 이미 그 포트를 쓰고 있으면 엉뚱한 화면이 뜨거나 서버가 다른 포트로 바뀝니다. 그럴 때는 `8000` 대신 `8123`처럼 다른 번호를 쓰고, 터미널에 찍힌 주소(`Local: http://localhost:...`)로 접속하세요.

### 4. 내 GitHub Pages로 올리기

1. 이 저장소를 Fork 합니다.
2. **Settings → Pages**에서 Source를 `Deploy from a branch`, 브랜치를 `main` / `(root)`로 고르고 저장합니다.
3. 1~2분 뒤 `https://<내 아이디>.github.io/LittleRascal/`에서 열립니다.

`.nojekyll` 파일이 있으므로 따로 설정할 것은 없습니다.

## 앱으로 설치하기 (PWA)

GitHub Pages 주소로 열면 앱처럼 설치하고 인터넷 없이도 할 수 있습니다.

- **안드로이드 / PC 크롬·엣지**: 주소창의 설치 아이콘이나 메뉴의 **앱 설치**를 누릅니다.
- **아이폰 / 아이패드 사파리**: 공유 버튼 → **홈 화면에 추가**를 누릅니다.

한 번 열면 [sw.js](sw.js)가 목록, 모든 게임, 글꼴을 저장해 두므로 그다음부터는 오프라인에서도 됩니다. 게임 파일 목록은 `index.html`의 `GAMES` 배열에서 읽으므로, 게임을 추가할 때 `sw.js`를 고칠 필요는 없습니다. 저장 방식 자체를 바꿀 때만 `sw.js`의 `VERSION`을 올립니다.

```
manifest.webmanifest  앱 이름, 아이콘, 색
sw.js                 서비스 워커 (오프라인 저장)
icons/                앱 아이콘
```

`file://`로 열 때는 서비스 워커가 동작하지 않습니다. 게임은 그대로 할 수 있습니다.
