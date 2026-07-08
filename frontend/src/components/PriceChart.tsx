"use client";

import { useEffect, useRef, useState } from "react";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  AreaSeriesPartialOptions,
  AreaSeries,
  UTCTimestamp,
} from "lightweight-charts";
import { curveAbi } from "@/lib/abi";
import { formatUsd, ethToUsd } from "@/lib/market";

type Props = {
  curve?: `0x${string}`;
  symbol: string;
  preview?: boolean;
  demoMcapUsd?: number;
};

type Point = { time: UTCTimestamp; value: number };
type Timeframe = "5m" | "15m" | "1H" | "4H" | "1D";

const TIMEFRAMES: { id: Timeframe; label: string; maxPoints: number }[] = [
  { id: "5m", label: "5m", maxPoints: 20 },
  { id: "15m", label: "15m", maxPoints: 40 },
  { id: "1H", label: "1H", maxPoints: 60 },
  { id: "4H", label: "4H", maxPoints: 90 },
  { id: "1D", label: "1D", maxPoints: 120 },
];

function demoHistory(base: number): Point[] {
  const now = Math.floor(Date.now() / 1000);
  return Array.from({ length: 48 }, (_, i) => ({
    time: (now - (48 - i) * 300) as UTCTimestamp,
    value: base * (0.7 + (i / 48) * 0.45 + Math.sin(i / 4) * 0.05),
  }));
}

export function PriceChart({ curve, symbol, preview, demoMcapUsd }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const [history, setHistory] = useState<Point[]>(() =>
    preview && demoMcapUsd ? demoHistory(demoMcapUsd) : [],
  );
  const [timeframe, setTimeframe] = useState<Timeframe>("1H");

  const { data: mcapWei } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "getMarketCapEth",
    chainId: 4663,
    query: { enabled: !!curve && !preview, refetchInterval: 8_000 },
  });

  const { data: state } = useReadContract({
    address: curve,
    abi: curveAbi,
    functionName: "curveState",
    chainId: 4663,
    query: { enabled: !!curve && !preview, refetchInterval: 8_000 },
  });

  useEffect(() => {
    if (preview || mcapWei == null) return;
    const value = ethToUsd(Number(formatEther(mcapWei)));
    if (!Number.isFinite(value)) return;
    const time = Math.floor(Date.now() / 1000) as UTCTimestamp;
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.time === time && last.value === value) return prev;
      return [...prev, { time, value }].slice(-240);
    });
  }, [mcapWei, preview]);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#a8a29e",
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.04)" },
      },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.06)" },
      timeScale: { borderColor: "rgba(255,255,255,0.06)", timeVisible: true },
      crosshair: {
        vertLine: { color: "rgba(249,115,22,0.4)" },
        horzLine: { color: "rgba(249,115,22,0.4)" },
      },
    });

    const seriesOptions: AreaSeriesPartialOptions = {
      lineColor: "#f97316",
      topColor: "rgba(249, 115, 22, 0.35)",
      bottomColor: "rgba(249, 115, 22, 0)",
      lineWidth: 2,
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
    };

    const series = chart.addSeries(AreaSeries, seriesOptions);
    chartRef.current = chart;
    seriesRef.current = series;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  const maxPoints = TIMEFRAMES.find((t) => t.id === timeframe)?.maxPoints ?? 60;
  const visible = history.slice(-maxPoints);

  useEffect(() => {
    if (!seriesRef.current) return;
    if (visible.length < 2) {
      seriesRef.current.setData([]);
      return;
    }
    seriesRef.current.setData(visible);
    chartRef.current?.timeScale().fitContent();
  }, [visible]);

  const mcapUsd = preview
    ? demoMcapUsd ?? 0
    : mcapWei != null
      ? ethToUsd(Number(formatEther(mcapWei)))
      : 0;
  const pct =
    state && state[2] > BigInt(0)
      ? Math.min(100, (Number(formatEther(state[0])) / Number(formatEther(state[2]))) * 100)
      : preview
        ? 42
        : 0;

  return (
    <div className="token-chart-panel">
      <div className="token-chart-head">
        <div>
          <p className="token-chart-label">Market cap</p>
          <p className="token-chart-mcap">{mcapUsd > 0 ? formatUsd(mcapUsd) : "—"}</p>
        </div>
        <div className="token-chart-meta">
          <div>
            <span className="token-chart-meta-label">Graduation</span>
            <span className="mono text-accent">{pct.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="token-chart-timeframes">
        {TIMEFRAMES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`token-chart-tf ${timeframe === t.id ? "token-chart-tf-active" : ""}`}
            onClick={() => setTimeframe(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div ref={containerRef} className="token-chart-canvas" />

      {visible.length < 2 && !preview && (
        <p className="token-chart-empty">Collecting live market cap samples…</p>
      )}

      <p className="token-chart-foot">
        ${symbol} market cap (USD est.) · {preview ? "sample chart" : "updates every 8s"}
      </p>
    </div>
  );
}
