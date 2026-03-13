import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
    {
        senderId: { type: String, required: true }, // userId or "admin"
        senderRole: { type: String, enum: ["user", "admin"], required: true },
        content: { type: String, required: true },
        readAt: { type: Date, default: null },
    },
    { timestamps: true }
);

const ConversationSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },   // the user who opened the chat
        userEmail: { type: String },                   // denormalized for admin list
        userName: { type: String },                   // denormalized display name
        subject: { type: String, default: "Assistance" },
        status: { type: String, enum: ["open", "closed"], default: "open" },
        messages: { type: [MessageSchema], default: [] },
        lastMessage: { type: String, default: "" },      // preview snippet
        lastMessageAt: { type: Date, default: Date.now },
        unreadByAdmin: { type: Number, default: 0 },     // unread count for admin
        unreadByUser: { type: Number, default: 0 },     // unread count for user
    },
    { timestamps: true }
);

ConversationSchema.index({ userId: 1 });
ConversationSchema.index({ status: 1 });
ConversationSchema.index({ lastMessageAt: -1 });

delete (mongoose.models as any).Conversation;
export default mongoose.model("Conversation", ConversationSchema);