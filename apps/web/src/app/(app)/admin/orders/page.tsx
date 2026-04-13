"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import OrdersTable from "./_components/OrdersTable";

export default function Page() {
  const orders = useQuery(api.orders.getOrders) || [];

  const deleteOrder = useMutation(api.orders.deleteOrder);

  const handleDelete = async (ids: any[]) => {
    await Promise.all(ids.map((id) => deleteOrder({ orderId: id })));
  };

  return (
    <div className="w-full">
      <OrdersTable onDeleteOrders={handleDelete} orders={orders ?? []} />
    </div>
  );
}
