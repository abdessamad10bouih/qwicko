// app/api/items/[id]/finalize/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import User from "@/models/User";
import mongoose from "mongoose";
import DirectMessage from "@/models/DirectMessage";
import AdminMessage from "@/models/AdminMessage";
import { notifyAuctionSold, notifyAuctionWon } from "@/lib/Notifications";

export async function finalizeItem(itemId: string): Promise<"sold" | "expired" | "already_done"> {
    await connectDB();

    const item = await Item.findOneAndUpdate(
        {
            _id: new mongoose.Types.ObjectId(itemId),
            status: { $nin: ["sold", "__finalizing__"] },
            $or: [
                { expirationDate: { $lte: new Date() } },
                { expirationDate: { $exists: false } },
            ],
        },
        { $set: { status: "__finalizing__" } },
        { new: false }
    ).lean() as any;

    if (!item) return "already_done";

    const sorted = [...(item.bidHistory ?? [])].sort(
        (a: any, b: any) => (b.amount ?? 0) - (a.amount ?? 0)
    );
    const winner = sorted[0];

    if (winner) {
        const finalPrice = winner.amount;

        await Item.findByIdAndUpdate(itemId, {
            $set: {
                status: "sold",
                active: false,
                winnerId: winner.userId,
                currentPrice: finalPrice,
                lastStatusUpdate: new Date(),
            },
        });

        const itemSnap = { ...item, currentPrice: finalPrice };

        // Look up winner and seller names/emails for the chat thread
        const [winnerUser, sellerUser] = await Promise.all([
            User.findById(winner.userId).select("email profile.name username").lean() as any,
            User.findById(item.userId).select("email profile.name username").lean() as any,
        ]);

        const winnerName = winnerUser?.profile?.name ?? winnerUser?.username ?? winnerUser?.email ?? "Acheteur";
        const sellerName = sellerUser?.profile?.name ?? sellerUser?.username ?? sellerUser?.email ?? "Vendeur";
        const winnerEmail = winnerUser?.email ?? "";
        const sellerEmail = sellerUser?.email ?? "";

        // Auto-create the winner↔seller chat thread (idempotent via unique index)
        try {
            await DirectMessage.findOneAndUpdate(
                { winnerId: winner.userId, sellerId: item.userId, itemId: String(item._id) },
                {
                    $setOnInsert: {
                        winnerId: winner.userId,
                        sellerId: item.userId,
                        itemId: String(item._id),
                        itemTitle: item.title,
                        itemImage: item.imageUrls?.[0] ?? null,
                        itemPrice: finalPrice,
                        winnerName,
                        sellerName,
                        winnerEmail,
                        sellerEmail,
                        messages: [],
                        lastMessage: "",
                        lastMessageAt: new Date(),
                        status: "open",
                    },
                },
                { upsert: true, new: true }
            );
        } catch (e) {
            console.error("[finalize] DirectMessage create error (non-fatal):", e);
        }

        // Send inbox message to winner
        try {
            await AdminMessage.create({
                type: "dm",
                fromAdminId: "system",
                fromName: "Qwicko",
                toUserId: winner.userId,
                toEmail: winnerEmail,
                toName: winnerName,
                subject: `🎉 Vous avez remporté : ${item.title}`,
                body: `Félicitations ${winnerName} !\n\nVous avez remporté l'enchère pour « ${item.title} » au prix de CHF ${finalPrice.toLocaleString("fr-CH")}.\n\nVous pouvez maintenant contacter le vendeur via votre messagerie pour organiser la livraison ou le retrait.\n\nMerci d'utiliser Qwicko !`,
            });
        } catch (e) {
            console.error("[finalize] AdminMessage create error (non-fatal):", e);
        }

        // Notify winner and seller (non-blocking)
        try {
            await Promise.all([
                notifyAuctionWon(winner.userId, itemSnap),
                notifyAuctionSold(item.userId, itemSnap),
            ]);
        } catch (e) {
            console.error("[finalize] Notification error (non-fatal):", e);
        }

        return "sold";
    } else {
        await Item.findByIdAndUpdate(itemId, {
            $set: { status: "expired", active: false, lastStatusUpdate: new Date() },
        });
        return "expired";
    }
}

export async function POST(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }
    const result = await finalizeItem(id);
    return NextResponse.json({ result });
}