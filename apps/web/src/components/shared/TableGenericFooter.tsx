import { type Table as TableType } from "@tanstack/react-table";
import { Button } from "../ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export const TableGenericFooter = <T,>({
  table,
  pagination,
}: {
  table: TableType<T>;
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
}) => {
  return (
    <div className="flex items-center justify-end space-x-2 py-4">
      <div className="flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
      <div className="space-x-2">
        <div className="flex items-center space-x-2">
          <div className="flex items-center">
            <label className="mr-2 text-sm">Page size</label>
            <Select
              onValueChange={(v) => {
                const size = Number(v);
                table.setPageSize(size);
                table.setPageIndex(0);
              }}
              value={String(pagination.pageSize)}
            >
              <SelectTrigger className="h-8 w-18">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            size="sm"
            variant="outline"
          >
            Previous
          </Button>
          <Button
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            size="sm"
            variant="outline"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};
