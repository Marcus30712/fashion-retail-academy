# 클라우드에서 개발 환경 준비하기

Linux에서 Node.js 22 이상과 npm, Python 3.12와 venv, Chromium 실행에 필요한 시스템 라이브러리를 준비합니다. 저장소 루트에서 실행합니다. 첫 설치에는 npm, PyPI, Playwright 다운로드 서버 연결이 필요합니다.

## Install script

```bash
bash tools/cloud.sh install
```

이 명령은 npm ci로 node_modules를 다시 만들고 .venv 안에 Python 개발 패키지, npm 캐시와 테스트용 Chromium을 설치합니다. 다른 작업에서 쓰던 가상 환경과 겹치지 않게 새 체크아웃에서 실행하세요.

## Start skill에 넣을 실행 지침

현재 작업 폴더가 Marcus30712/fashion-retail-academy인지 확인합니다. 설치 결과가 없는 새 세션에서는 위 설치 명령을 실행합니다. 아래 명령으로 실행 환경과 브라우저 시작을 확인합니다.

```bash
bash tools/cloud.sh node --version
bash tools/cloud.sh python --version
bash tools/cloud.sh python -m playwright --version
bash tools/cloud.sh python -c 'from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    print(browser.version)
    browser.close()'
```

## 전체 검증

```bash
bash tools/cloud.sh npm test
bash tools/cloud.sh python -m pytest tests -q
bash tools/cloud.sh python tools/check_pack.py example-co
bash tools/cloud.sh python build.py
git diff --check
```

브라우저 테스트는 docs/img의 캡처 5개를 다시 씁니다. 기존 이미지를 보존하려면 별도 복사본에서 설치와 검증을 실행하세요. 빌드 결과는 dist에 생성됩니다.
