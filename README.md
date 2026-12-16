# 🔮 2030 미래의 나 시뮬레이터 (Future Twin 2030)

나이·직군·월 실수령액·저축·AI 활용도 8문항(30초)으로 **2030년과 2035년의 순자산·월 저축·연봉·AI 직무 변화**를 계산하고, **2030년의 나와 1:1 Q&A**를 나누는 100% 프론트엔드 정적 웹앱.

- 예정 도메인: `https://future.trendtopichub.com`
- 서버·DB·로그인 없음. 입력값은 브라우저에서만 계산되며 서버로 전송되지 않는다.
- 결과는 9:16 / 1:1 PNG 카드로 저장·공유할 수 있고, 공유 링크에는 구간 값만 담긴다.

## 스택

- Vite 7 + React 19 + TypeScript 5.9
- Tailwind CSS v4 (`@tailwindcss/vite`)
- react-router-dom 7
- Vitest 3 (계산·페르소나·Q&A·공유 링크 단위 테스트)
- 차트·카드 이미지 모두 외부 라이브러리 없이 SVG / Canvas 2D로 직접 그림

## 명령

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # tsc -b && vite build
npm run preview   # 빌드 결과 미리보기
npm test          # vitest run (24 tests)
```

## 폴더

```
src/
  lib/
    constants.ts   # 거시 가정·직군 8종 AI 계수·가치관·온보딩 선택지
    engine.ts      # 2026→2035 연간 루프, 시나리오 3종, 레버(lever) 계산
    personas.ts    # 2030 칭호 16종 우선순위 매칭
    qa.ts          # 미래의 나 Q&A 8문항 + 자유 입력 키워드 라우팅
    card.ts        # Canvas 2D 결과 카드(1080×1920 / 1080×1080) + 공유
    share.ts       # 입력값 ↔ 공유 URL, 공유 문구·훅
  pages/           # Home · Start(온보딩) · Result · About · Privacy · Terms
  components/      # Layout · WealthChart · FutureChat · AdSlot · ui
public/
  fonts/           # Pretendard 400/700/900 (self-hosted)
  og-cover.png     # 1200×630 OG 이미지
scripts/
  visual-check.cjs # 390×844 / 1280×800 실제 브라우저 검수 + 카드 PNG 검증
  og-shot.cjs      # OG 이미지 재생성
  og.html          # OG 이미지 원본(public/_og.html로 복사 후 빌드)
```

## 계산 모델 요약

| 항목 | 값 |
| --- | --- |
| 기준 시점 | 2026년 12월 = t0, 2030 = t4, 2035 = t9 |
| 물가 | 2027 2.4% · 2028 2.1% · 2029~ 2.0% |
| 명목임금 | 기본 3.0% + 나이별 경력 프리미엄(24세 +2.0%p → 37세 +0.4%p) + 직군 보정 |
| AI 연봉 효과 | `E × [A·u·0.030 − (1−A·u)·R·0.040] × diff_t` (%p) |
| AI 확산 | 0.30(2027) → 0.70(2030) → 1.00(2035) |
| 기대수익률 | 가치관별 3.0~6.5%, 부채면 5.5% |
| 저축 | `save0×물가 + m×늘어난 실질소득`, 상한 (수입)×0.9 |
| 시나리오 | A 유지 / B AI 가속(u+0.25·t, A+0.10, 부업 성장) / C 리스크(R×1.5, 2029 소득 공백·자산 −20%) |

- 직군 8종: 개발·IT, 기획·마케팅, 디자인·콘텐츠, 사무·경영지원, 영업·고객상담, 금융·전문직, 생산·기술·현장, 의료·교육·공공
- 기획서 검산 예시(30세·기획·실수령 325·저축 95·순자산 5,000·AI 0.5·부업 없음·성장)에서
  A/B/C 2030 순자산 `11,614 / 12,350 / 8,823만`, 2035 `23,542 / 29,463 / 17,470만`으로
  기획서 값(11,613 / 12,349 / 8,823 · 23,544 / 29,464 / 17,472)과 ±0.01% 이내로 일치.

## 검수 결과

- `npm run build` 통과 (tsc + vite)
- `npm test` 24 tests 통과 (엔진 6, 페르소나 6, Q&A 7, 공유 5)
- Playwright 실브라우저 검수: 데스크톱 1280×800 / 모바일 390×844에서
  홈 → 8문항 입력 → 결과 → 2030/2035 토글 → Q&A 질문 → 9:16·1:1 카드 다운로드까지 수행
- 콘솔 에러 0건, 카드 PNG 실제 크기 1080×1920 / 1080×1080 확인
- 스크린샷: `screenshots/` (desktop-01~12, mobile-01~12)

## 배포 (아직 실행하지 않음 — 승인 후)

1. GitHub 새 레포 생성 후 push (작성자 `박지빈 <10jibin27@gmail.com>`)
2. Vercel 프로젝트 연결 (Framework: Vite, Output: dist, `vercel.json` 포함)
3. 가비아 DNS에 `future` CNAME → `cname.vercel-dns.com`
4. 배포 후 Google Search Console·네이버 서치어드바이저에 사이트맵 제출
5. AdSense 슬롯 ID `9236817334`(`future-feed`) 연결 확인

예상 비용: 0원 (Vercel 무료 플랜 + 기존 trendtopichub.com 서브도메인)

## 면책

이 서비스는 재무·투자·세무·법률 조언이 아니다. 공개 통계와 연구를 참고한 단순화된 가정으로 계산한 시뮬레이션이며 실제 소득·자산·고용을 예측·보장하지 않는다.
