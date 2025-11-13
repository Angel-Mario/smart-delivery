"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getStatusClassName,
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/constants/order-status";

const statusOptions = Object.entries(ORDER_STATUS).map(([, value]) => value);

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const order = useQuery(api.orders.getOrderById, { orderId: orderId as any });
  const products = useQuery(api.products.getProducts) || [];
  const updateStatus = useMutation(api.orders.updateOrderStatus);
  const [newStatus, setNewStatus] = useState(order?.status || "");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async () => {
    if (newStatus && newStatus !== order?.status) {
      setIsUpdating(true);
      try {
        await updateStatus({
          orderId: orderId as any,
          status: newStatus as any,
        });
      } finally {
        setIsUpdating(false);
      }
    }
  };

  if (!order) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 md:p-8">
      <Link href="/delivery/orders">
        <Button className="mb-6" variant="ghost">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Órdenes
        </Button>
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{order.orderNumber}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(order._creationTime).toLocaleString()}
                  </p>
                </div>
                <Badge
                  className={getStatusClassName(order.status as OrderStatus)}
                >
                  {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="mb-2 font-semibold">Información del Cliente</h3>
                <div className="space-y-1">
                  <p>
                    <span className="font-semibold">Nombre:</span>{" "}
                    {order.customerName}
                  </p>
                  <p>
                    <span className="font-semibold">Email:</span>{" "}
                    {order.customerEmail}
                  </p>
                  <p>
                    <span className="font-semibold">Teléfono:</span>{" "}
                    {order.customerPhone}
                  </p>
                  <p>
                    <span className="font-semibold">Dirección:</span>{" "}
                    {order.deliveryAddress}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Artículos de la Orden</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item, idx) => {
                  const product = products.find(
                    (p) => p._id === item.productId
                  );
                  return (
                    <div
                      className="flex items-center justify-between rounded-lg border p-3"
                      key={idx}
                    >
                      <div>
                        <p className="font-medium">{product?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Cantidad: {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          ${item.price}/unidad
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actualizar Estado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select onValueChange={setNewStatus} value={newStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un estado" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((status) => (
                    <SelectItem key={status} value={status}>
                      {ORDER_STATUS_LABELS[status as OrderStatus]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                className="w-full"
                disabled={isUpdating || newStatus === order.status}
                onClick={handleStatusUpdate}
              >
                Actualizar Estado
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumen de Orden</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total:</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
