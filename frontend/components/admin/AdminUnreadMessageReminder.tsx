"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { getUnreadMessageCount } from "@/lib/api/admin-messages";
import type { AdminLocale, AdminTranslations } from "@/lib/i18n/admin";

type ReminderTranslations = AdminTranslations["unreadReminder"];

interface AdminUnreadMessageReminderProps {
    locale: AdminLocale;
    translations: ReminderTranslations;
}

const POLLING_INTERVAL = 60 * 1000;
const REMINDER_INTERVAL = 20 * 60 * 1000;

export default function AdminUnreadMessageReminder({
    locale,
    translations,
}: AdminUnreadMessageReminderProps) {
    const [unreadCount, setUnreadCount] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    const unreadCountRef = useRef(0);
    const reminderTimeoutRef = useRef<number | null>(null);

    const clearReminderTimer = useCallback(() => {
        if (reminderTimeoutRef.current !== null) {
            window.clearTimeout(reminderTimeoutRef.current);
            reminderTimeoutRef.current = null;
        }
    }, []);

    const scheduleReminder = useCallback(() => {
    clearReminderTimer();

    const scheduleNextReminder = () => {
        reminderTimeoutRef.current = window.setTimeout(() => {
            if (unreadCountRef.current > 0) {
                setIsVisible(true);
                scheduleNextReminder();
            }
        }, REMINDER_INTERVAL);
    };

    scheduleNextReminder();
}, [clearReminderTimer]);

    const checkUnreadMessages = useCallback(async () => {
        try {
            const count = await getUnreadMessageCount();
            const previousCount = unreadCountRef.current;

            unreadCountRef.current = count;
            setUnreadCount(count);

            if (count === 0) {
                setIsVisible(false);
                clearReminderTimer();
                return;
            }

            if (previousCount === 0) {
                setIsVisible(true);
                scheduleReminder();
            }
        } catch {
            // Polling failures should not interrupt Admin workflows.
        }
    }, [clearReminderTimer, scheduleReminder]);

    useEffect(() => {
    const initialCheck = window.setTimeout(() => {
        void checkUnreadMessages();
    }, 0);

    const intervalId = window.setInterval(
        () => void checkUnreadMessages(),
        POLLING_INTERVAL,
    );

    return () => {
        window.clearTimeout(initialCheck);
        window.clearInterval(intervalId);
        clearReminderTimer();
    };
}, [checkUnreadMessages, clearReminderTimer]);

    if (!isVisible || unreadCount === 0) {
        return null;
    }

    const message =
        unreadCount === 1
            ? translations.singular
            : translations.message.replace("{count}", String(unreadCount));

    return (
        <aside
            dir={locale === "ar" ? "rtl" : "ltr"}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-[100] w-[min(360px,calc(100vw-3rem))] rounded-xl border border-primary/20 bg-surface-container-lowest p-5 shadow-xl"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        {translations.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                        {message}
                    </p>
                </div>

                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-on-primary">
                    {unreadCount}
                </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
                <Link
                    href="/admin/contact#message-inbox"
                    onClick={() => setIsVisible(false)}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-opacity hover:opacity-90"
                >
                    {translations.viewInbox}
                </Link>

                <button
                    type="button"
                    onClick={() => setIsVisible(false)}
                    className="text-sm text-on-surface-variant transition-colors hover:text-foreground"
                >
                    {translations.dismiss}
                </button>
            </div>
        </aside>
    );
}