"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import DeliveryOrdersTable from "./_components/DeliveryOrdersTable";

export default function Page() {
  const orders = useQuery(api.orders.getDeliveryOrders) || [];


  return (
    <div className="w-full">
      <DeliveryOrdersTable orders={orders ?? []} />
    </div>
  );
}
