"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import {
  Bell,
  Loader2,
  CheckCheck,
  Info,
  AlertCircle,
  ShoppingBag,
  Package,
} from "lucide-react";
import MarkAllReadButton from "@/components/ui/MarkAllReadButton";

function NotificationsContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push("/auth/login");
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) fetchNotifications();
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch notifications");
      setNotifications(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        credentials: "include",
      });
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const handleMarkAllRead = () =>
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));

  const getNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return <ShoppingBag className="w-5 h-5 text-indigo-500" />;
      case "product":
        return <Package className="w-5 h-5 text-green-500" />;
      case "alert":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  if (authLoading || isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center ">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );

  if (!isAuthenticated) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Bell className="w-10 h-10" />
                <h1 className="text-3xl font-bold">Notifications</h1>
                {unreadCount > 0 && (
                  <span
                    className="px-3 py-1 bg-white/20
                                         rounded-full text-sm font-medium"
                  >
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <p className="text-indigo-100 text-lg">
                Stay updated with your activity
              </p>
            </div>
            {notifications.length > 0 && unreadCount > 0 && (
              <MarkAllReadButton onSuccess={handleMarkAllRead} />
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div
            className="mb-6 p-4 bg-red-50 dark:bg-gray-900/20
                         border border-red-200 
                         dark:border-red-800 rounded-lg"
          >
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {notifications.length === 0 ? (
          <div
            className="text-center py-16 bg-white
                         dark:bg-gray-800 rounded-2xl shadow-sm"
          >
            <Bell
              className="w-16 h-16 text-gray-300
                             dark:text-gray-600 mx-auto mb-4"
            />
            <h3
              className=" text-xl
                              font-semibold text-gray-700 dark:text-gray-300 mb-2"
            >
              No notifications
            </h3>

            <p className="text-gray-500 dark:text-gray-400">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.isRead && markAsRead(n._id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer
                                ${
                                  n.isRead
                                    ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                                    : "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/30"
                                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        className={`font-medium ${
                          n.isRead
                            ? "text-gray-700 dark:text-gray-300"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {n.title}
                      </h4>
                      {n.isRead ? (
                        <CheckCheck className="w-4 h-4 text-green-400 shrink-0" />
                      ) : (
                        <span className="w-2 h-2 bg-indigo-500 rounded-full shrink-0 mt-2" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {n.message}
                    </p>
                    <p>
                      {new Date(n.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


export default function NotificationsPage(){
    const [mounted , setMounted] = useState(false)

    useEffect(()=>{
        setMounted(true)
    },[])

    if(!mounted)
        return(
    <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
    </div>
    
        );
        return <NotificationsContent />
}