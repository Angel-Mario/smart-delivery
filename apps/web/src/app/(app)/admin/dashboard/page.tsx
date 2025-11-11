"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import { AlertCircle, Package, ShoppingCart, Truck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminDashboard() {
  const orders = useQuery(api.orders.getOrders) || [];
  const products = useQuery(api.products.getProducts) || [];

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(
      (o: { status: string }) => o.status === "pending"
    ).length,
    inTransit: orders.filter(
      (o: { status: string }) => o.status === "in_transit"
    ).length,
    delivered: orders.filter(
      (o: { status: string }) => o.status === "delivered"
    ).length,
    totalProducts: products.length,
    lowStock: products.filter((p: { quantity: number }) => p.quantity < 5)
      .length,
  };

  const orderStatusData = [
    { status: "Pending", count: stats.pendingOrders },
    { status: "In Transit", count: stats.inTransit },
    { status: "Delivered", count: stats.delivered },
  ];

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-3xl font-bold  mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium flex items-center">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {stats.totalOrders}
            </div>
            <p className="text-xs text-slate-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              Pending Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">
              {stats.pendingOrders}
            </div>
            <p className="text-xs text-slate-500 mt-1">Awaiting confirmation</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium flex items-center">
              <Truck className="h-4 w-4 mr-2" />
              In Transit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {stats.inTransit}
            </div>
            <p className="text-xs text-slate-500 mt-1">On the way</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-300 text-sm font-medium flex items-center">
              <Package className="h-4 w-4 mr-2" />
              Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {stats.totalProducts}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {stats.lowStock} low stock
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">
              Order Status Distribution
            </CardTitle>
            <CardDescription className="text-slate-400">
              Orders by status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer height={300} width="100%">
              <BarChart data={orderStatusData}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="status" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Revenue Overview</CardTitle>
            <CardDescription className="text-slate-400">
              Last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer height={300} width="100%">
              <LineChart
                data={[
                  { day: "Mon", revenue: 2400 },
                  { day: "Tue", revenue: 1398 },
                  { day: "Wed", revenue: 2800 },
                  { day: "Thu", revenue: 3908 },
                  { day: "Fri", revenue: 4800 },
                  { day: "Sat", revenue: 3490 },
                  { day: "Sun", revenue: 2500 },
                ]}
              >
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                  }}
                />
                <Line dataKey="revenue" stroke="#10b981" type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
