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
import {
  ChevronDown,
  ClipboardSignature,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import * as ReactTable from "react";
import { toast } from "sonner";
import {
  MakeColumnHeader,
  TableGenericBody,
  TableGenericFooter,
  TableGenericHeader,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table } from "@/components/ui/table";
import { ConfirmDeleteDialog } from "../../../../../components/shared";
import type { AddUserInput } from "./CreateUserDialog";
import AddUserDialog from "./CreateUserDialog";

type User = Doc<"users">;

export default function UserTable({
  users,
  onCreateUser,
  onDeleteUsers,
}: {
  users: User[];
  onCreateUser: (
    input: AddUserInput
  ) => Promise<{ userId: string; password: string }>;
  onDeleteUsers: (ids: any[]) => Promise<void>;
}) {
  const columns: ColumnDef<User>[] = [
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
      accessorKey: "name",
      header: ({ column }) => MakeColumnHeader(column, "Name"),
      cell: ({ row }) => (
        <div className="capitalize">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "email",
      header: ({ column }) => MakeColumnHeader(column, "Email"),
      cell: ({ row }) => (
        <div className="lowercase">{row.getValue("email")}</div>
      ),
    },
    {
      accessorKey: "_creationTime",
      header: ({ column }) => MakeColumnHeader(column, "Fecha de creación"),
      cell: ({ row }) =>
        new Date(row.getValue("_creationTime")).toLocaleDateString(),
      meta: {},
    },
    {
      accessorKey: "role",
      header: ({ column }) => MakeColumnHeader(column, "Rol"),
      cell: ({ row }) => row.getValue("role"),
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex items-center gap-2">
            <Button
              className="h-8 w-8 p-0"
              onClick={() => {
                navigator.clipboard.writeText(String(user._id));

                toast.warning("Id de usuario copiada en el portapapeles");
              }}
              size="sm"
              variant="ghost"
            >
              <ClipboardSignature className="h-4 w-4" />
            </Button>

            <ConfirmDeleteDialog
              description={`El usuario "${user.name}" será eliminado permanentemente. Esta acción no se puede deshacer.`}
              onConfirm={() => onDeleteUsers([user._id])}
              successMessage="Usuario eliminado"
              title="Eliminar usuario"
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

  const data = ReactTable.useMemo(() => users ?? [], [users]);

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
    await onDeleteUsers(ids);
    setRowSelection({});
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 py-4">
        <Input
          className="max-w-sm"
          onChange={(event) =>
            table.getColumn("email")?.setFilterValue(event.target.value)
          }
          placeholder="Filtrar por email..."
          value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
        />

        <div className="ml-auto flex items-center gap-2">
          <AddUserDialog onSubmit={onCreateUser} />

          <ConfirmDeleteDialog
            description="Esta acción no se puede deshacer. ¿Deseas continuar?"
            onConfirm={handleDeleteSelected}
            successMessage="Usuarios eliminados"
            title={`Eliminar ${table.getFilteredSelectedRowModel().rows.length} usuario(s)`}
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
  );
}
