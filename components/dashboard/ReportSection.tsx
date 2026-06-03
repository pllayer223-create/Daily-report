"use client";

import { useMemo, useState } from "react";
import { Printer, X } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { domesticIndicators as _dummyDomestic, foreignIndicators as _dummyForeign } from "@/lib/dummy-data";
import type { EconomicIndicator, DataPoint } from "@/lib/types";

// ── 헬퍼 ──────────────────────────────────────

function buildMap(list: EconomicIndicator[]): Record<string, EconomicIndicator> {
  return Object.fromEntries(list.map((i) => [i.id, i]));
}

function fmtVal(v: number, unit: string): string {
  return `${v.toLocaleString("ko-KR", { maximumFractionDigits: 2 })} ${unit}`;
}
function fmtAbs(v: number): string {
  return `${v > 0 ? "+" : ""}${v.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}`;
}
function fmtPct(v: number | null): string {
  if (v == null) return "-";
  return `${v > 0 ? "+" : ""}${v.toFixed(2)}%`;
}
/** bp 포맷: abs (현재 - 과거) × 100 */
function fmtBp(abs: number | null): string {
  if (abs == null) return "-";
  const bp = abs * 100;
  return `${bp > 0 ? "+" : ""}${bp.toFixed(1)}bp`;
}
function trendColor(v: number | null): string {
  if (v == null) return "#94a3b8";
  return v > 0 ? "#22c55e" : v < 0 ? "#ef4444" : "#94a3b8";
}

/** timeSeries에서 targetDateStr 이하 최신값 */
function findValueOnOrBefore(series: DataPoint[], targetDateStr: string): number | null {
  let result: number | null = null;
  for (const p of series) {
    if (p.date <= targetDateStr) result = p.value;
    else break;
  }
  return result;
}

/** daysBack 일 전 대비 변화 계산 */
function calcPeriodChange(
  series: DataPoint[],
  current: number,
  referenceDate: string,
  daysBack: number
): { abs: number; pct: number } | null {
  const ref = new Date(referenceDate + "T00:00:00");
  ref.setDate(ref.getDate() - daysBack);
  const targetStr = ref.toISOString().slice(0, 10);
  const past = findValueOnOrBefore(series, targetStr);
  if (past == null || past === 0) return null;
  const abs = current - past;
  const pct = (abs / Math.abs(past)) * 100;
  return { abs: Math.round(abs * 10000) / 10000, pct: Math.round(pct * 100) / 100 };
}

// ── 섹션 정의 (출처 제거) ─────────────────────

type SectionMode = "rate" | "pct";

const SECTIONS: { domestic: { title: string; mode: SectionMode; ids: string[] }[]; foreign: { title: string; mode: SectionMode; ids: string[] }[] } = {
  domestic: [
    { title: "국내 금리",      mode: "rate", ids: ["kor-base-rate", "mss-1y", "cd-91d", "cp-91d", "kor-3y-bond", "kor-10y-bond", "ktb-30y"] },
    { title: "국내 주식 · 환율", mode: "pct",  ids: ["kospi", "kosdaq", "krw-usd", "krw-eur", "krw-jpy"] },
    { title: "국내 기타",      mode: "pct",  ids: ["kor-m2", "kor-household-debt", "kor-current-account", "kor-investor-deposit", "apt-price-kr"] },
  ],
  foreign: [
    { title: "해외 금리",                  mode: "rate", ids: ["fed-rate", "us-2y", "us-10y", "us-30y", "jp-10y"] },
    { title: "해외 주식 · 환율 · 암호화폐", mode: "pct",  ids: ["sp500", "nasdaq", "nikkei", "eurostoxx50", "china-csi300", "dxy", "eur-usd", "usd-jpy", "bitcoin"] },
    { title: "상품 · 기타",               mode: "pct",  ids: ["wti", "brent", "gold", "lithium-carbonate", "vix"] },
  ],
};

// ── 차트 팝업 ─────────────────────────────────

function ChartModal({ ind, onClose }: { ind: EconomicIndicator; onClose: () => void }) {
  // 5년치
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 5);
  const cutStr = cutoff.toISOString().slice(0, 10);
  const chartData = ind.timeSeries.filter((p) => p.date >= cutStr);

  const color = ind.trend === "up" ? "#22c55e" : ind.trend === "down" ? "#ef4444" : "#60a5fa";
  const vals = chartData.map((p) => p.value);
  const minVal = vals.length ? Math.min(...vals) : 0;
  const maxVal = vals.length ? Math.max(...vals) : 1;
  const pad = (maxVal - minVal) * 0.1 || 1;

  const monthly = calcPeriodChange(ind.timeSeries, ind.currentValue, ind.updatedAt, 30);
  const yearly  = calcPeriodChange(ind.timeSeries, ind.currentValue, ind.updatedAt, 365);

  const statItems = [
    { label: "전일비", abs: ind.changeAbs, pct: ind.changePct },
    ...(monthly ? [{ label: "전월비", abs: monthly.abs, pct: monthly.pct }] : []),
    ...(yearly  ? [{ label: "전년비", abs: yearly.abs,  pct: yearly.pct  }] : []),
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.6)", zIndex: 9999,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: "12px", padding: "20px",
          width: "700px", maxWidth: "95vw",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div>
            <span style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "15px" }}>
              {ind.nameKo}
            </span>
            <span style={{ color: "var(--text-muted)", fontSize: "11px", marginLeft: "8px" }}>
              {ind.name}
            </span>
            <div style={{ color: "var(--text-muted)", fontSize: "10px", marginTop: "2px" }}>
              기준일: {ind.updatedAt}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ textAlign: "right" }}>
              <span style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "20px" }}>
                {ind.currentValue.toLocaleString("ko-KR", { maximumFractionDigits: 4 })}
              </span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)", marginLeft: "3px" }}>
                {ind.unit}
              </span>
            </div>
            <button
              onClick={onClose}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: "4px" }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 차트 */}
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: "#64748b" }}
                tickFormatter={(v) => v.slice(2, 7)}
                interval={Math.floor(chartData.length / 6)}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "#64748b" }}
                width={60}
                domain={[minVal - pad, maxVal + pad]}
                tickFormatter={(v) => v.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--bg-card)", border: "1px solid var(--border)",
                  borderRadius: "8px", fontSize: "11px",
                }}
                formatter={(v: number) => [
                  `${v.toLocaleString("ko-KR", { maximumFractionDigits: 4 })} ${ind.unit}`,
                  ind.nameKo,
                ]}
              />
              <ReferenceLine y={ind.currentValue} stroke={color} strokeDasharray="3 3" strokeOpacity={0.5} />
              <Line type="monotone" dataKey="value" stroke={color} dot={false} strokeWidth={1.8} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{
            height: 260, display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--text-muted)", fontSize: "12px",
          }}>
            시계열 데이터 없음
          </div>
        )}

        {/* 통계 요약 */}
        <div style={{
          display: "flex", gap: "24px", marginTop: "14px",
          justifyContent: "center", paddingTop: "12px",
          borderTop: "1px solid var(--border)",
        }}>
          {statItems.map(({ label, abs, pct }) => {
            const c = trendColor(abs);
            return (
              <div key={label} style={{ textAlign: "center", minWidth: "80px" }}>
                <div style={{ color: "var(--text-muted)", fontSize: "10px", marginBottom: "3px" }}>{label}</div>
                <div style={{ color: c, fontSize: "13px", fontWeight: 700 }}>
                  {fmtAbs(abs)}
                </div>
                <div style={{ color: c, fontSize: "11px" }}>{fmtPct(pct)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── 데이터 행 ────────────────────────────────

function DataRow({
  ind,
  mode,
  onChartClick,
}: {
  ind: EconomicIndicator;
  mode: SectionMode;
  onChartClick: (ind: EconomicIndicator) => void;
}) {
  const color = trendColor(ind.changeAbs);
  const monthly = calcPeriodChange(ind.timeSeries, ind.currentValue, ind.updatedAt, 30);
  const yearly  = calcPeriodChange(ind.timeSeries, ind.currentValue, ind.updatedAt, 365);

  // 모드별 표시값 계산
  const d1 = mode === "rate" ? fmtBp(ind.changeAbs)       : fmtPct(ind.changePct);
  const m1 = mode === "rate" ? fmtBp(monthly?.abs ?? null) : (monthly ? fmtPct(monthly.pct) : "-");
  const y1 = mode === "rate" ? fmtBp(yearly?.abs  ?? null) : (yearly  ? fmtPct(yearly.pct)  : "-");

  const mColor = trendColor(mode === "rate" ? (monthly?.abs ?? null) : (monthly?.pct ?? null));
  const yColor = trendColor(mode === "rate" ? (yearly?.abs  ?? null) : (yearly?.pct  ?? null));

  return (
    <tr
      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer", transition: "background 0.1s" }}
      onClick={() => onChartClick(ind)}
      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "rgba(59,130,246,0.07)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "transparent"; }}
    >
      {/* 지표명 */}
      <td style={{ padding: "6px 10px", textAlign: "left" }}>
        <span style={{ color: "#93c5fd", fontWeight: 600, fontSize: "11px" }}>{ind.nameKo}</span>
        <span style={{ color: "var(--text-muted)", fontSize: "9px", marginLeft: "4px" }}>{ind.name}</span>
      </td>

      {/* 현재값 */}
      <td style={{ padding: "6px 10px", textAlign: "right", color: "var(--text-primary)", fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap" }}>
        {fmtVal(ind.currentValue, ind.unit)}
      </td>

      {/* 전일비 */}
      <td style={{ padding: "6px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ color, fontSize: "11px", fontWeight: 700 }}>{d1}</span>
      </td>

      {/* 전월비 */}
      <td style={{ padding: "6px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ color: mColor, fontSize: "11px", fontWeight: 600 }}>{m1}</span>
      </td>

      {/* 전년비 */}
      <td style={{ padding: "6px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ color: yColor, fontSize: "11px", fontWeight: 600 }}>{y1}</span>
      </td>
    </tr>
  );
}

// ── 섹션 카드 ────────────────────────────────

function SectionCard({
  title,
  mode,
  ids,
  map,
  onChartClick,
}: {
  title: string;
  mode: SectionMode;
  ids: string[];
  map: Record<string, EconomicIndicator>;
  onChartClick: (ind: EconomicIndicator) => void;
}) {
  const rows = ids.map((id) => map[id]).filter(Boolean);
  const unit = mode === "rate" ? "bp" : "%";
  const headers = ["구분", "현재", `전일비(${unit})`, `전월비(${unit})`, `전년비(${unit})`];

  return (
    <div style={{
      background: "var(--bg-card)", border: "1px solid var(--border)",
      borderRadius: "10px", overflow: "hidden", marginBottom: "10px",
    }}>
      {/* 헤더 */}
      <div style={{ background: "linear-gradient(90deg, #1e3a8a 0%, #1d4ed8 100%)", padding: "7px 12px" }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: "11px", letterSpacing: "0.4px" }}>{title}</span>
      </div>

      {/* 테이블 */}
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
        <thead>
          <tr style={{ background: "rgba(30,58,138,0.12)", borderBottom: "1px solid var(--border)" }}>
            {headers.map((h, i) => (
              <th
                key={h}
                style={{
                  padding: "5px 10px", color: "#93c5fd", fontWeight: 700,
                  fontSize: "10px", textAlign: i === 0 ? "left" : "right", whiteSpace: "nowrap",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((ind) => (
            <DataRow key={ind.id} ind={ind} mode={mode} onChartClick={onChartClick} />
          ))}
        </tbody>
      </table>

      {rows.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: "11px", textAlign: "center", padding: "12px" }}>
          데이터 없음
        </p>
      )}
    </div>
  );
}

// ── KPI 카드 ──────────────────────────────────

function KpiCard({ ind, onChartClick }: { ind: EconomicIndicator; onChartClick: (ind: EconomicIndicator) => void }) {
  const color = trendColor(ind.changeAbs);

  return (
    <div
      onClick={() => onChartClick(ind)}
      style={{
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: "8px", padding: "10px 12px",
        textAlign: "center", flex: 1, minWidth: "100px", cursor: "pointer",
        transition: "border-color 0.15s",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(59,130,246,0.4)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
    >
      <div style={{ color: "var(--text-muted)", fontSize: "10px", marginBottom: "3px" }}>
        {ind.nameKo}
      </div>
      <div style={{ color: "var(--text-primary)", fontSize: "16px", fontWeight: 700, lineHeight: 1 }}>
        {ind.currentValue.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}
        <span style={{ fontSize: "10px", color: "var(--text-muted)", marginLeft: "2px" }}>{ind.unit}</span>
      </div>
      <div style={{ color, fontSize: "10px", marginTop: "3px", fontWeight: 600 }}>
        {fmtAbs(ind.changeAbs)} ({fmtPct(ind.changePct)})
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ─────────────────────────────

interface ReportSectionProps {
  indicators?: EconomicIndicator[];
  date?: string;
}

export default function ReportSection({ indicators, date }: ReportSectionProps) {
  const [selectedInd, setSelectedInd] = useState<EconomicIndicator | null>(null);

  const sourceIndicators = indicators ?? [..._dummyDomestic, ..._dummyForeign];
  const allMap = useMemo(() => buildMap(sourceIndicators), [indicators]);

  const KPI_IDS = ["kospi", "krw-usd", "kor-3y-bond", "us-10y", "dxy", "wti", "gold", "vix"];

  const dateStr = date
    ? new Date(date + "T00:00:00").toLocaleDateString("ko-KR", {
        year: "numeric", month: "long", day: "numeric", weekday: "short",
      })
    : new Date().toLocaleDateString("ko-KR", {
        year: "numeric", month: "long", day: "numeric", weekday: "short",
      });

  return (
    <div style={{ maxWidth: "1200px" }}>
      {/* 차트 팝업 */}
      {selectedInd && <ChartModal ind={selectedInd} onClose={() => setSelectedInd(null)} />}

      {/* 리포트 헤더 */}
      <div style={{
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: "10px", padding: "12px 18px", marginBottom: "12px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        borderBottom: "3px solid #1d4ed8",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "8px",
            background: "#1e3a8a", display: "flex", alignItems: "center",
            justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: "18px",
          }}>
            M
          </div>
          <div>
            <div style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "16px", letterSpacing: "1px" }}>
              MARKET DAILY
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: "10px" }}>재무실 자금운용본부</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: "#60a5fa", fontWeight: 700, fontSize: "14px" }}>{dateStr}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "10px" }}>기준일</div>
          </div>
          <button
            onClick={() => window.print()}
            style={{
              display: "flex", alignItems: "center", gap: "5px",
              background: "rgba(29,78,216,0.15)", border: "1px solid rgba(29,78,216,0.3)",
              color: "#60a5fa", borderRadius: "7px", padding: "6px 12px",
              fontSize: "11px", cursor: "pointer", fontWeight: 600,
            }}
          >
            <Printer size={13} />
            인쇄
          </button>
        </div>
      </div>

      {/* KPI 요약 바 */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
        {KPI_IDS.map((id) => allMap[id] && (
          <KpiCard key={id} ind={allMap[id]} onChartClick={setSelectedInd} />
        ))}
      </div>

      {/* 2컬럼 본문 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "start" }}>
        <div>
          {SECTIONS.domestic.map((sec) => (
            <SectionCard key={sec.title} {...sec} map={allMap} onChartClick={setSelectedInd} />
          ))}
        </div>
        <div>
          {SECTIONS.foreign.map((sec) => (
            <SectionCard key={sec.title} {...sec} map={allMap} onChartClick={setSelectedInd} />
          ))}
        </div>
      </div>

      {/* 푸터 */}
      <div style={{
        borderTop: "1px solid var(--border)", padding: "10px 0", marginTop: "12px",
        textAlign: "center", color: "var(--text-muted)", fontSize: "10px", fontStyle: "italic",
      }}>
        Market Daily · 재무실 자금운용본부 · 출처: KRX, FRED, Yahoo Finance, 한국은행, 통계청
      </div>

      {/* 인쇄 스타일 */}
      <style>{`
        @media print {
          body { background: #fff !important; color: #111 !important; }
          .sidebar-item, header, footer { display: none !important; }
        }
      `}</style>
    </div>
  );
}
