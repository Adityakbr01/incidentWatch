"use client";

import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  fetchNotifications,
  markNotificationAsRead,
} from "../apis/notifications.api";
import { Notification } from "../types";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (err: any) {
      setError(err.message || "Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadNotifications();
  }, []);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleNotificationClick = async (id: string) => {
    try {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
      await markNotificationAsRead(id);
    } catch (err: any) {
      console.error("Failed to mark as read", err);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex items-center justify-center rounded border border-border bg-surface-1 px-2 py-1.5 transition-colors hover:bg-surface-2"
        aria-label="Notifications"
      >
        <Bell size={16} className="text-body transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow-sm shadow-rose-500/30">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-80 rounded border border-border bg-surface-2 p-0 shadow-strong overflow-hidden flex flex-col max-h-[400px]">
          <div className="border-b border-border p-3 flex justify-between items-center bg-surface-1">
            <h3 className="text-sm font-semibold text-heading">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="text-[10px] text-body-strong bg-border/30 px-2 py-0.5 rounded-full">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="overflow-y-auto flex-1">
            {isLoading ? (
              <div className="p-6 flex flex-col items-center justify-center text-center text-xs text-body gap-2">
                <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <span>Loading...</span>
              </div>
            ) : error ? (
              <div className="p-6 text-center text-xs text-rose-400 bg-rose-500/5">
                {error}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-surface-1 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-body/40" />
                </div>
                <p className="text-xs text-body">You're all caught up!</p>
              </div>
            ) : (
              <ul className="divide-y divide-border/50">
                {notifications.map((notification) => (
                  <li
                    key={notification._id}
                    onClick={() => {
                      if (!notification.isRead) {
                        handleNotificationClick(notification._id);
                      }
                    }}
                    className={`p-3 text-left transition-colors flex flex-col gap-1.5 ${
                      notification.isRead
                        ? "bg-transparent"
                        : "bg-primary/5 hover:bg-primary/10 cursor-pointer"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p
                        className={`text-xs ${notification.isRead ? "text-heading/80" : "text-heading font-semibold"}`}
                      >
                        {notification.title}
                      </p>
                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1" />
                      )}
                    </div>
                    <p
                      className={`text-[11px] line-clamp-2 ${notification.isRead ? "text-body/60" : "text-body"}`}
                    >
                      {notification.message}
                    </p>
                    {notification.createdAt && (
                      <span className="text-[9px] text-body/40 uppercase tracking-widest mt-0.5">
                        {new Date(notification.createdAt).toLocaleString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
