import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
    {
        senderId: { type: String, required: true },
        senderRole: { type: String, enum: ["user", "admin"], required: true },
        content: { type: String, required: true },
        readAt: { type: Date, default: null },
    },
    { timestamps: true }
);

const ConversationSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },
        userEmail: { type: String },
        userName: { type: String },
        subject: { type: String, default: "Assistance" },
        status: { type: String, enum: ["open", "closed"], default: "open" },
        messages: { type: [MessageSchema], default: [] },
        lastMessage: { type: String, default: "" },
        lastMessageAt: { type: Date, default: Date.now },
        unreadByAdmin: { type: Number, default: 0 },
        unreadByUser: { type: Number, default: 0 },
    },
    { timestamps: true }
);

ConversationSchema.index({ userId: 1 });
ConversationSchema.index({ status: 1 });
ConversationSchema.index({ lastMessageAt: -1 });

delete (mongoose.models as any).Conversation;
export default mongoose.model("Conversation", ConversationSchema);