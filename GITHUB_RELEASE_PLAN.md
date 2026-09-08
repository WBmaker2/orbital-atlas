# Orbital Atlas 초기 화면 및 GitHub Pages 배포 계획

## 목표

- 첫 접속 시 태양계가 아닌 `은하보기` 화면을 표시합니다.
- Orbital Atlas를 GitHub 저장소에 등록하고 커밋·푸시합니다.
- GitHub Actions를 사용해 GitHub Pages에 빌드 결과를 배포하고 공개 URL을 확인합니다.

## 구현 범위

- `src/App.tsx`: 초기 `viewMode`를 `galaxy`로 설정하고 기존 태양계 진입·키보드·선택 동작을 유지합니다.
- `src/App.tsx` 및 업데이트 기록: 첫 화면 변경 내역을 사용자에게 표시합니다.
- `vite.config.ts`와 관련 자산 경로: GitHub Pages의 프로젝트 하위 경로에서도 텍스처와 산출물이 로드되도록 설정합니다.
- `.github/workflows/deploy-pages.yml`: Node 설치, 의존성 설치, 테스트·빌드, Pages 아티팩트 업로드와 배포를 정의합니다.
- `README.md`: 실행 주소와 Pages 공개 주소를 확인할 수 있도록 배포 정보를 기록합니다.

## 검증

- `npm run check` 통과.
- 빌드 결과의 `index.html`과 주요 텍스처가 Pages 하위 경로 기준으로 생성되는지 확인.
- 로컬 브라우저에서 첫 화면의 `은하 전체 보기`와 `태양계로 들어가기` 동작 확인.
- GitHub Actions 배포 완료 및 공개 Pages URL HTTP 응답과 앱 제목 확인.

## 제약과 기록

- 기존 태양계 시뮬레이션, 한국어 UI, 태양·행성 선택, 텍스처와 내부 구조를 유지합니다.
- GitHub 인증은 현재 로그인된 `WBmaker2` 계정을 사용합니다.
- 저장소 이름은 `orbital-atlas`로 사용하고, 배포 URL은 실제 생성 결과를 최종 기록합니다.

## Release result

- Repository: https://github.com/WBmaker2/orbital-atlas
- Published Pages site: https://wbmaker2.github.io/orbital-atlas/
- Initial release commit: `867924640b53a9580dae43b7bae0c7930897e002`
- Successful workflow: https://github.com/WBmaker2/orbital-atlas/actions/runs/34221993859
