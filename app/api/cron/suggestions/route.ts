// app/api/cron/suggestions/route.ts
// Call this daily via Vercel cron (vercel.json) or any external scheduler.
// Vercel cron config:
// {
//   "crons": [{ "path": "/api/cron/suggestions", "schedule": "0 10 * * *" }]
// }

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSuggestions } from "@/lib/Notifications";

export async function GET(req: NextRequest) {
    // Simple secret guard — set CRON_SECRET in env
    const secret = req.headers.get("x-cron-secret") ?? new URL(req.url).searchParams.get("secret");
    if (secret !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Get all verified users
    const users = await User.find({ verified: true }, { _id: 1 }).lean();

    let success = 0;
    let failed = 0;

    for (const user of users) {
        try {
            await createSuggestions(user._id.toString());
            success++;
        } catch (err) {
            console.error(`[suggestions cron] Failed for user ${user._id}:`, err);
            failed++;
        }
    }

    console.log(`[suggestions cron] Done. success=${success} failed=${failed}`);
    return NextResponse.json({ success, failed });
}