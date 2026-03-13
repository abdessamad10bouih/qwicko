import mongoose from "mongoose";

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

    title:   { type: String, required: true },
    message: { type: String, required: true },

    href: { type: String, default: null },

    item: {
      _id:      { type: String, default: null },
      title:    { type: String, default: null },
      imageUrl: { type: String, default: null },
      price:    { type: Number, default: null },
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

delete (mongoose.models as any).Notification;
export default mongoose.model("Notification", NotificationSchema, "Notifications");