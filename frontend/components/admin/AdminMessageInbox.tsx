"use client";

import { useCallback, useEffect, useState } from "react";

import AdminNotification from "@/components/admin/notifications/AdminNotification";
import { useAdminNotification } from "@/components/admin/notifications/useAdminNotification";

import {
    getAdminMessage,
    getAdminMessages,
    updateAdminMessageStatus,
    trashAdminMessage,
    restoreAdminMessage,
    permanentlyDeleteAdminMessage,
} from "@/lib/api/admin-messages";

import type {
    AdminMessageResponse,
    ContactMessageStatus,
} from "@/lib/api/types";

import type { AdminTranslations } from "@/lib/i18n/admin";
import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";

type InboxTranslations =
    AdminTranslations["contactPage"]["inbox"];

type MessageFilter = "ALL" | ContactMessageStatus;

interface AdminMessageInboxProps {
    translations: InboxTranslations;
}

const filters: MessageFilter[] = [
    "ALL",
    "UNREAD",
    "READ",
    "ARCHIVED",
];

export default function AdminMessageInbox({
    translations,
}: AdminMessageInboxProps) {
    const { locale } = useAdminLocale();

    const {
        notification,
        showNotification,
        dismissNotification,
    } = useAdminNotification();

    const [messages, setMessages] = useState<AdminMessageResponse[]>([]);
    const [selectedMessage, setSelectedMessage] =
        useState<AdminMessageResponse | null>(null);

    const [activeFilter, setActiveFilter] =
        useState<MessageFilter>("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const loadMessages = useCallback(async () => {
        try {
            const data = await getAdminMessages(
                activeFilter === "ALL" ? undefined : activeFilter,
            );

            setMessages(data);
            setLoadError(false);
        } catch {
            setLoadError(true);
            showNotification({
                type: "error",
                message: translations.loadError,
            });
        } finally {
            setIsLoading(false);
        }
    }, [activeFilter, showNotification, translations.loadError]);

    useEffect(() => {
    const timeoutId = window.setTimeout(() => {
        void loadMessages();
    }, 0);

    return () => window.clearTimeout(timeoutId);
}, [loadMessages]);

    const openMessage = async (id: number) => {
        try {
            const message = await getAdminMessage(id);

            if (message.status === "UNREAD") {
                const updated = await updateAdminMessageStatus(id, "READ");

                setSelectedMessage(updated);

                setMessages((current) =>
                    current
                        .map((item) => (item.id === id ? updated : item))
                        .filter((item) =>
                            activeFilter === "ALL" ? true : item.status === activeFilter,
                        ),
                );
            } else {
                setSelectedMessage(message);
            }
        } catch {
            showNotification({
                type: "error",
                message: translations.loadError,
            });
        }
    };

    const updateStatus = async (
        message: AdminMessageResponse,
        status: ContactMessageStatus,
    ) => {
        setIsUpdating(true);

        try {
            const updated = await updateAdminMessageStatus(message.id, status);

            setSelectedMessage(updated);

            setMessages((current) =>
                current
                    .map((item) => (item.id === updated.id ? updated : item))
                    .filter((item) =>
                        activeFilter === "ALL" ? true : item.status === activeFilter,
                    ),
            );

            showNotification({
                type: "success",
                message:
                    status === "ARCHIVED"
                        ? translations.archive
                        : translations.restore,
            });
        } catch {
            showNotification({
                type: "error",
                message: translations.updateError,
            });
        } finally {
            setIsUpdating(false);
        }
    };


    const moveToTrash = async (message: AdminMessageResponse) => {
        setIsUpdating(true);

        try {
            const updated = await trashAdminMessage(message.id);

            setSelectedMessage(updated);

            setMessages((current) =>
                current
                    .map((item) => (item.id === updated.id ? updated : item))
                    .filter((item) =>
                        activeFilter === "ALL" || activeFilter === "TRASHED"
                            ? true
                            : item.status === activeFilter,
                    ),
            );

            showNotification({
                type: "success",
                message: translations.trashSuccess,
            });
        } catch {
            showNotification({
                type: "error",
                message: translations.updateError,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const restoreFromTrash = async (message: AdminMessageResponse) => {
        setIsUpdating(true);

        try {
            const updated = await restoreAdminMessage(message.id);

            setSelectedMessage(updated);

            setMessages((current) =>
                current
                    .map((item) => (item.id === updated.id ? updated : item))
                    .filter((item) =>
                        activeFilter === "ALL" || activeFilter === "READ"
                            ? true
                            : item.status === activeFilter,
                    ),
            );

            showNotification({
                type: "success",
                message: translations.restore,
            });
        } catch {
            showNotification({
                type: "error",
                message: translations.updateError,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const permanentlyDelete = async (message: AdminMessageResponse) => {
        const confirmed = window.confirm(
            translations.confirmPermanentDelete,
        );

        if (!confirmed) return;

        setIsUpdating(true);

        try {
            await permanentlyDeleteAdminMessage(message.id);

            setMessages((current) =>
                current.filter((item) => item.id !== message.id),
            );

            setSelectedMessage(null);

            showNotification({
                type: "success",
                message: translations.deleteSuccess,
            });
        } catch {
            showNotification({
                type: "error",
                message: translations.updateError,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const formatDate = (value: string) =>
        new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", {
            dateStyle: "medium",
            timeStyle: "short",
        }).format(new Date(value));

    const statusLabel = (status: ContactMessageStatus) => {
        switch (status) {
            case "UNREAD":
                return translations.unread;
            case "READ":
                return translations.read;
            case "ARCHIVED":
                return translations.archived;
            case "TRASHED":
                return translations.trash;
        }
    };

    const filterLabel = (filter: MessageFilter) => {
        switch (filter) {
            case "ALL":
                return translations.all;
            case "UNREAD":
                return translations.unread;
            case "READ":
                return translations.read;
            case "ARCHIVED":
                return translations.archived;
            case "TRASHED":
                return translations.trash;
        }
    };

    return (
        <section
            id="message-inbox"
            className="mt-12 scroll-mt-24 space-y-6"
            aria-labelledby="message-inbox-title"
        >
            <div>
                <p className="font-label-tech text-[10px] uppercase tracking-widest text-primary">
                    COMMUNICATION // INBOX
                </p>

                <h2
                    id="message-inbox-title"
                    className="mt-2 text-2xl font-semibold text-foreground"
                >
                    {translations.title}
                </h2>

                <p className="mt-2 text-sm text-on-surface-variant">
                    {translations.description}
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        type="button"
                        onClick={() => {
                            setActiveFilter(filter);
                            setSelectedMessage(null);
                            setIsLoading(true);
                            setLoadError(false);
                        }}
                        aria-pressed={activeFilter === filter}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${activeFilter === filter
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                            }`}
                    >
                        {filterLabel(filter)}
                    </button>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="min-w-0 overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest">
                    {isLoading ? (
                        <p className="p-6 text-sm text-on-surface-variant">
                            {translations.loading}
                        </p>
                    ) : loadError ? (
                        <div className="p-6">
                            <p className="text-sm text-error">
                                {translations.loadError}
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsLoading(true);
                                    setLoadError(false);
                                    void loadMessages();
                                }}
                                className="mt-3 text-sm font-medium text-primary hover:underline"
                            >
                                {translations.retry}
                            </button>
                        </div>
                    ) : messages.length === 0 ? (
                        <p className="p-6 text-sm text-on-surface-variant">
                            {activeFilter === "TRASHED"
                                ? translations.trashEmpty
                                : translations.empty}
                        </p>
                    ) : (
                        <div className="divide-y divide-outline-variant/20">
                            {messages.map((message) => (
                                <button
                                    key={message.id}
                                    type="button"
                                    onClick={() => void openMessage(message.id)}
                                    className={`block w-full p-4 text-start transition-colors hover:bg-surface-container-low ${selectedMessage?.id === message.id
                                        ? "bg-surface-container"
                                        : ""
                                        }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-foreground">
                                                {message.name}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-on-surface-variant">
                                                {message.email}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${message.status === "UNREAD"
                                                ? "bg-primary/10 text-primary"
                                                : "bg-surface-container text-on-surface-variant"
                                                }`}
                                        >
                                            {statusLabel(message.status)}
                                        </span>
                                    </div>

                                    <p className="mt-3 truncate text-sm text-foreground">
                                        {message.subject || translations.noSubject}
                                    </p>

                                    <p className="mt-1 line-clamp-2 text-xs text-on-surface-variant">
                                        {message.message}
                                    </p>

                                    <p className="mt-3 text-[11px] text-on-surface-variant">
                                        {formatDate(message.createdAt)}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="min-w-0 rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-5">
                    {!selectedMessage ? (
                        <div className="flex min-h-64 items-center justify-center text-center">
                            <p className="text-sm text-on-surface-variant">
                                {translations.messageDetails}
                            </p>
                        </div>
                    ) : (
                        <article className="space-y-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-on-surface-variant">
                                        {translations.from}
                                    </p>

                                    <h3 className="mt-1 text-lg font-semibold text-foreground">
                                        {selectedMessage.name}
                                    </h3>

                                    <a
                                        href={`mailto:${selectedMessage.email}`}
                                        className="mt-1 block break-all text-sm text-primary hover:underline"
                                    >
                                        {selectedMessage.email}
                                    </a>
                                </div>

                                <span className="rounded-full bg-surface-container px-3 py-1 text-xs text-on-surface-variant">
                                    {statusLabel(selectedMessage.status)}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs text-on-surface-variant">
                                    {translations.subject}
                                </p>

                                <p className="mt-1 font-medium text-foreground">
                                    {selectedMessage.subject || translations.noSubject}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-on-surface-variant">
                                    {translations.received}
                                </p>

                                <p className="mt-1 text-sm text-foreground">
                                    {formatDate(selectedMessage.createdAt)}
                                </p>
                            </div>

                            <div className="border-t border-outline-variant/30 pt-5">
                                <p className="mb-3 text-xs text-on-surface-variant">
                                    {translations.messageDetails}
                                </p>

                                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-foreground">
                                    {selectedMessage.message}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3 border-t border-outline-variant/30 pt-5">
                                {selectedMessage.status === "TRASHED" ? (
                                    <>
                                        <button
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() => void restoreFromTrash(selectedMessage)}
                                            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                                        >
                                            {translations.restore}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() => void permanentlyDelete(selectedMessage)}
                                            className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-on-error transition-opacity hover:opacity-90 disabled:opacity-50"
                                        >
                                            {translations.deletePermanently}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        {selectedMessage.status === "ARCHIVED" ? (
                                            <button
                                                type="button"
                                                disabled={isUpdating}
                                                onClick={() => void updateStatus(selectedMessage, "READ")}
                                                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                                            >
                                                {translations.restore}
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={isUpdating}
                                                onClick={() => void updateStatus(selectedMessage, "ARCHIVED")}
                                                className="rounded-lg bg-surface-container px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-50"
                                            >
                                                {translations.archive}
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() => void moveToTrash(selectedMessage)}
                                            className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-on-error transition-opacity hover:opacity-90 disabled:opacity-50"
                                        >
                                            {translations.moveToTrash}
                                        </button>
                                    </>
                                )}
                            </div>
                        </article>
                    )}
                </div>
            </div>

            <AdminNotification
                notification={notification}
                locale={locale}
                onDismiss={dismissNotification}
            />
        </section>
    );
}