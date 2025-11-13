"use client";

import type { Doc } from "@my-better-t-app/backend/convex/_generated/dataModel";
import {
  type ColumnDef,
  type ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { ChevronDown, Edit2, Trash2, Truck } from "lucide-react";
import * as React from "react";
import { ConfirmDeleteDialog, MakeColumnHeader } from "@/components/shared";
import { TableGenericBody } from "@/components/shared/TableGenericBody";
import { TableGenericFooter } from "@/components/shared/TableGenericFooter";
import { TableGenericHeader } from "@/components/shared/TableGenericHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table } from "@/components/ui/table";
import AssignDeliveryDialog from "./AssignDeliveryDialog";
import { CreateOrderDialog } from "./CreateOrderDialog";
import { EditOrderDialog } from "./EditOrderDialog";

type Order = Doc<"orders">;

const STATUS_COLORS: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-yellow-500/10 text-yellow-400", label: "Pendiente" },
  confirmed: { color: "bg-blue-500/10 text-blue-400", label: "Confirmada" },
  ready: { color: "bg-purple-500/10 text-purple-400", label: "Lista" },
  in_transit: {
    color: "bg-orange-500/10 text-orange-400",
    label: "En tránsito",
  },
  delivered: { color: "bg-green-500/10 text-green-400", label: "Entregada" },
  cancelled: { color: "bg-red-500/10 text-red-400", label: "Cancelada" },
};

export default function OrdersTable({
  orders,
  onDeleteOrders,
}: {
  orders: Order[];
  onDeleteOrders: (ids: any[]) => Promise<void>;
}) {
  const [editingOrder, setEditingOrder] = React.useState<Order | null>(null);

  const columns: ColumnDef<Order>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all"
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label="Select row"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "orderNumber",
      header: ({ column }) => (
        <div className="text-center">
          {MakeColumnHeader(column, "Número de Orden")}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-mono text-sm">
          {row.getValue("orderNumber")}
        </div>
      ),
    },
    {
      accessorKey: "customerName",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Cliente")}</div>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.getValue("customerName")}</div>
      ),
    },
    {
      accessorKey: "customerEmail",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Email")}</div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm">
          {row.getValue("customerEmail")}
        </div>
      ),
    },
    {
      accessorKey: "customerPhone",
      header: ({ column }) => (
        <div className="text-center">
          {MakeColumnHeader(column, "Teléfono")}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm">
          {row.getValue("customerPhone")}
        </div>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Monto")}</div>
      ),
      cell: ({ row }) => {
        const amount = row.getValue("totalAmount") as number;
        return (
          <div className="text-center font-semibold">${amount.toFixed(2)}</div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Estado")}</div>
      ),
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        const statusInfo = STATUS_COLORS[status];
        return (
          <div className="flex justify-center">
            <Badge className={`${statusInfo.color} border-0`}>
              {statusInfo.label}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "_creationTime",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Fecha")}</div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm">
          {new Date(row.getValue("_creationTime")).toLocaleDateString()}
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const order = row.original;

        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              className="h-8 w-8 p-0"
              onClick={() => setEditingOrder(order)}
              size="sm"
              variant="ghost"
            >
              <Edit2 className="h-4 w-4" />
            </Button>

            <AssignDeliveryDialog orderId={order._id}>
              <Button
                className="h-8 w-8 p-0"
                disabled={!!order.assignedDeliveryId}
                size="sm"
                variant="ghost"
              >
                <Truck className="h-4 w-4" />
              </Button>
            </AssignDeliveryDialog>

            <ConfirmDeleteDialog
              description={`La orden "${order.orderNumber}" será eliminada permanentemente. Esta acción no se puede deshacer.`}
              onConfirm={() => onDeleteOrders([order._id])}
              successMessage="Orden eliminada"
              title="Eliminar orden"
            >
              <Button className="h-8 w-8 p-0" size="sm" variant="ghost">
                <Trash2 className="h-4 w-4" />
              </Button>
            </ConfirmDeleteDialog>
          </div>
        );
      },
    },
  ];

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const data = React.useMemo(() => orders ?? [], [orders]);

  const table = useReactTable({
    data,
    columns,
    pageCount: Math.ceil((data?.length ?? 0) / pagination.pageSize),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  });

  async function handleDeleteSelected() {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    if (!selectedRows.length) return;
    const ids = selectedRows.map((r) => r.original._id);
    await onDeleteOrders(ids);
    setRowSelection({});
  }

  return (
    <>
      <div className="w-full">
        <div className="flex items-center gap-2 py-4">
          <Input
            className="max-w-sm"
            onChange={(event) =>
              table.getColumn("orderNumber")?.setFilterValue(event.target.value)
            }
            placeholder="Filtrar por número de orden..."
            value={
              (table.getColumn("orderNumber")?.getFilterValue() as string) ?? ""
            }
          />

          <div className="ml-auto flex items-center gap-2">
            <CreateOrderDialog />

            <ConfirmDeleteDialog
              description="Esta acción no se puede deshacer. ¿Deseas continuar?"
              onConfirm={handleDeleteSelected}
              successMessage="Órdenes eliminadas"
              title={`Eliminar ${table.getFilteredSelectedRowModel().rows.length} orden(es)`}
            >
              <Button
                disabled={table.getFilteredSelectedRowModel().rows.length === 0}
                variant="destructive"
              >
                Eliminar seleccionadas
              </Button>
            </ConfirmDeleteDialog>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Columnas <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        checked={column.getIsVisible()}
                        className="capitalize"
                        key={column.id}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableGenericHeader table={table} />
            <TableGenericBody columns={columns} table={table} />
          </Table>
        </div>

        <TableGenericFooter pagination={pagination} table={table} />
      </div>

      {editingOrder && (
        <EditOrderDialog
          onOpenChange={(open) => !open && setEditingOrder(null)}
          open={!!editingOrder}
          order={editingOrder}
        />
      )}
    </>
  );
}
