"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Wand2,
  Image,
  Shuffle,
  ImageIcon,
  Sparkles,
  Menu,
  Bell,
  CheckCheck,
  Video,
  XCircle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useNotifications } from "@/hooks/useNotifications";
import { Notification } from "@/types/notifications";

// =============================================================================
// COLOR PALETTE
// =============================================================================
const COLORS = {
  deepest: "#051F20",
  dark: "#0B2B26",
  forest: "#163832",
  medium: "#235347",
  sage: "#8EB69B",
  mint: "#DAF1DE",
  white: "#FFFFFF",
} as const;

// =============================================================================
// NAVIGATION DATA
// =============================================================================
const NAV_ITEMS = [
  { title: "Video Generator", url: "/generate-video", icon: Wand2 },
  { title: "Pro Video", url: "/generate-pro", icon: Sparkles },
  { title: "Image Generator", url: "/generate-image", icon: Image },
  { title: "Video Mixer", url: "/mixer", icon: Shuffle },
  { title: "Gallery", url: "/gallery", icon: ImageIcon },
];

// =============================================================================
// NOTIFICATION ITEM
// =============================================================================
function NotificationItem({
  notification,
  onRead,
}: {
  notification: Notification;
  onRead: (id: string) => void;
}) {
  const isSuccess = notification.type === "video_success";

  return (
    <button
      onClick={() => !notification.isRead && onRead(notification.id)}
      className="w-full text-left flex items-start gap-3 px-4 py-3 transition-colors"
      style={{
        backgroundColor: notification.isRead ? "transparent" : `${COLORS.forest}88`,
        cursor: notification.isRead ? "default" : "pointer",
      }}
      onMouseEnter={(e) => {
        if (!notification.isRead)
          e.currentTarget.style.backgroundColor = COLORS.forest;
      }}
      onMouseLeave={(e) => {
        if (!notification.isRead)
          e.currentTarget.style.backgroundColor = `${COLORS.forest}88`;
      }}
    >
      {/* Icon */}
      <div
        className="mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          backgroundColor: isSuccess ? `${COLORS.medium}` : "#3b1010",
          color: isSuccess ? COLORS.sage : "#f87171",
        }}
      >
        {isSuccess ? <Video className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p
          className="text-xs font-semibold leading-tight truncate"
          style={{ color: notification.isRead ? COLORS.sage : COLORS.mint }}
        >
          {notification.title}
        </p>
        <p
          className="text-xs mt-0.5 leading-snug line-clamp-2"
          style={{ color: COLORS.medium }}
        >
          {notification.message}
        </p>
        <p className="text-[10px] mt-1" style={{ color: COLORS.medium }}>
          {new Date(notification.createdAt).toLocaleString("id-ID", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      {/* Unread dot */}
      {!notification.isRead && (
        <div
          className="mt-1.5 w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: COLORS.sage }}
        />
      )}
    </button>
  );
}

// =============================================================================
// NOTIFICATION BELL
// =============================================================================
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  // Fetch list when panel opens
  useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  return (
    <div className="relative">
      {/* Bell button */}
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        className="relative p-2.5 rounded-full transition-all duration-200"
        style={{ color: COLORS.sage }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = COLORS.forest;
          e.currentTarget.style.color = COLORS.mint;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.color = COLORS.sage;
        }}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span
            className="absolute top-1 right-1 min-w-[16px] h-4 rounded-full text-[9px] font-bold flex items-center justify-center px-0.5"
            style={{ backgroundColor: COLORS.sage, color: COLORS.deepest }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          ref={panelRef}
          className="absolute right-0 top-full mt-3 w-80 rounded-2xl shadow-2xl overflow-hidden z-50"
          style={{
            backgroundColor: COLORS.dark,
            border: `1px solid ${COLORS.forest}`,
            boxShadow: `0 16px 48px ${COLORS.deepest}cc`,
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b"
            style={{ borderColor: COLORS.forest }}
          >
            <span className="text-sm font-semibold" style={{ color: COLORS.mint }}>
              Notifikasi
            </span>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs transition-opacity hover:opacity-70"
                style={{ color: COLORS.sage }}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tandai semua dibaca
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <div
                  className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: `${COLORS.sage} transparent transparent transparent` }}
                />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Bell className="w-8 h-8 opacity-20" style={{ color: COLORS.sage }} />
                <p className="text-xs" style={{ color: COLORS.medium }}>
                  Belum ada notifikasi
                </p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: COLORS.forest }}>
                {notifications.map((n) => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onRead={markAsRead}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// NAVBAR COMPONENT
// =============================================================================
export function AppNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (url: string) => pathname.startsWith(url);

  return (
    <nav className="fixed top-4 left-4 right-4 z-50 pointer-events-none">
      <div
        className="mx-auto w-fit flex items-center gap-1 px-2 py-2 rounded-full shadow-2xl pointer-events-auto border"
        style={{
          backgroundColor: COLORS.deepest,
          borderColor: `${COLORS.sage}22`,
          boxShadow: `0 8px 32px ${COLORS.deepest}88, 0 0 0 1px ${COLORS.forest}`,
        }}
      >
        {/* ── Desktop Nav Links ── */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.url);
            return (
              <Link
                key={item.url}
                href={item.url}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200"
                style={{
                  backgroundColor: active ? COLORS.forest : "transparent",
                  color: active ? COLORS.mint : COLORS.sage,
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = `${COLORS.medium}88`;
                    e.currentTarget.style.color = COLORS.mint;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = COLORS.sage;
                  }
                }}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>

        {/* ── Notification Bell (desktop) ── */}
        <div className="hidden md:block ml-1">
          {/* <NotificationBell /> */}
        </div>

        {/* ── Mobile Hamburger ── */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              className="md:hidden p-2.5 rounded-full transition-all duration-200"
              style={{ color: COLORS.sage }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = COLORS.forest;
                e.currentTarget.style.color = COLORS.mint;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = COLORS.sage;
              }}
            >
              <Menu className="w-5 h-5" />
            </button>
          </SheetTrigger>

          <SheetContent
            side="top"
            className="border-none"
            style={{ backgroundColor: COLORS.deepest }}
          >
            <SheetHeader>
              <SheetTitle>
                <span
                  className="font-bold text-base"
                  style={{ color: COLORS.mint }}
                >
                  Menu
                </span>
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-col gap-1 px-4 pb-6">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.url);
                return (
                  <Link
                    key={item.url}
                    href={item.url}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                    style={{
                      backgroundColor: active ? COLORS.forest : "transparent",
                      color: active ? COLORS.mint : COLORS.sage,
                    }}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
