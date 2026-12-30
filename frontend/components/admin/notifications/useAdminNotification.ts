"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AdminNotificationType =
  | "success"
  | "error"
  | "warning"
  | "loading";

export interface AdminNotificationData {
  type: AdminNotificationType;
  message: string;
  duration?: number;
}

export interface AdminNotification extends AdminNotificationData {
  id: number;
}

const DEFAULT_DURATIONS: Record<AdminNotificationType, number> = {
  success: 4000,
  error: 6000,
  warning: 5000,
  loading: 0,
};

export function useAdminNotification() {
  const [notification, setNotification] =
    useState<AdminNotification | null>(null);

  const nextId = useRef(0);

  const showNotification = useCallback(
    (data: AdminNotificationData) => {
      nextId.current += 1;

      setNotification({
        ...data,
        id: nextId.current,
      });
    },
    [],
  );

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  useEffect(() => {
    if (!notification) return;

    const duration =
      notification.duration ??
      DEFAULT_DURATIONS[notification.type];

    if (duration <= 0) return;

    const timeoutId = window.setTimeout(() => {
      setNotification((current) =>
        current?.id === notification.id ? null : current,
      );
    }, duration);

    return () => window.clearTimeout(timeoutId);
  }, [notification]);

  return {
    notification,
    showNotification,
    dismissNotification,
  };
}