# Simple Template

새 노트를 만들 때 템플릿을 자동으로 적용하거나, 템플릿 폴더에서 골라 적용하는 Obsidian 플러그인입니다. Obsidian 1.13.0 이상에서 동작합니다.

## 설치

1. [최신 릴리즈](https://github.com/codemaki/obsidian-simple-template/releases/latest)에서 `main.js`와 `manifest.json`을 받습니다.
2. 볼트의 `.obsidian/plugins/simple-template/` 폴더에 넣습니다.
3. Obsidian을 다시 시작하고 **설정 → 커뮤니티 플러그인**에서 **Simple Template**을 켭니다.

## 기능

- **템플릿 선택 창**: 새 노트를 만들기 전에 템플릿 폴더의 목록을 보여줍니다. `Esc`를 누르면 노트를 만들지 않습니다. 빈 노트가 필요하면 목록 맨 아래의 **빈 노트**를 고르세요.
- **기본 템플릿 바로 적용**: 지정한 템플릿을 선택 창 없이 적용합니다.
- **폴더별 템플릿**: 폴더마다 다른 템플릿(또는 선택 창)을 지정합니다. 하위 폴더에도 적용되며, 가장 깊은 폴더의 설정이 우선합니다.
- **제외 폴더**: 이 폴더의 새 노트는 빈 상태로 둡니다. 템플릿 폴더는 항상 제외됩니다.
- **명령어 "템플릿으로 새 노트 만들기"**: 설정과 관계없이 항상 선택 창을 엽니다.

## 템플릿 변수

| 변수 | 값 |
| --- | --- |
| `{{title}}` | 노트 제목 |
| `{{date}}`, `{{time}}` | 생성 날짜와 시간. 형식은 코어 Templates 플러그인 설정을 따릅니다. |
| `{{date:YYYY-MM}}`, `{{time:HH:mm:ss}}` | [Moment.js 형식](https://momentjs.com/docs/#/displaying/format/) 지정 |

새 노트의 이름을 바꾸면 `{{title}}` 자리도 새 제목으로 바뀝니다. 단, 본문을 아직 수정하지 않았을 때만 바뀝니다.

## 적용되지 않는 경우

- 이미 내용이 있는 파일(Excalidraw 등)
- Daily notes 플러그인의 노트. 폴더별 템플릿을 지정한 폴더는 예외입니다.
- Sync나 다른 앱이 추가한 파일. 생성 후 5초 안에 열린 노트만 새 노트로 봅니다.
- Obsidian 1.16의 **Files and links → Default template for new notes**가 설정된 경우. 이 플러그인을 쓰려면 비워 두세요. 설정되어 있으면 플러그인 설정에 안내가 표시됩니다.

## Obsidian 1.16 미만

노트 생성을 미리 가로챌 수 없어, 빈 노트가 먼저 만들어진 뒤 선택 창이 열립니다. `Esc`를 누르면 빈 노트가 남습니다. 1.16 이상에서도 다른 플러그인이 직접 만든 빈 노트는 이 방식으로 처리합니다.

## 참고

폴더나 템플릿의 이름을 바꾸면 플러그인 설정에서도 다시 지정해야 합니다.

## 개발

```bash
npm install
npm run dev    # 변경 감지 빌드
npm run build  # 타입 검사 + 배포용 빌드
npm test
npm run lint
```

### 릴리즈

```bash
npm version patch   # manifest.json, versions.json 갱신 + 커밋 + 태그
git push --follow-tags
```

태그를 푸시하면 GitHub Actions가 검사와 빌드를 거쳐 릴리즈를 만듭니다.

## 라이선스

[MIT](LICENSE)
