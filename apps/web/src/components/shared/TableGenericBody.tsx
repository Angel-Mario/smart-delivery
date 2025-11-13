import {
  type ColumnDef,
  flexRender,
  type Table as TableType,
} from "@tanstack/react-table";
import { TableBody, TableCell, TableRow } from "../ui/table";

export const TableGenericBody = <T,>({
  table,
  columns,
}: {
  table: TableType<T>;
  columns: ColumnDef<T>[];
}) => {
  return (
    <TableBody>
      {table.getRowModel().rows?.length ? (
        table.getRowModel().rows.map((row) => (
          <TableRow data-state={row.getIsSelected() && "selected"} key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))
      ) : (
        <TableRow>
          <TableCell className="h-24 text-center" colSpan={columns.length}>
            No results.
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  );
};
