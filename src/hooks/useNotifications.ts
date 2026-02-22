'use client';

import { useState, useEffect, useCallback } from 'react';
import apiService from '@/lib/fetch';
import {
  Notification,
  NotificationMeta,
  NotificationsResponse,
  UnreadCountResponse,
} from '@/types/notifications';

interface UseNotificationsOptions {
  page?: number;
  limit?: number;
  /** Poll interval in ms for unread count. Set to 0 to disable. Default: 30000 */
  pollInterval?: number;
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const { page = 1, limit = 20, pollInterval = 30_000 } = options;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [meta, setMeta] = useState<NotificationMeta | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await apiService.get<UnreadCountResponse>(
        '/api/v1/notifications/unread-count'
      );
      setUnreadCount(res?.data?.count ?? 0);
    } catch {
      // silently fail — unread count is non-critical
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiService.get<NotificationsResponse>(
        `/api/v1/notifications?page=${page}&limit=${limit}`
      );
      const list = res?.data?.notifications ?? [];
      const meta = res?.data?.meta ?? null;
      setNotifications(list);
      setMeta(meta);
      if (page === 1) setUnreadCount(list.filter((n) => !n.isRead).length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat notifikasi');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit]);

  const markAsRead = useCallback(async (id: string) => {
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    try {
      await apiService.patch(`/api/v1/notifications/${id}/read`);
    } catch {
      // Rollback on failure
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: false } : n))
      );
      setUnreadCount((prev) => prev + 1);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const prevNotifications = notifications;
    const prevCount = unreadCount;

    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await apiService.patch('/api/v1/notifications/read-all');
    } catch {
      // Rollback on failure
      setNotifications(prevNotifications);
      setUnreadCount(prevCount);
    }
  }, [notifications, unreadCount]);

  // Initial load
  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  // Poll unread count
  useEffect(() => {
    if (!pollInterval) return;
    const id = setInterval(fetchUnreadCount, pollInterval);
    return () => clearInterval(id);
  }, [fetchUnreadCount, pollInterval]);

  return {
    notifications,
    meta,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
  };
}
