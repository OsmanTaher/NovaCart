"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Loader2,
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

function OrdersContent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) router.push("/auth/login");
      else if (user?.role !== "admin") router.push("/");
    }
  }, [isAuthenticated, authLoading, user, router]);
  useEffect(() => {
    if (isAuthenticated && user?.role === "admin") fetchOrders();
  }, [isAuthenticated, user]);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders", { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      setOrders(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const cfg = {
      pending: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      paid: { color: "bg-green-100 text-green-800", icon: CheckCircle },
      cancelled: { color: "bg-red-100 text-red-800", icon: XCircle },
      processing: { color: "bg-blue-100 text-blue-800", icon: Package },
    };
    const c = cfg[status] || cfg.pending;
    const Icon = c.icon;
    return (
      <span
        className={`inline-flex items-center gap-1.5 
            px-2.5 py-0.5 rounded-full text-xs font-medium ${c.color}`}
      >
        <Icon className="w-3.5 h-3.5" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      setOrders(
        orders.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );

      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update status");
      }
    } catch (err) {
      setError(err.message);
      fetchOrders();
    }
  };

  const getAvailableStatuses = (currentStatus) => {
    const transitions = {
      pending: ["processing", "cancelled"],
      processing: ["shipped", "cancelled"],
      shipped: ["completed"],
      completed: [],
      cancelled: [],
    };
    return transitions[currentStatus] || [];
  };

  if (authLoading || isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );

  if (!isAuthenticated || user?.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div
        className="bg-linear-to-r from-indigo-600
             to-purple-600 text-white py-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2
                     text-indigo-200 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag className="w-10 h-10" />
            <h1 className="text-3xl font-bold">Manage Orders</h1>
          </div>
          <p className="text-indigo-100">View and manage all customer orders</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div
            className="mb-6 p-4 bg-red-50 border border-red-200
                     rounded-lg flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-600">{error}</p>
          </div>
        )}
        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl ">
            <ShoppingBag
              className="w-16 h-16
                         text-gray-300 mx-auto mb-4"
            />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No orders yet.
            </h3>
            <p className="text-gray-500">
              Orders will appear here when customers make purchases
            </p>
          </div>
        ) : (
          <div
            className="bg-white rounded-2xl shadow-sm border
                     border-gray-200 overflow-hidden"
          >
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Order ID
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Customer
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Items
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Total
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Status
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs
                                     font-medium text-gray-500 uppercase"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td
                      className="px-6 py-4 font-mono
                     text-sm text-gray-900"
                    >
                      {order._id.slice(-8)}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {order.user?.name || "Unknown"}
                        </p>

                        <p className="text-sm text-gray-500">
                          {order.user?.email || ""}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {order.orderItems?.slice(0, 2).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div
                              className="w-8 h-8
                                     bg-gray-100 rounded overflow-hidden"
                            >
                                {item.image ? (
                                    <img src={item.image} className="w-full 
                                    h-full object-cover" />
                                ):(
                                    <div className="w-full h-full flex 
                                    items-center justify-center">
                                        <Package className="w-4 h-4 text-gray-400"/>
                                    </div>
                                )}
                            </div>
                            <span className="text-sm text-gray-600
                             truncate max-w-37.5">
                                    {item.name} × {item.qty}
                            </span>
                          </div>
                        ))}
                        {order.orderItems?.length >  2 &&(
                            <p className="text-xs text-gray-400">
                                +{order.orderItems.length -2} more
                            </p>

                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-900">
                        ${order.totalPrice?.toFixed(2) || "0.00"}
                    </td>
                    <td className="px-6 py-4">
                        {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>

                    <td className="px-6 py-4">
                        <select value="" onChange={(e)=>
                            updateStatus(order._id,e.target.value)
                        } className="text-sm border-gray-300 rounded-md 
                        shadow-sm focus:border-indigo-500
                         focus:ring-indigo-500 disabled:opacity-50
                          disabled:bg-gray-100"
                          disabled={
                            getAvailableStatuses(order.status).length === 0
                          }>
                            <option value="" disabled>
                                Update Status

                            </option>
                            {getAvailableStatuses(order.status).map((s)=>(
                                <option key={s} value={s}>
                                    {s.charAt(0).toUpperCase() + s.slice(1)}

                                </option>
                            ))}

                        </select>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOrderPage(){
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
        return <OrdersContent />
}