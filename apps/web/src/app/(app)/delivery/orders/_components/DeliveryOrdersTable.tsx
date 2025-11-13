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
import {
  getStatusClassName,
  ORDER_STATUS_LABELS,
} from "@/lib/constants/order-status";
import { EditOrderDialog } from "./EditOrderDialog";

type Order = Doc<"orders">;

export default function DeliveryOrdersTable({
  orders,
}: {
  orders: Order[];
}) {
  const [editingOrder, setEditingOrder] = React.useState<Order | null>(null);

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: "orderNumber",
      header: ({ column }) => (
        <div className="text-center">
          {MakeColumnHeader(column, "Número de Orden")}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-mono">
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
        <div className="text-center">{row.getValue("customerEmail")}</div>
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
        <div className="text-center">{row.getValue("customerPhone")}</div>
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
        const statusLabel =
          (ORDER_STATUS_LABELS as Record<string, string>)[status] || status;
        return (
          <div className="flex justify-center">
            <Badge className={getStatusClassName(status as any)}>
              {statusLabel}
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
        <div className="text-center">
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
              onClick={() => setEditingOrder(order)}
              size="sm"
              variant="ghost"
            >
              <Edit2 className="h-4 w-4" />
            </Button>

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
