"use client";

import { useEffect, useRef, useState } from "react";

interface CountdownResult {
  formatted: string;
  percentage: number;
  isExpired: boolean;
  totalSeconds: number;
}

function getSnapshot(expirationDate: string, startDate?: string): CountdownResult {
  const now   = Date.now();
  const end   = new Date(expirationDate).getTime();
  const start = startDate
    ? new Date(startDate).getTime()
    : end - 7 * 24 * 60 * 60 * 1000;

  const remaining  = Math.max(0, end - now);
  const total      = Math.max(1, end - start);
  const elapsed    = total - remaining;
  const percentage = Math.min(100, Math.round((elapsed / total) * 100));
  const totalSeconds = Math.floor(remaining / 1000);
  const isExpired  = remaining === 0;

  return { formatted: formatRemaining(remaining), percentage, isExpired, totalSeconds };
}

export function useCountdown(
  expirationDate: string,
  startDate?: string
): CountdownResult {
  const [state, setState] = useState<CountdownResult>(() =>
    getSnapshot(expirationDate, startDate)
  );

  // Keep refs so the interval always reads the latest values
  const expirationRef = useRef(expirationDate);
  const startRef      = useRef(startDate);

  // When the date prop changes (e.g. item was edited), sync refs AND force
  // an immediate re-snapshot so the display updates right away
  useEffect(() => {
    expirationRef.current = expirationDate;
    startRef.current      = startDate;
    setState(getSnapshot(expirationDate, startDate));
  }, [expirationDate, startDate]);

  useEffect(() => {
    const tick = () => {
      const snap = getSnapshot(expirationRef.current, startRef.current);
      setState(snap);
      if (snap.isExpired) clearInterval(id);
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
    // intentionally empty deps — interval reads from refs, not stale closures
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return "Terminé";
  const totalSeconds = Math.floor(ms / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0)  return `${days}j ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

export function getColor(percentage: number): string {
  if (percentage >= 80) return "bg-destructive";
  if (percentage >= 60) return "bg-yellow-400";
  return "bg-green-500";
}