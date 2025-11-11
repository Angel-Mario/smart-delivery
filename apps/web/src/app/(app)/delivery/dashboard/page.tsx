"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import { MapPin, Truck } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DeliveryDashboard() {
  const dbUser = useQuery(api.users.currentUser);
  const deliveryOrders =
    useQuery(
      api.orders.getDeliveryOrders,
      dbUser?._id ? { deliveryPersonId: dbUser._id as any } : "skip"
    ) || [];

  const stats = {
    total: deliveryOrders.length,
    pending: deliveryOrders.filter((o) => o.status === "ready").length,
    inTransit: deliveryOrders.filter((o) => o.status === "in_transit").length,
    completed: deliveryOrders.filter((o) => o.status === "delivered").length,
  };

  const statusColor = (status: string) => {
    const colors: Record<string, string> = {
      ready: "bg-purple-500/10 text-purple-400",
      in_transit: "bg-orange-500/10 text-orange-400",
      delivered: "bg-green-500/10 text-green-400",
      confirmed: "bg-blue-500/10 text-blue-400",
    };
    return colors[status] || "bg-slate-500/10 text-slate-400";
  };

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-3xl font-bold text-white mb-8">My Deliveries</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium">
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium">
              Pending Pickup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-400">
              {stats.pending}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium">
              In Transit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-400">
              {stats.inTransit}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {stats.completed}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Assigned Orders</CardTitle>
          <CardDescription className="text-slate-400">
            Manage and track your deliveries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {deliveryOrders.length === 0 ? (
              <p className="text-slate-400 text-center py-8">
                No orders assigned yet
              </p>
            ) : (
              deliveryOrders.map((order) => (
                <Link
                  href={`/delivery/order/${order._id}` as unknown as any}
                  key={order._id}
                  passHref
                  prefetch={false}
                >
                  <div className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Truck className="h-5 w-5 text-slate-400" />
                        <div>
                          <p className="text-white font-medium">
                            {order.orderNumber}
                          </p>
                          <p className="text-slate-400 text-sm">
                            {order.customerName}
                          </p>
                        </div>
                      </div>
                      <Badge className={statusColor(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-600">
                      <span className="text-slate-400 text-sm">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                      <span className="text-blue-400 text-sm">
                        View Details →
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
