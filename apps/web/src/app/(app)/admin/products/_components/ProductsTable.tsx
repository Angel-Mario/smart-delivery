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
import { ChevronDown, Edit2, Trash2 } from "lucide-react";
import * as ReactTable from "react";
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
  type AddProductInput,
  CreateProductDialog,
} from "./CreatePoductDialog";
import { EditProductDialog } from "./EditProductDialog";

type Product = Doc<"products">;

export default function ProductsTable({
  products,
  onDeleteProducts,
}: {
  products: Product[];
  onDeleteProducts: (ids: any[]) => Promise<void>;
}) {
  const [editingProduct, setEditingProduct] =
    ReactTable.useState<Product | null>(null);

  const getStockStatus = (quantity: number) => {
    if (quantity === 0)
      return { color: "bg-red-500/10 text-red-400", label: "Out of Stock" };
    if (quantity < 5)
      return { color: "bg-yellow-500/10 text-yellow-400", label: "Low Stock" };
    return { color: "bg-green-500/10 text-green-400", label: "In Stock" };
  };

  const columns: ColumnDef<Product>[] = [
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
      accessorKey: "sku",
      header: ({ column }) => MakeColumnHeader(column, "SKU"),
      cell: ({ row }) => (
        <span className="font-mono text-sm">{row.getValue("sku")}</span>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => MakeColumnHeader(column, "Producto"),
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-muted-foreground">
              {product.description}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "category",
      header: ({ column }) => MakeColumnHeader(column, "Categoría"),
      cell: ({ row }) => row.getValue("category"),
    },
    {
      accessorKey: "price",
      header: ({ column }) => MakeColumnHeader(column, "Precio"),
      cell: ({ row }) => {
        const price = row.getValue("price") as number;
        return <span className="font-semibold">${price}</span>;
      },
    },
    {
      accessorKey: "quantity",
      header: ({ column }) => MakeColumnHeader(column, "Stock"),
      cell: ({ row }) => {
        const quantity = row.getValue("quantity") as number;
        return <span>{quantity} unidades</span>;
      },
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => {
        const product = row.original;
        const stockStatus = getStockStatus(product.quantity);
        return (
          <Badge className={`${stockStatus.color} border-0`}>
            {stockStatus.label}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const product = row.original;

        return (
          <div className="flex items-center gap-2">
            <Button
              className="h-8 w-8 p-0"
              onClick={() => setEditingProduct(product)}
              size="sm"
              variant="ghost"
            >
              <Edit2 className="h-4 w-4" />
            </Button>

            <ConfirmDeleteDialog
              description={`El producto "${product.name}" será eliminado permanentemente. Esta acción no se puede deshacer.`}
              onConfirm={() => onDeleteProducts([product._id])}
              successMessage="Producto eliminado"
              title="Eliminar producto"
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

  const [sorting, setSorting] = ReactTable.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    ReactTable.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    ReactTable.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = ReactTable.useState({});
  const [pagination, setPagination] = ReactTable.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const data = ReactTable.useMemo(() => products ?? [], [products]);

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
    await onDeleteProducts(ids);
    setRowSelection({});
  }

  return (
    <>
      <div className="w-full">
        <div className="flex items-center gap-2 py-4">
          <Input
            className="max-w-sm"
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            placeholder="Filtrar por nombre..."
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          />

          <div className="ml-auto flex items-center gap-2">
            <CreateProductDialog />

            <ConfirmDeleteDialog
              description="Esta acción no se puede deshacer. ¿Deseas continuar?"
              onConfirm={handleDeleteSelected}
              successMessage="Productos eliminados"
              title={`Eliminar ${table.getFilteredSelectedRowModel().rows.length} producto(s)`}
            >
              <Button
                disabled={table.getFilteredSelectedRowModel().rows.length === 0}
                variant="destructive"
              >
                Eliminar seleccionados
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

      {editingProduct && (
        <EditProductDialog
          onOpenChange={(open) => !open && setEditingProduct(null)}
          open={!!editingProduct}
          product={editingProduct}
        />
      )}
    </>
  );
}
