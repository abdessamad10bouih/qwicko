import mongoose from "mongoose";

/**
 * Notification types:
 *
 * AUCTION_WON        — user won an auction
 * OUTBID             — someone placed a higher bid on an item the user bid on
 * AUCTION_ENDING     — item the user bid on expires in < 1h (sent once)
 * AUCTION_SOLD       — seller: one of your items was sold
 * SUGGESTION         — personalised item suggestion based on category history
 */
export type NotificationType =
  | "AUCTION_WON"
  | "OUTBID"
  | "AUCTION_ENDING"
  | "AUCTION_SOLD"
  | "SUGGESTION";

const NotificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },

    type: {
      type: String,
      enum: ["AUCTION_WON", "OUTBID", "AUCTION_ENDING", "AUCTION_SOLD", "SUGGESTION", "NEW_MESSAGE"],
      required: true,
    },

    read: { type: Boolean, default: false },

    // Human-readable texts (pre-rendered so UI needs no logic)
    title:   { type: String, required: true },
    message: { type: String, required: true },

    // Optional deep-link
    href: { type: String, default: null },

    // Related item snapshot (avoids joins on read)
    item: {
      _id:      { type: String, default: null },
      title:    { type: String, default: null },
      imageUrl: { type: String, default: null },
      price:    { type: Number, default: null },
    },
  },
  {
    timestamps: true,   // createdAt used for sorting / "2 min ago"
    strict: true,
  }
);

// Compound index: fast unread count queries per user
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

// Auto-delete after 30 days
NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

delete (mongoose.models as any).Notification;
export default mongoose.model("Notification", NotificationSchema, "Notifications");