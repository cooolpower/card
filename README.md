# 카드픽 (CardPick) — 소비별 최적 카드 혜택 추천 SaaS

소비할 때마다 보유 카드 중 가장 혜택이 큰 카드를 실시간으로 계산·추천하는 반응형 웹 SaaS입니다. (PC · 태블릿 · 모바일 대응)

## 기술 스택

- **Frontend**: React 19, TypeScript (Strict Mode), Vite 7 (Rollup 번들러)
- **Styling**: Vanilla Extract (타입 안전 CSS-in-TS), Lucide Icons
- **SaaS Backend**: Supabase (Auth + PostgreSQL RLS), Vercel Serverless Functions (`api/`)
- **Code Quality**: Biome (린터 + 포매터, `noExplicitAny` & `noDefaultExport` 강제)

## 빠른 시작

```bash
pnpm install
pnpm dev
```

## Supabase 클라우드 동기화 연동

환경 변수 없이도 브라우저 `LocalStorage` 데모 모드로 즉시 동작합니다. 클라우드 동기화를 활성화하려면:

1. `.env.example`을 `.env.local`로 복사하고 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 입력
2. Supabase SQL Editor에서 `supabase/migrations/0001_init_schema.sql` 실행
3. Vercel 프로젝트 환경 변수에도 동일하게 등록 후 배포

## 주요 스크립트

- `pnpm dev`: Vite 개발 서버 실행
- `pnpm typecheck`: TypeScript 엄격 타입 검사
- `pnpm lint`: Biome 린트 검사
- `pnpm build`: TypeScript 빌드 검사 + Vite 7(Rollup) 프로덕션 번들링
