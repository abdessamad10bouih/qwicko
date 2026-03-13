// models/AdminMessage.ts
// Internal messaging: admins can broadcast to all users or DM a specific user.
import mongoose from "mongoose";

export type MessageType = "broadcast" | "dm";

const AdminMessageSchema = new mongoose.Schema(
    {
        type: { type: String, enum: ["broadcast", "dm"], required: true },

        fromAdminId: { type: String, required: true },
        fromName: { type: String },

        // DM only
        toUserId: { type: String, default: null },
        toEmail: { type: String, default: null },
        toName: { type: String, default: null },

        subject: { type: String, required: true },
        body: { type: String, required: true },

        // Track who has read this (for broadcasts)
        readBy: { type: [String], default: [] },
    },
    { timestamps: true }
);

AdminMessageSchema.index({ type: 1, createdAt: -1 });
AdminMessageSchema.index({ toUserId: 1 });

delete (mongoose.models as any).AdminMessage;
export default mongoose.model("AdminMessage", AdminMessageSchema, "AdminMessages");