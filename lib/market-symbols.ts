// ────────────────────────────────────────────
// 지표 ID → API 심볼 매핑
// ────────────────────────────────────────────
//
// 데이터 소스:
//  - yahoo   : Yahoo Finance (v8/finance/chart, 무료)
//  - fred    : FRED API (api.stlouisfed.org, 무료 키 필요)
//  - bok     : 한국은행 ECOS API (ecos.bok.or.kr, 무료 키 필요)
//  - manual  : 자동 수집 불가 — 수기 입력 필요
//
// transform:
//  - "pct_yoy" : 인덱스 레벨 시계열 → 전년동기비 % (CPI, PCE 등)
//  - "diff"    : 레벨 시계열 → 전월 증감 (비농업 고용 등)
// ────────────────────────────────────────────

export type DataSource = "yahoo" | "fred" | "bok" | "manual";

export interface SymbolMapping {
  /** dummy-data.ts의 EconomicIndicator.id와 반드시 일치해야 함 */
  indicatorId: string;
  source: DataSource;
  symbol: string;
  yahooRange?: string;
  yahooInterval?: string;
  fredObservationStart?: string;
  bokStatCode?: string;
  bokCycle?: "D" | "M" | "Q" | "A";
  transform?: "multiply100" | "divide100" | "none" | "pct_yoy" | "diff";
  fallbackId?: string;
}

// ── 국내 지표 ──────────────────────────────

export const DOMESTIC_SYMBOLS: SymbolMapping[] = [
  // 주가
  {
    indicatorId: "kospi",
    source: "yahoo",
    symbol: "^KS11",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "kosdaq",
    source: "yahoo",
    symbol: "^KQ11",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "kospi200",
    source: "yahoo",
    symbol: "^KS200",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // 환율 (ID를 dummy-data.ts와 일치)
  {
    indicatorId: "krw-usd",
    source: "yahoo",
    symbol: "KRW=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "krw-eur",
    source: "yahoo",
    symbol: "EURKRW=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "krw-jpy",
    source: "yahoo",
    symbol: "JPYKRW=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "cnykrw",
    source: "yahoo",
    symbol: "CNYKRW=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // 금리 — BOK (한국은행)
  {
    indicatorId: "kor-base-rate",
    source: "bok",
    symbol: "722Y001/0101000",
    bokStatCode: "722Y001",
    bokCycle: "D",
  },
  {
    indicatorId: "ktb-3m",
    source: "bok",
    symbol: "817Y002/010100000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "ktb-2y",
    source: "bok",
    symbol: "817Y002/010200000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "kor-3y-bond",
    source: "bok",
    symbol: "817Y002/010300000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "ktb-5y",
    source: "bok",
    symbol: "817Y002/010500000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "kor-10y-bond",
    source: "bok",
    symbol: "817Y002/010600000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "cd-91d",
    source: "bok",
    symbol: "817Y002/010400000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  {
    indicatorId: "corp-aa",
    source: "bok",
    symbol: "817Y002/010700000",
    bokStatCode: "817Y002",
    bokCycle: "D",
  },
  // 물가 — 통계청/BOK (월간, BOK ECOS가 YoY% 직접 제공)
  {
    indicatorId: "kor-cpi",
    source: "bok",
    symbol: "901Y009/0",
    bokStatCode: "901Y009",
    bokCycle: "M",
  },
  {
    indicatorId: "kor-ppi",
    source: "bok",
    symbol: "404Y014/4900000",
    bokStatCode: "404Y014",
    bokCycle: "M",
  },
  // 성장 — BOK (분기, BOK ECOS가 성장률 직접 제공)
  {
    indicatorId: "kor-gdp",
    source: "bok",
    symbol: "200Y002/10101",
    bokStatCode: "200Y002",
    bokCycle: "Q",
  },
  {
    indicatorId: "ip-kr",
    source: "bok",
    symbol: "301Y013/I37000",
    bokStatCode: "301Y013",
    bokCycle: "M",
  },
  // 고용 — 통계청 (월간)
  {
    indicatorId: "kor-unemployment",
    source: "bok",
    symbol: "901Y028/L",
    bokStatCode: "901Y028",
    bokCycle: "M",
  },
  // 기타
  {
    indicatorId: "kor-m2",
    source: "bok",
    symbol: "101Y003/AAAA00",
    bokStatCode: "101Y003",
    bokCycle: "M",
  },
  {
    indicatorId: "kor-current-account",
    source: "bok",
    symbol: "403Y003/S10000",
    bokStatCode: "403Y003",
    bokCycle: "M",
  },
];

// ── 해외 지표 ──────────────────────────────

export const FOREIGN_SYMBOLS: SymbolMapping[] = [
  // 주가
  {
    indicatorId: "sp500",
    source: "yahoo",
    symbol: "^GSPC",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "nasdaq",
    source: "yahoo",
    symbol: "^IXIC",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "dow",
    source: "yahoo",
    symbol: "^DJI",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // SSE(상하이종합)와 CSI 300은 별개 — 올바른 심볼 000300.SS 사용
  {
    indicatorId: "china-csi300",
    source: "yahoo",
    symbol: "000300.SS",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "nikkei",
    source: "yahoo",
    symbol: "^N225",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "ftse",
    source: "yahoo",
    symbol: "^FTSE",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "dax",
    source: "yahoo",
    symbol: "^GDAXI",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "vix",
    source: "yahoo",
    symbol: "^VIX",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "eurostoxx50",
    source: "yahoo",
    symbol: "^STOXX50E",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // 환율 (달러 기준)
  {
    indicatorId: "eur-usd",
    source: "yahoo",
    symbol: "EURUSD=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "usd-jpy",
    source: "yahoo",
    symbol: "USDJPY=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "usdcny",
    source: "yahoo",
    symbol: "USDCNY=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "gbpusd",
    source: "yahoo",
    symbol: "GBPUSD=X",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "dxy",
    source: "yahoo",
    symbol: "DX-Y.NYB",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // 금리 — FRED
  {
    indicatorId: "jp-10y",
    source: "fred",
    symbol: "IRLTLT01JPM156N",
    fredObservationStart: "2015-01-01",
  },
  // 연방기금금리 — EFFR (실제 실행금리, 일별)
  {
    indicatorId: "fed-rate",
    source: "fred",
    symbol: "EFFR",
    fredObservationStart: "2015-01-01",
  },
  {
    indicatorId: "us-2y",
    source: "fred",
    symbol: "DGS2",
    fredObservationStart: "2015-01-01",
  },
  {
    indicatorId: "us-10y",
    source: "fred",
    symbol: "DGS10",
    fredObservationStart: "2015-01-01",
  },
  {
    indicatorId: "us-30y",
    source: "fred",
    symbol: "DGS30",
    fredObservationStart: "2015-01-01",
  },
  {
    indicatorId: "tips-10y",
    source: "fred",
    symbol: "DFII10",
    fredObservationStart: "2015-01-01",
  },
  {
    indicatorId: "sofr",
    source: "fred",
    symbol: "SOFR",
    fredObservationStart: "2015-01-01",
  },
  // 원자재
  {
    indicatorId: "wti",
    source: "yahoo",
    symbol: "CL=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "brent",
    source: "yahoo",
    symbol: "BZ=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "gold",
    source: "yahoo",
    symbol: "GC=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "silver",
    source: "yahoo",
    symbol: "SI=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "copper",
    source: "yahoo",
    symbol: "HG=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  {
    indicatorId: "natgas",
    source: "yahoo",
    symbol: "NG=F",
    yahooRange: "10y",
    yahooInterval: "1d",
  },
  // 미국 경제지표 — FRED
  // CPI: CPIAUCSL은 인덱스 레벨 → pct_yoy transform으로 전년비 % 변환
  {
    indicatorId: "us-cpi",
    source: "fred",
    symbol: "CPIAUCSL",
    fredObservationStart: "2014-01-01",
    transform: "pct_yoy",
  },
  // Core PCE: PCEPILFE는 인덱스 레벨 → pct_yoy transform
  {
    indicatorId: "us-pce",
    source: "fred",
    symbol: "PCEPILFE",
    fredObservationStart: "2014-01-01",
    transform: "pct_yoy",
  },
  // GDP: A191RL1Q225SBEA는 이미 QoQ 연율 성장률(%) — transform 불필요
  {
    indicatorId: "us-gdp",
    source: "fred",
    symbol: "A191RL1Q225SBEA",
    fredObservationStart: "2015-01-01",
  },
  // 실업률: UNRATE는 이미 % 직접 제공
  {
    indicatorId: "us-unemployment",
    source: "fred",
    symbol: "UNRATE",
    fredObservationStart: "2015-01-01",
  },
  // 비농업 고용: PAYEMS는 레벨(천 명) → diff transform으로 전월 증감 변환
  {
    indicatorId: "us-nonfarm",
    source: "fred",
    symbol: "PAYEMS",
    fredObservationStart: "2015-01-01",
    transform: "diff",
  },
  {
    indicatorId: "ism-mfg",
    source: "manual",
    symbol: "ISM_MFG",
  },
  {
    indicatorId: "ism-svc",
    source: "manual",
    symbol: "ISM_SVC",
  },
];

// ── 통합 조회 맵 ───────────────────────────

const _ALL_SYMBOLS = [...DOMESTIC_SYMBOLS, ...FOREIGN_SYMBOLS];

export function getSymbolMapping(indicatorId: string): SymbolMapping | undefined {
  return _ALL_SYMBOLS.find((s) => s.indicatorId === indicatorId);
}

export function allYahooSymbols(): string[] {
  return [
    ...new Set(
      _ALL_SYMBOLS
        .filter((s) => s.source === "yahoo")
        .map((s) => s.symbol)
    ),
  ];
}

export function allFredSeries(): string[] {
  return [
    ...new Set(
      _ALL_SYMBOLS
        .filter((s) => s.source === "fred")
        .map((s) => s.symbol)
    ),
  ];
}
