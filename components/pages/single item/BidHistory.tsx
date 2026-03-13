import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

export interface Bid {
  bidder: string;
  amount: number;
  date: string;
  isWinning?: boolean;
}

interface BidHistoryProps {
  bids: Bid[];
  currency?: string;
}

const BidHistory = ({ bids, currency = "CHF" }: BidHistoryProps) => {
  return (
    <div className="overflow-x-auto">
      {bids.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-lg font-medium text-muted-foreground">No bids yet</p>
          <p className="mt-1 text-sm text-muted-foreground/70">Be the first to place a bid!</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="uppercase text-xs tracking-wider">Bidder</TableHead>
              <TableHead className="uppercase text-xs tracking-wider text-center">Bid Amount</TableHead>
              <TableHead className="uppercase text-xs tracking-wider text-right">Date / Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bids.map((bid, i) => (
              <TableRow key={i} className={bid.isWinning ? "bg-winning/10" : ""}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{bid.bidder}</span>
                    {bid.isWinning && <Badge>WINNING</Badge>}
                  </div>
                </TableCell>
                <TableCell className={`text-center font-semibold ${bid.isWinning ? "text-winning-amount" : ""}`}>
                  {currency} {bid.amount.toLocaleString()}
                </TableCell>
                <TableCell className="text-right text-sm text-primary">{bid.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default BidHistory;
