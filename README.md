<div align="center">
  <img src="build/icon.png" alt="WorshipSlide 앱 아이콘" width="112">
  <h1>WorshipSlide</h1>
  <p><strong>⛪ 말씀과 찬양을 예배의 한 장면으로 만드는 슬라이드 스튜디오.</strong></p>
  <p>
    <a href="https://github.com/kangdy25/WorshipSlide/releases/latest"><strong>⬇️ Windows 다운로드</strong></a>
    · <a href="#quick-start">📖 사용법</a>
    · <a href="#development">🛠️ 개발</a>
  </p>
</div>

> “예배 5분 전인데요. 본문은 두 절 더, 후렴은 한 번 더, 그리고 배경 사진은 이걸로 가능할까요?”
>
> 가능합니다. 일단 마우스에서 손에 힘 좀 빼세요. ☕

홈에서 **성경 (BibleSlide)** 또는 **찬양 (LyricsSlide)**을 열어 각각 편집 가능한 PowerPoint 파일(`.pptx`)로 저장할 수 있습니다. 구절은 찾아서 넣고, 가사는 빈 줄로 나누고, 출력 전에 한 장씩 확인하세요. 예배 직전에 “후렴 한 번 더요”가 들어와도 PowerPoint에서 글자를 바로 고칠 수 있습니다. 🙌

## 📦 설치

1. [최신 GitHub 릴리스](https://github.com/kangdy25/WorshipSlide/releases/latest)를 엽니다.
2. **Assets**에서 Windows x64용 `WorshipSlide-Setup-<버전>.exe`를 내려받아 설치합니다.
3. WorshipSlide를 실행하고 홈에서 **성경** 또는 **찬양**을 선택합니다.

<a name="quick-start"></a>

## 📖 성경 PPT 만들기

1. 홈에서 **성경**을 선택하고 구절을 입력합니다. 한 절은 `창1:1`, 여러 절은 `요3:16-17`처럼 입력하세요. `창세기1:1`과 `Gen1:1`도 사용할 수 있습니다.
2. **개역개정 · 개역한글 · 새번역 · KJV · NIV** 중 원하는 역본을 선택합니다.
3. 미리보기 아래 **처음 · 이전 · 다음 · 끝** 화살표로 넘겨보며 글꼴, 크기, 정렬을 조정합니다. **출력 형식**에서 화면 비율을 고르고, 배경은 **오른쪽 패널 하단**에서 설정합니다.
4. **PPT 제작하기**를 누르고 저장 위치를 선택합니다.

📣 **24:9 말씀은 좌우 동시 출연입니다.** 같은 구절이 양쪽에 나오고 배경은 가운데까지 이어집니다. 어느 쪽에 앉아도 같은 말씀입니다.

## 🎵 찬양 PPT 만들기

1. 홈에서 **찬양**을 선택하고 **제목**과 **전체 가사**를 입력합니다.
2. **빈 줄 하나가 슬라이드 구분**입니다. 같은 장 안에서 줄만 바꾸려면 한 번 줄바꿈하고, 다음 장으로 넘기려면 빈 줄을 남겨 두세요.

   ```text
   첫 번째 슬라이드의 첫 줄
   첫 번째 슬라이드의 둘째 줄

   두 번째 슬라이드의 첫 줄
   두 번째 슬라이드의 둘째 줄
   ```

3. 후렴이 반복되면 해당 구간을 재생 순서에 맞춰 붙여넣으세요. 오른쪽 미리보기의 화살표로 순서를 확인하고 글꼴, 글자 크기, 행간, 출력 형식을 조정합니다.
4. 배경은 **왼쪽 가사 입력란 아래**에서 설정합니다. 글자가 넘칠 수 있다는 안내가 나오면 긴 줄을 나누거나 글자 크기를 조정하세요.
5. **PPT 저장**을 눌러 미리보기 순서대로 내보냅니다.

🙋 후렴 한 번 더요? 빈 줄 하나 두고 붙여넣으시면 됩니다. 후렴 두 번 더요? 네, 이미 두 번째 붙여넣기 하고 있습니다.

## 🎚️ 배경은 열일하고 글자는 더 잘 보이게

| 배경 | 설정 |
| --- | --- |
| 단색 | 색상 견본에서 고르거나 HEX 코드 입력 |
| 그라데이션 | 두 색상을 고르고 방향을 0–360°로 조절 |
| 이미지 | PNG 또는 JPEG 선택 · 최대 12MB |
| 비디오 | MP4 선택 · 최대 100MB · H.264 권장 |

미리보기 아래 **화살표 → 배경 밝기 → 출력 형식** 순서로 배치되어 있습니다. 밝기를 낮추면 배경만 어두워지고, **100%**에서는 원본 배경 밝기로 표시됩니다. 기본값은 **성경 50% · 찬양 70%**이며, 조정한 밝기는 PPT에도 적용됩니다. 🌚 사진이 너무 열일하는 날엔 여기서 살짝 진정시켜 주세요.

비디오는 PPT 파일 안에 포함됩니다. PowerPoint에서 각 장을 열면 영상이 **처음부터 무음으로 반복 재생**됩니다.

## 🖥️ 화면 비율과 기본 글자 크기

| 출력 형식 | 📖 성경 | 🎵 찬양 |
| --- | --- | --- |
| **16:9** · 13⅓ × 7½인치 | 본문 한 번 표시 · **40pt** | 화면 중앙에 가사 배치 · **52pt** |
| **24:9** · 20 × 7½인치 | 동일한 본문을 좌우에 배치 · **36pt** | 중앙 16:9 영역에 가사 배치 · **52pt** |

두 비율 모두 배경은 슬라이드 전체를 채우고, 본문은 PowerPoint에서 편집할 수 있는 텍스트로 저장됩니다. 예배실 PC에서 열었을 때 줄바꿈이 달라지면 같은 글꼴이 설치되어 있는지 확인하세요. [Pretendard](https://github.com/orioncactus/pretendard) · [나눔글꼴](https://hangeul.naver.com/2017/nanum) · [KoPubWorld](https://www.kopus.org/biz-electronic-font2/)

<a name="development"></a>

## 🛠️ 개발

**Node.js 22**와 **npm**을 사용합니다. 새로 내려받은 저장소에서는 CI와 동일하게 샘플 성경 데이터를 복사한 뒤 실행할 수 있습니다. 전체 성경 데이터는 공개 저장소에 포함되어 있지 않아 샘플로 제공되는 구절만 조회할 수 있습니다.

```bash
git clone https://github.com/kangdy25/WorshipSlide.git
cd WorshipSlide
npm ci
cp -n src/data/bible.test.json src/data/bible.json
npm run dev
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 모드로 Electron 앱 실행 |
| `npm run test:run` | Vitest 테스트를 한 번 실행 |
| `npm run build` | 앱을 빌드하고 electron-builder로 패키징 |

### 기술 스택

| 영역 | 기술 |
| --- | --- |
| 데스크톱 | Electron 37, TypeScript |
| 화면 | React 19, Radix UI, Lucide |
| PowerPoint | PptxGenJS로 슬라이드 생성, JSZip으로 PPTX 패키지 후처리 |
| 빌드·배포 | electron-vite, electron-builder, NSIS, electron-updater, GitHub Releases |
| 테스트·CI | Vitest, Testing Library, GitHub Actions |

- [`src/renderer`](src/renderer) — 성경·찬양 입력, 편집, 미리보기
- [`src/preload`](src/preload) — 화면과 메인 프로세스를 연결하는 Electron API
- [`src/main`](src/main) — 성경 조회, 파일 선택, PPT 내보내기, 업데이트
- [`src/shared`](src/shared) — 슬라이드 좌표, 가사 분리, 텍스트 넘침 검사

## 💬 제안과 버그 제보

화살표가 또 숨었거나, 배경이 너무 당당하거나, 예배 직전에 꼭 필요한 기능이 떠올랐다면 알려주세요. 문제를 제보할 때 앱 버전, Windows 버전, **성경/찬양**, **16:9/24:9**, 재현 순서를 함께 적어주시면 확인하기 좋습니다. [GitHub Issues](https://github.com/kangdy25/WorshipSlide/issues)

코드 라이선스는 [MIT](LICENSE)입니다.

---

마지막 줄 수정하고, 저장하고, 미리보기로 한 번 더 넘겨본 여러분. 오늘도 예배실 맨 뒤에서 조용히 해내셨습니다. 박수 소리는 작아도 마음만은 **24:9로 꽉 채워** 보내드립니다. 👏👏👏
