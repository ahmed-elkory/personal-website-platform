"use client";

import { useEffect, useState } from "react";

import type { AdminNotification as NotificationData } from "./useAdminNotification";

interface AdminNotificationProps {
  notification: NotificationData | null;
  locale: "en" | "ar";
  onDismiss: () => void;
  dismissLabel?: string;
}

const notificationStyles = {
  success: {
    icon: "check_circle",
    iconClass: "text-primary",
    borderClass: "border-primary/20",
    role: "status" as const,
    live: "polite" as const,
  },
  error: {
    icon: "error",
    iconClass: "text-error",
    borderClass: "border-error/30",
    role: "alert" as const,
    live: "assertive" as const,
  },
  warning: {
    icon: "warning",
    iconClass: "text-amber-600 dark:text-amber-400",
    borderClass: "border-amber-500/30",
    role: "status" as const,
    live: "polite" as const,
  },
  loading: {
    icon: "progress_activity",
    iconClass: "text-primary",
    borderClass: "border-primary/20",
    role: "status" as const,
    live: "polite" as const,
  },
};

export default function AdminNotification({
  notification,
  locale,
  onDismiss,
  dismissLabel,
}: AdminNotificationProps) {
  const [displayed, setDisplayed] =
    useState<NotificationData | null>(notification);

  const [isVisible, setIsVisible] = useState(Boolean(notification));

  useEffect(() => {
    let timeout: number | null = null;

    const frame = window.requestAnimationFrame(() => {
        if (notification) {
            setDisplayed(notification);
            setIsVisible(true);
            return;
        }

        setIsVisible(false);

        timeout = window.setTimeout(() => {
            setDisplayed(null);
        }, 180);
    });

    return () => {
        window.cancelAnimationFrame(frame);

        if (timeout !== null) {
            window.clearTimeout(timeout);
        }
    };
}, [notification]);

  if (!displayed) return null;

  const style = notificationStyles[displayed.type];
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <div
      lang={locale}
      dir={direction}
      className={`fixed bottom-5 z-[100] w-[calc(100%-2rem)] max-w-sm transition-all duration-200 ease-out sm:bottom-6 ${
        locale === "ar" ? "left-5 sm:left-6" : "right-5 sm:right-6"
      } ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-2 opacity-0"
      }`}
    >
      <div
        role={style.role}
        aria-live={style.live}
        aria-atomic="true"
        className={`flex items-start gap-3 rounded-xl border bg-surface-container-lowest p-4 text-foreground shadow-xl ${style.borderClass}`}
      >
        {displayed.type === "loading" ? (
          <span
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`material-symbols-outlined mt-0.5 shrink-0 text-[21px] ${style.iconClass}`}
          >
            {style.icon}
          </span>
        )}

        <p className="min-w-0 flex-1 text-sm leading-5">
          {displayed.message}
        </p>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={
            dismissLabel ??
            (locale === "ar" ? "إغلاق الإشعار" : "Dismiss notification")
          }
          className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[18px]"
          >
            close
          </span>
        </button>
      </div>
    </div>
  );
}