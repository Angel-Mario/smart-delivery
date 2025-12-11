import {
  type ColumnDef,
  type ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import * as React from "react";

interface UseDataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  onDeleteDataItem?: (ids: string[]) => Promise<void>;
  initialPageSize?: number;
}

export function useGenericTable<T extends { _id: string }>({
  data,
  columns,
  onDeleteDataItem,
  initialPageSize = 10,
}: UseDataTableProps<T>) {
  // Estados controlados
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  // Memorizar datos
  const tableData = React.useMemo(() => data ?? [], [data]);
  // Configurar la tabla
  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: Math.ceil((data?.length ?? 0) / pagination.pageSize),

    // onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,

    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),

    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  });
  React.useEffect(() => {
    // table
    // return () => {
    //   second;
    // };
  }, [tableData]);

  // Acción: eliminar seleccionados
  const handleDeleteSelected = async () => {
    if (!onDeleteDataItem) return;
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    if (!selectedRows.length) return;

    const ids = selectedRows.map((r) => r.original._id);

    await onDeleteDataItem(ids);
    setRowSelection({});
  };

  return {
    table,
    sorting,
    columnFilters,
    columnVisibility,
    rowSelection,
    pagination,

    setSorting,
    setColumnFilters,
    setColumnVisibility,
    setRowSelection,
    setPagination,

    handleDeleteSelected,
  };
}
