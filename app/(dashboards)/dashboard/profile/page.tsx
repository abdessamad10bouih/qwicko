"use client";

import UserDashboardCard from "@/components/cards/user dashboard/UserDashboardCard";
import AuctionHistory from "@/components/pages/dashboard/profile/AuctionHistory";
import DashboardHeader from "@/components/pages/dashboard/profile/DashboardHeader";
import PersonalInformations from "@/components/pages/dashboard/profile/PersonalInformations";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { FaWallet } from "react-icons/fa6";
import { LuTrophy } from "react-icons/lu";
import { MdOutlineGavel, MdSell } from "react-icons/md";

interface ItemFromAPI {
  _id: string;
  status: "active" | "sold" | "expired" | "draft" | "cancelled";
  bidHistory?: { userId: string; amount: number; placedAt: string }[];
}

interface WonItem {
  itemId: string;
  finalPrice: number;
}

function Page() {
  const { data: session } = useSession();
  const user = session?.user;

  const [items,      setItems]      = useState<ItemFromAPI[]>([]);
  const [wonItems,   setWonItems]   = useState<WonItem[]>([]);
  const [isLoading,  setIsLoading]  = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fire both requests in parallel
      const [mineRes, wonRes] = await Promise.all([
        fetch("/api/items/mine?limit=50"),
        fetch("/api/won-auctions"),
      ]);

      if (!mineRes.ok) throw new Error("Erreur lors du chargement de vos articles.");
      if (!wonRes.ok)  throw new Error("Erreur lors du chargement de vos enchères gagnées.");

      const [mineData, wonData] = await Promise.all([
        mineRes.json(),
        wonRes.json(),
      ]);

      setItems(mineData.items ?? []);
      setWonItems(wonData.wonItems ?? []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Derived stats ──────────────────────────────────────────
  // Items currently listed for sale (active only)
  const itemsEnVente = items.filter((i) => i.status === "active").length;

  // Active bids: items where the user has placed at least one bid
  // We look for items where bidHistory contains the current userId
  const userId = (user as any)?.id ?? "";
  const enchèresActives = items.filter(
    (i) =>
      i.status === "active" &&
      (i.bidHistory ?? []).some((b) => b.userId === userId)
  ).length;

  // Won auctions count
  const enchèresRemportées = wonItems.length;

  // Total spent = sum of finalPrice across all won items
  const totalDépensé = wonItems.reduce((sum, w) => sum + (w.finalPrice ?? 0), 0);

  const dashboardCardItem = [
    {
      title:    "Enchères remportées",
      value:    enchèresRemportées.toString(),
      icon:     LuTrophy,
      isLoading,
    },
    {
      title:    "Enchères actives",
      value:    enchèresActives.toString(),
      icon:     MdOutlineGavel,
      isLoading,
    },
    {
      title:    "Articles en vente",
      value:    itemsEnVente.toString(),
      icon:     MdSell,
      isLoading,
    },
    {
      title:    "Total dépensé",
      value:    `CHF ${totalDépensé.toLocaleString("fr-CH")}`,
      icon:     FaWallet,
      isLoading,
    },
  ];

  return (
    <div className="w-full p-5 flex flex-col gap-5">
      <DashboardHeader user={user} />

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboardCardItem.map((item, index) => (
          <UserDashboardCard {...item} key={index} />
        ))}
      </div>

      <div className="w-full flex gap-4 flex-col lg:flex-row">
        <PersonalInformations user={user} />
        <AuctionHistory />
      </div>
    </div>
  );
}

export default Page;