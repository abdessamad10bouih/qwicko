/**
 * lib/notifications.ts
 *
 * Central service for creating notifications.
 * Import this in API routes that need to fire notifications:
 *   - /api/items/[id]/bid         → OUTBID + AUCTION_ENDING
 *   - /api/items/[id]/finalize    → AUCTION_WON + AUCTION_SOLD
 *   - /api/items  (GET, cron)     → SUGGESTION
 */

import { connectDB } from "@/lib/db";
import NotificationModel from "@/models/Notification";
import Item from "@/models/Item";

// ── Types ─────────────────────────────────────────────────────
interface ItemSnap {
    _id: string;
    title: string;
    imageUrl: string | null;
    price: number | null;
}

function snap(item: any): ItemSnap {
    return {
        _id: item._id?.toString(),
        title: item.title ?? "Article",
        imageUrl: item.imageUrls?.[0] ?? null,
        price: item.currentPrice ?? item.startingPrice ?? null,
    };
}

// ── Dedup guard: never create same type+item twice for same user ──
async function alreadySent(userId: string, type: string, itemId: string): Promise<boolean> {
    const exists = await NotificationModel.findOne({
        userId,
        type,
        "item._id": itemId,
        createdAt: { $gt: new Date(Date.now() - 60 * 60 * 1000) }, // within 1h
    }).lean();
    return !!exists;
}

// ─────────────────────────────────────────────────────────────
// 1. OUTBID — called inside the bid API route
//    Notify the previous highest bidder they've been outbid.
// ─────────────────────────────────────────────────────────────
export async function notifyOutbid(
    previousHighBidderId: string,
    newBidAmount: number,
    item: any
) {
    await connectDB();
    const itemId = item._id?.toString();
    if (await alreadySent(previousHighBidderId, "OUTBID", itemId)) return;

    await NotificationModel.create({
        userId: previousHighBidderId,
        type: "OUTBID",
        title: "Vous avez été surenchéri !",
        message: `Quelqu'un a offert ${newBidAmount.toLocaleString("fr-CH")} CHF sur « ${item.title} ». Réenchérissez avant la fin !`,
        href: `/auctions/${itemId}`,
        item: snap(item),
    });
}

// ─────────────────────────────────────────────────────────────
// 2. AUCTION_ENDING — called inside the bid API route
//    Warn all bidders (except the new top bidder) when < 1h left.
// ─────────────────────────────────────────────────────────────
export async function notifyAuctionEnding(item: any) {
    await connectDB();
    const itemId = item._id?.toString();

    const msLeft = new Date(item.expirationDate).getTime() - Date.now();
    if (msLeft > 60 * 60 * 1000) return; // more than 1h left — skip

    // Unique bidder IDs (excluding current top bidder)
    const bidHistory: any[] = item.bidHistory ?? [];
    const topBidder = bidHistory.at(-1)?.userId;
    const uniqueBidders = [...new Set(
        bidHistory.map((b: any) => b.userId).filter((id: string) => id !== topBidder)
    )];

    const minutesLeft = Math.max(1, Math.round(msLeft / 60000));
    const timeLabel = minutesLeft < 60 ? `${minutesLeft} min` : "1h";

    await Promise.all(
        uniqueBidders.map(async (userId: string) => {
            if (await alreadySent(userId as string, "AUCTION_ENDING", itemId)) return;
            await NotificationModel.create({
                userId,
                type: "AUCTION_ENDING",
                title: "Enchère bientôt terminée ⏱",
                message: `Il reste ${timeLabel} sur « ${item.title} ». Ne manquez pas votre chance !`,
                href: `/auctions/${itemId}`,
                item: snap(item),
            });
        })
    );
}

// ─────────────────────────────────────────────────────────────
// 3. AUCTION_WON — called inside the finalize API route
//    Tell the winner they won.
// ─────────────────────────────────────────────────────────────
export async function notifyAuctionWon(winnerId: string, item: any) {
    await connectDB();
    await NotificationModel.create({
        userId: winnerId,
        type: "AUCTION_WON",
        title: "🏆 Vous avez remporté l'enchère !",
        message: `Félicitations ! Vous avez gagné « ${item.title} » pour ${item.currentPrice?.toLocaleString("fr-CH")} CHF. Le vendeur vous contactera bientôt.`,
        href: `/dashboard/won-auctions`,
        item: snap(item),
    });
}

// ─────────────────────────────────────────────────────────────
// 4. AUCTION_SOLD — called inside the finalize API route
//    Tell the seller their item sold.
// ─────────────────────────────────────────────────────────────
export async function notifyAuctionSold(sellerId: string, item: any) {
    await connectDB();
    await NotificationModel.create({
        userId: sellerId,
        type: "AUCTION_SOLD",
        title: "💰 Votre article a été vendu !",
        message: `« ${item.title} » a été vendu pour ${item.currentPrice?.toLocaleString("fr-CH")} CHF. Contactez l'acheteur pour organiser la livraison.`,
        href: `/dashboard/sellings`,
        item: snap(item),
    });
}

// ─────────────────────────────────────────────────────────────
// 5. SUGGESTION — called by a cron/background job
//    Suggest items in categories the user has bid on before.
// ─────────────────────────────────────────────────────────────
export async function createSuggestions(userId: string) {
    await connectDB();

    // Categories the user has previously bid on
    const biddenItems = await Item.find(
        { "bidHistory.userId": userId },
        { category: 1 }
    ).lean();

    const categories = [...new Set(biddenItems.map((i: any) => i.category).filter(Boolean))];
    if (categories.length === 0) return;

    // Pick up to 3 active items in those categories the user hasn't bid on
    const suggestions = await Item.find({
        category: { $in: categories },
        status: "active",
        "bidHistory.userId": { $ne: userId },
        expirationDate: { $gt: new Date() },
    })
        .sort({ expirationDate: 1 })
        .limit(3)
        .lean();

    await Promise.all(
        suggestions.map(async (suggested: any) => {
            const itemId = suggested._id?.toString();
            if (await alreadySent(userId, "SUGGESTION", itemId)) return;
            await NotificationModel.create({
                userId,
                type: "SUGGESTION",
                title: "✨ Article susceptible de vous intéresser",
                message: `Un article en ${suggested.category} est en cours d'enchère : « ${suggested.title} » à partir de ${suggested.currentPrice?.toLocaleString("fr-CH")} CHF.`,
                href: `/auctions/${itemId}`,
                item: snap(suggested),
            });
        })
    );
}

// ─────────────────────────────────────────────────────────────
// 6. NEW_DIRECT_MESSAGE — called when winner or seller sends a message
// ─────────────────────────────────────────────────────────────
export async function notifyNewDirectMessage(
    recipientId: string,
    payload: {
        threadId: string;
        senderName: string;
        itemTitle: string;
        itemImage: string | null;
        itemPrice: number;
        preview: string;
    }
) {
    await connectDB();

    // Dedup: at most one "NEW_MESSAGE" notification per thread per hour
    const exists = await NotificationModel.findOne({
        userId: recipientId,
        type: "NEW_MESSAGE",
        href: `/dashboard/messages?thread=${payload.threadId}`,
        createdAt: { $gt: new Date(Date.now() - 60 * 60 * 1000) },
    }).lean();
    if (exists) return;

    await NotificationModel.create({
        userId: recipientId,
        type: "NEW_MESSAGE",
        title: `💬 Nouveau message de ${payload.senderName}`,
        message: `À propos de « ${payload.itemTitle} » : ${payload.preview}`,
        href: `/dashboard/messages?thread=${payload.threadId}`,
        item: {
            _id: payload.threadId,
            title: payload.itemTitle,
            imageUrl: payload.itemImage,
            price: payload.itemPrice,
        },
    });
}