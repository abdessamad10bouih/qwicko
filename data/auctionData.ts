export type AuctionStatus = "Winning" | "Outbid" | "Losing";

export interface AuctionItem {
  id: string;
  name: string;
  lotNumber: string;
  image: string;
  currentBid: number;
  yourBid?: number;
  highestBidder: boolean;
  endsIn: string;
  status: AuctionStatus;
}

export const activeAuctions: AuctionItem[] = [
  {
    id: "1",
    name: "Vintage Rolex Submariner",
    lotNumber: "#8291",
    image: "⌚",
    currentBid: 12500,
    yourBid: 12000,
    highestBidder: false,
    endsIn: "2h 15m",
    status: "Outbid",
  },
  {
    id: "2",
    name: "Leica M6 TTL",
    lotNumber: "#4421",
    image: "📷",
    currentBid: 3200,
    highestBidder: true,
    endsIn: "1d 4h",
    status: "Winning",
  },
  {
    id: "3",
    name: "Eames Lounge Chair",
    lotNumber: "#1029",
    image: "🪑",
    currentBid: 4800,
    highestBidder: true,
    endsIn: "3d 12h",
    status: "Winning",
  },
  {
    id: "4",
    name: "Modern Art Abstract Print",
    lotNumber: "#9912",
    image: "🖼️",
    currentBid: 850,
    yourBid: 800,
    highestBidder: false,
    endsIn: "15m left",
    status: "Losing",
  },
  {
    id: "5",
    name: "Hermès Birkin Bag",
    lotNumber: "#3310",
    image: "👜",
    currentBid: 22000,
    highestBidder: true,
    endsIn: "5d 2h",
    status: "Winning",
  },
  {
    id: "6",
    name: "1959 Gibson Les Paul",
    lotNumber: "#7744",
    image: "🎸",
    currentBid: 18500,
    yourBid: 17000,
    highestBidder: false,
    endsIn: "1h 30m",
    status: "Outbid",
  },
  {
    id: "7",
    name: "Patek Philippe Nautilus",
    lotNumber: "#2156",
    image: "⌚",
    currentBid: 45000,
    highestBidder: true,
    endsIn: "2d 8h",
    status: "Winning",
  },
  {
    id: "8",
    name: "Banksy Original Print",
    lotNumber: "#5501",
    image: "🎨",
    currentBid: 6200,
    yourBid: 5800,
    highestBidder: false,
    endsIn: "45m left",
    status: "Losing",
  },
  {
    id: "9",
    name: "Antique Persian Rug",
    lotNumber: "#6633",
    image: "🏠",
    currentBid: 3400,
    highestBidder: true,
    endsIn: "4d 6h",
    status: "Winning",
  },
  {
    id: "10",
    name: "Steinway Grand Piano",
    lotNumber: "#1187",
    image: "🎹",
    currentBid: 32000,
    yourBid: 30000,
    highestBidder: false,
    endsIn: "3h 45m",
    status: "Outbid",
  },
  {
    id: "11",
    name: "First Edition Hemingway",
    lotNumber: "#8800",
    image: "📚",
    currentBid: 1500,
    highestBidder: true,
    endsIn: "6d 1h",
    status: "Winning",
  },
  {
    id: "12",
    name: "Japanese Samurai Sword",
    lotNumber: "#4455",
    image: "⚔️",
    currentBid: 9800,
    yourBid: 9500,
    highestBidder: false,
    endsIn: "20m left",
    status: "Losing",
  },
];

export const finalisedAuctions: AuctionItem[] = [];
export const wonAuctions: AuctionItem[] = [];
