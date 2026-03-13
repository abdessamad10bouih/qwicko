"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";

export interface AppNotification {
    _id: string;
    type: "AUCTION_WON" | "OUTBID" | "AUCTION_ENDING" | "AUCTION_SOLD" | "SUGGESTION";
    read: boolean;
    title: string;
    message: string;
    href: string | null;
    createdAt: string;
    item?: {
        _id: string | null;
        title: string | null;
        imageUrl: string | null;
        price: number | null;
    };
}

interface UseNotificationsReturn {
    notifications: AppNotification[];
    unreadCount: number;
    isLoading: boolean;
    markRead: (id: string) => Promise<void>;
    markAllRead: () => Promise<void>;
    remove: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
}

const POLL_INTERVAL = 30_000; // poll every 30s

export function useNotifications(): UseNotificationsReturn {
    const { data: session } = useSession();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchNotifications = useCallback(async () => {
        if (!session?.user) return;
        try {
            const res = await fetch("/api/notifications?limit=25");
            const data = await res.json();
            setNotifications(data.notifications ?? []);
            setUnreadCount(data.unreadCount ?? 0);
        } catch { /* silent — polling, no toast needed */ }
    }, [session?.user]);

    // Initial load
    useEffect(() => {
        if (!session?.user) return;
        setIsLoading(true);
        fetchNotifications().finally(() => setIsLoading(false));

        // Poll for new notifications
        intervalRef.current = setInterval(fetchNotifications, POLL_INTERVAL);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [session?.user, fetchNotifications]);

    const markRead = useCallback(async (id: string) => {
        // Optimistic update
        setNotifications(prev =>
            prev.map(n => n._id === id ? { ...n, read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));

        await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    }, []);

    const markAllRead = useCallback(async () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
        await fetch("/api/notifications", { method: "PATCH" });
    }, []);

    const remove = useCallback(async (id: string) => {
        const wasUnread = notifications.find(n => n._id === id)?.read === false;
        setNotifications(prev => prev.filter(n => n._id !== id));
        if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
        await fetch(`/api/notifications/${id}`, { method: "DELETE" });
    }, [notifications]);

    return {
        notifications,
        unreadCount,
        isLoading,
        markRead,
        markAllRead,
        remove,
        refresh: fetchNotifications,
    };
}