import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BidHistory, { Bid } from "./BidHistory";

interface ProductsTabProps {
  description?: string;
  bidHistory: {
    userId: string;
    amount: number;
    placedAt: string;
  }[];
}

function maskBidder(userId: string) {
  if (userId.length <= 2) return userId;
  return `${userId[0]}***${userId[userId.length - 1]}`;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  const time = d.toLocaleTimeString("fr-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return isToday ? `Aujourd'hui, ${time}` : d.toLocaleDateString("fr-CH") + `, ${time}`;
}

function ProductsTab({ description, bidHistory }: ProductsTabProps) {
  // Sort descending by amount — highest bid is "winning"
  const bids: Bid[] = [...bidHistory]
    .sort((a, b) => b.amount - a.amount)
    .map((b, i) => ({
      bidder:    maskBidder(b.userId),
      amount:    b.amount,
      date:      formatDate(b.placedAt),
      isWinning: i === 0,
    }));

  return (
    <div className="w-full py-2">
      <Tabs defaultValue="description">
        <TabsList variant="line" className="gap-6 border-b w-full">
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="bid-history">
            Historique ({bids.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="description">
          {description ? (
            <p className="text-muted-foreground py-4 leading-relaxed whitespace-pre-line">
              {description}
            </p>
          ) : (
            <p className="text-muted-foreground py-4 italic text-sm">
              Aucune description fournie.
            </p>
          )}
        </TabsContent>

        <TabsContent value="bid-history">
          <BidHistory bids={bids} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ProductsTab;