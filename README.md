# Dividend Investor MVP (US Stocks/ETF)

Next.js 14 + TypeScript + Tailwind + Supabase Auth + Prisma(Postgres) 기반 MVP입니다.

## 1) 프로젝트 폴더 구조 + DB 스키마 제안

```txt
src/
  app/
    dashboard, holdings, explore, securities/[ticker], login
    api/
      holdings, search, securities/[ticker], calendar
      cron/popularity, cron/alerts
  lib/
    auth/ (supabase client + actions)
    db/ (prisma client)
    providers/ (DataProvider interface + mock + alpha_vantage)
    services/ (analytics, market-data cache, calendar, popularity, alerts)
    email/ (EmailSender interface + mock)
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/
  dividend-analytics.test.ts
.github/workflows/
  daily-jobs.yml
```

핵심 DB 테이블:
- `securities`
- `user_holdings`
- `dividend_events`
- `prices_daily`
- `provider_cache`
- `popularity_metrics`

모든 날짜는 UTC 저장을 전제로 설계되어 있습니다.

## 2) 작은 PR 단위 구현 순서

1. **PR-1 (Foundation)**: Next.js/Tailwind/Prisma/Supabase Auth skeleton + schema/migration/seed
2. **PR-2 (Core Domain)**: 배당 통계 순수함수, 주기 추정/다음 지급일 예측 테스트
3. **PR-3 (Provider Layer)**: DataProvider 추상화 + mock + alpha_vantage(재시도/백오프/캐시)
4. **PR-4 (Product Features)**: holdings CRUD, dashboard/calendar, security detail/search
5. **PR-5 (Growth + Ops)**: 인기 종목 Top20 + popularity 배치 + email alerts cron

## 3) 단계별 생성 파일

- Foundation: `package.json`, `tailwind.config.ts`, `prisma/schema.prisma`, `prisma/migrations/*`, `prisma/seed.ts`
- Domain: `src/lib/services/dividend-analytics.ts`, `tests/dividend-analytics.test.ts`
- Provider: `src/lib/providers/*`, `src/lib/services/market-data-service.ts`
- Features: `src/app/dashboard/page.tsx`, `src/app/holdings/*`, `src/app/explore/page.tsx`, `src/app/securities/[ticker]/page.tsx`
- Batch/alerts: `src/lib/services/popularity.ts`, `src/lib/services/alerts.ts`, `src/app/api/cron/*`, `.github/workflows/daily-jobs.yml`

## 실행 방법

1. 의존성 설치
```bash
npm install
```
2. 환경변수 설정
```bash
cp .env.example .env
```
3. Prisma 클라이언트/마이그레이션/시드
```bash
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
```
4. 개발 서버 실행
```bash
npm run dev
```

## 테스트

```bash
npm run test
```

## 배포

- Vercel 배포 기준
- GitHub Actions cron(`.github/workflows/daily-jobs.yml`)에서 `/api/cron/popularity`, `/api/cron/alerts` 호출
- `APP_BASE_URL`, `CRON_SECRET`를 GitHub Secrets에 설정
