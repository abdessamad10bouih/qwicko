export type ItemCondition =
  | "Neuf"
  | "Comme neuf"
  | "Excellent état"
  | "Très bon état"
  | "Bon état"
  | "État correct";

export interface ProductInterface {
  _id: string;
  userId: string;

  title: string;
  description?: string;
  category?: string;
  condition?: ItemCondition | null;

  imageUrls: string[];

  startingPrice: number;
  minIncrement: number;
  currentPrice: number;

  expirationDate: string;
  displayStartTime?: string;
  lastStatusUpdate?: string;

  status: "active" | "sold" | "expired" | "draft" | "cancelled";
  active: boolean;

  deliveryOptions: {
    shipByMail: boolean;
    pickupOnSite: boolean;
  };

  postalCode?: string | null;
  city?: string | null;

  bidHistory: {
    userId: string;
    amount: number;
    placedAt: string;
  }[];

  createdAt: string;
  updatedAt: string;
}

export interface Message {
  avatar: string;
  fullName: string;
  message: string;
  timeAgo: string;
  isRead: boolean;
}

export interface ChatMessageType {
  id: number;
  text: string;
  time: string;
  isOwn: boolean;
}

export interface User {
  id?: string | null;
  username?: string | null;
  verified?: boolean | null;
  isAdmin?: boolean | null;
  email?: string | null;
  adminIsValidated?: boolean | null;
  image?: string | null;
  profile?: {
    address?: string | null;
    avatar?: string | null;
    postalCode?: string | null;
    city?: string | null;
    country?: { label?: string | null; value?: string | null } | null; // ← null added
    phone?: string | null;
    name?: string | null;
  } | null;
}

export interface FinancialSummary {
  totalVolume: number;
  totalSales: number;
  last30Volume: number;
  last30Sales: number;
  last7Volume: number;
  last7Sales: number;
}

export interface CategoryStat {
  category: string;
  volume: number;
  count: number;
}

export interface MonthStat {
  key: string;
  label: string;
  volume: number;
  count: number;
}

export interface TopItem {
  _id: string;
  title: string;
  imageUrl: string | null;
  price: number;
  category: string | null;
  soldAt: string;
  bidCount: number;
}

export interface FinancialData {
  summary: FinancialSummary;
  byCategory: CategoryStat[];
  months: MonthStat[];
  topItems: TopItem[];
}