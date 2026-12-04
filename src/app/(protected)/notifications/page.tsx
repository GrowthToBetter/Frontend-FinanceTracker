"use client";

import { useEffect, useState } from "react";
import { notificationService } from "@/service/notification.service";
import { Notification } from "@/type/notification.type";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    notificationService
      .list()
      .then((data) => {
        if (active) setNotifications(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load notifications"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMarkRead = async (id: number) => {
    setError("");
    setMarkingId(id);
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to mark notification as read"
      );
    } finally {
      setMarkingId(null);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-(--rule) pb-4">
        <h1 className="font-serif text-2xl font-semibold text-(--ink) sm:text-3xl">
          Notifications
        </h1>
        <span className="font-mono text-xs text-(--ink-muted)">
          {unreadCount} unread / {notifications.length} total
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-(--error-border) bg-(--error-bg) px-4 py-3 text-sm text-(--error-ink)"
        >
          Error: {error}
        </p>
      )}

      <section className="rounded-lg border border-(--rule) bg-(--surface) p-5">
        {loading ? (
          <p className="text-sm text-(--ink-muted)">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-(--ink-muted)">
            No notifications yet. Budget threshold warnings and report export
            updates will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-(--rule)">
            {notifications.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span
                      className={
                        item.isRead
                          ? "text-(--ink-muted)"
                          : "font-semibold text-(--accent)"
                      }
                    >
                      {item.isRead ? "Read" : "Unread"}
                    </span>
                    <span className="text-(--ink-muted)">
                      {item.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      item.isRead
                        ? "text-(--ink-muted)"
                        : "font-medium text-(--ink)"
                    }`}
                  >
                    {item.message}
                  </p>
                </div>

                {!item.isRead && (
                  <button
                    type="button"
                    disabled={markingId === item.id}
                    onClick={() => handleMarkRead(item.id)}
                    className="min-h-11 shrink-0 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle) disabled:opacity-60"
                  >
                    {markingId === item.id ? "Updating..." : "Mark as read"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
