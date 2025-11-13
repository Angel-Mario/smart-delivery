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
import { ChevronDown, Edit2, ImageOff, Trash2 } from "lucide-react";
import * as React from "react";
import { ConfirmDeleteDialog, MakeColumnHeader } from "@/components/shared";
import { TableGenericBody } from "@/components/shared/TableGenericBody";
import { TableGenericFooter } from "@/components/shared/TableGenericFooter";
import { TableGenericHeader } from "@/components/shared/TableGenericHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table } from "@/components/ui/table";
import { CreateProductDialog } from "./CreatePoductDialog";
import { EditProductDialog } from "./EditProductDialog";

type Product = Doc<"products">;

export default function ProductsTable({
  products,
  onDeleteProducts,
}: {
  products: Product[];
  onDeleteProducts: (ids: any[]) => Promise<void>;
}) {
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(
    null
  );
  const [modalImage, setModalImage] = React.useState<string | null>(null);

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
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "SKU")}</div>
      ),
      cell: ({ row }) => (
        <div className="text-center">
          <span className="font-mono text-sm">{row.getValue("sku")}</span>
        </div>
      ),
    },
    {
      id: "image",
      header: () => <h1 className="text-center">Imagen</h1>,
      cell: ({ row }) => {
        const product = row.original as any;
        return (
          <div className="flex items-center justify-center py-4">
            {product.imageUrl ? (
              // Thumbnail: al hacer click abre dialog con la imagen ampliada
              <button
                aria-label={`Ver imagen de ${product.name}`}
                className="rounded p-0"
                onClick={() => setModalImage(product.imageUrl)}
                type="button"
              >
                <img
                  alt={product.name}
                  className="h-32 w-32 object-cover rounded cursor-pointer"
                  loading="lazy"
                  src={product.imageUrl}
                />
              </button>
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded bg-muted">
                <ImageOff className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
          </div>
        );
      },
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
      header: ({ column }) => (
        <div className="text-center">
          {MakeColumnHeader(column, "Categoría")}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.getValue("category")}</div>
      ),
    },
    {
      accessorKey: "price",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Precio")}</div>
      ),
      cell: ({ row }) => {
        const price = row.getValue("price") as number;
        return <div className="text-center font-semibold">${price}</div>;
      },
    },
    {
      accessorKey: "quantity",
      header: ({ column }) => (
        <div className="text-center">{MakeColumnHeader(column, "Stock")}</div>
      ),
      cell: ({ row }) => {
        const quantity = row.getValue("quantity") as number;
        return <div className="text-center">{quantity}</div>;
      },
    },
    {
      id: "status",
      header: () => <div className="text-center">Estado</div>,
      cell: ({ row }) => {
        const product = row.original;
        const stockStatus = getStockStatus(product.quantity);
        return (
          <div className="flex justify-center">
            <Badge className={`${stockStatus.color} border-0`}>
              {stockStatus.label}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const product = row.original;

        return (
          <div className="flex items-center justify-center gap-2">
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

  const data = React.useMemo(() => products ?? [], [products]);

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
      {/* Dialog para ver la imagen ampliada */}
      <Dialog
        onOpenChange={(open) => !open && setModalImage(null)}
        open={!!modalImage}
      >
        <DialogContent className="max-w-3xl">
          <div className="flex flex-col items-center gap-4">
            <DialogTitle>{/* opcional: título vacío o nombre */}</DialogTitle>
            {modalImage && (
              <img
                alt="Imagen del producto"
                className="w-full max-h-[80vh] object-contain"
                src={modalImage}
              />
            )}
          </div>
          <DialogClose className="sr-only">Cerrar</DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
