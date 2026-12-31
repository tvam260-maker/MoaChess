# 모아체스 · MoaChess v0.2
무료·무광고·가입 불필요의 독립형 한국어 체스 대국 앱.
정적 호스팅으로 실행하며 사용자 대국은 기기 내에 저장한다.

## 기능
- 컴퓨터 대국(Stockfish 17.1 Lite Single, 5단계), 같은 기기 2인 대국.
- chess.js 기반 합법수, 체크메이트, 캐슬링, 앙파상, 승격, 스테일메이트, 기물 부족, 반복 및 50수 무승부.
- 3회 반복과 50수는 청구 절차 대신 자동 판정하는 앱 규칙이다. 대회용 FIDE 판정 전체를 구현한 것은 아니다.
- 단일 PGN 파일 열기·다운로드·복사, FEN 복사, 복기, 수읽기 샌드박스, 추천 수·평가·PV.
- PWA 설치와 최초 로딩 후 오프라인 이용. 브라우저 데이터 삭제 시 자동저장도 제거되므로 PGN 백업 권장.
- Stockfish 난이도는 Skill Level과 시간 제한을 조합한 값이며, 검증된 Elo 등급이 아니다.
- 원격 대국, 명국 서가, 전체 대국 정밀 분석은 후속 계획이다.
- AI 질문 복사: 현재 FEN, 해당 국면까지의 착수, 일치하는 Stockfish 분석 및 사용자 질문을 복사한다. API나 자동 외부 전송은 없다.

## 실행
정적 웹 서버로 루트 폴더를 제공한다(예: `python -m http.server 8000`). file:// 직접 실행은 지원하지 않는다.
사용자의 GitHub Pages main/root에서 배포. 사용자 지정 도메인은 DNS와 Pages 설정 후 이용한다.

## 테스트
`node --test tests/rules.test.mjs`
웹 브라우저 실기기 테스트는 별도로 진행한다.

## 라이선스
MoaChess 자체 코드 GPL-3.0 (저장소 LICENSE).
- chess.js 1.4.0, BSD-2-Clause. `vendor/CHESS-LICENSE.txt`. 원본: https://github.com/jhlywa/chess.js/tree/v1.4.0 ; npm https://www.npmjs.com/package/chess.js/v/1.4.0
- Stockfish.js 17.1.0, GPL-3.0. 무수정 npm 배포물의 lite-single JS/WASM. `engine/COPYING.txt`.
  대응 소스 및 빌드 스크립트, NNUE 관련 정보: https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f
  소스 아카이브: https://github.com/nmrugg/stockfish.js/archive/602fd7e1a571a2be71f242942db90483731f2a1f.tar.gz
  배포 패키지: https://www.npmjs.com/package/stockfish/v/17.1.0
  업스트림 안내에 따르면 Emscripten 3.1.7 및 build.js 사용. 엔진은 별도 Web Worker로 실행한다.
- 체스 기물 및 아이콘은 이 앱을 위해 작성한 자체 벡터 도형이다.
