// models/DirectMessage.ts
// Peer-to-peer chat between the auction winner and the seller.
// Auto-created when an auction is finalized with a winner.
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
        // Participants
        winnerId: { type: String, required: true, index: true },
        sellerId: { type: String, required: true, index: true },

        // Denormalized names / emails for display
        winnerName: { type: String, default: "" },
        sellerName: { type: String, default: "" },
        winnerEmail: { type: String, default: "" },
        sellerEmail: { type: String, default: "" },

        // The auction that triggered this chat
        itemId: { type: String, required: true },
        itemTitle: { type: String, default: "" },
        itemImage: { type: String, default: null },
        itemPrice: { type: Number, default: 0 },

        messages: { type: [MessageSchema], default: [] },
        lastMessage: { type: String, default: "" },
        lastMessageAt: { type: Date, default: Date.now },

        // Unread counters per participant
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