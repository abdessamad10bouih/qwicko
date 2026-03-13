"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ProductInterface } from "@/types";

interface BidEntry {
  userId: string;
  amount: number;
  placedAt: string;
}

interface LiveBidState {
  currentPrice: number;
  bidHistory: BidEntry[];
  status: ProductInterface["status"];
  expirationDate: string;
  displayStartTime?: string;
  winnerId: string | null;
  isLoading: boolean;
  newBidFlash: boolean;
}

const POLL_INTERVAL = 4000;

export function useLiveBids(
  itemId: string,
  initial: {
    currentPrice: number;
    bidHistory: BidEntry[];
    status: ProductInterface["status"];
    expirationDate: string;
    displayStartTime?: string;
  }
): LiveBidState & { refetch: () => Promise<void> } {
  const [currentPrice, setCurrentPrice] = useState(initial.currentPrice);
  const [bidHistory, setBidHistory] = useState<BidEntry[]>(initial.bidHistory);
  const [status, setStatus] = useState(initial.status);
  const [expirationDate, setExpirationDate] = useState(initial.expirationDate);
  const [displayStartTime, setDisplayStartTime] = useState(initial.displayStartTime);
  const [isLoading, setIsLoading] = useState(false);
  const [newBidFlash, setNewBidFlash] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  const prevCountRef = useRef(initial.bidHistory.length);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const fetch_ = useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    try {
      const res = await fetch(`/api/items/${itemId}/live`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();

      setCurrentPrice(data.currentPrice);
      setStatus(data.status);
      if (data.winnerId) setWinnerId(data.winnerId);

      if (data.expirationDate) setExpirationDate(data.expirationDate);
      if (data.displayStartTime) setDisplayStartTime(data.displayStartTime);

      if (data.bidHistory.length > prevCountRef.current) {
        setNewBidFlash(true);
        setTimeout(() => setNewBidFlash(false), 2000);
      }
      prevCountRef.current = data.bidHistory.length;

      setBidHistory(
        [...data.bidHistory].sort(
          (a: BidEntry, b: BidEntry) =>
            new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
        )
      );
    } catch (_) {

    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (status !== "active") return;
    fetch_();
    pollRef.current = setInterval(() => fetch_(), POLL_INTERVAL);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetch_, status]);

  useEffect(() => {
    if (status !== "active" && pollRef.current) clearInterval(pollRef.current);
  }, [status]);

  return {
    currentPrice,
    bidHistory,
    status,
    expirationDate,
    displayStartTime,
    winnerId,
    isLoading,
    newBidFlash,
    refetch: () => fetch_(true),
  };
}