

import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
    {
        senderId: { type: String, required: true },
        content: { type: String, required: true },
        readAt: { type: Date, default: null },
    },
    { timestamps: true, _id: true }
);

const DirectMessageSchema = new mongoose.Schema(
    {

        winnerId: { type: String, required: true, index: true },
        sellerId: { type: String, required: true, index: true },

        winnerName: { type: String, default: "" },
        sellerName: { type: String, default: "" },
        winnerEmail: { type: String, default: "" },
        sellerEmail: { type: String, default: "" },

        itemId: { type: String, required: true },
        itemTitle: { type: String, default: "" },
        itemImage: { type: String, default: null },
        itemPrice: { type: Number, default: 0 },

        messages: { type: [MessageSchema], default: [] },
        lastMessage: { type: String, default: "" },
        lastMessageAt: { type: Date, default: Date.now },

        unreadByWinner: { type: Number, default: 0 },
        unreadBySeller: { type: Number, default: 0 },

        status: { type: String, enum: ["open", "closed"], default: "open" },
    },
    { timestamps: true }
);

DirectMessageSchema.index({ winnerId: 1, sellerId: 1, itemId: 1 }, { unique: true });
DirectMessageSchema.index({ lastMessageAt: -1 });

delete (mongoose.models as any).DirectMessage;
export default mongoose.model("DirectMessage", DirectMessageSchema, "DirectMessages");