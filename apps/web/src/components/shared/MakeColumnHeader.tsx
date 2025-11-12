"use client";

import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "../ui/button";

export default function MakeColumnHeader<T>(
  column: Column<T>,
  headerName: string
) {
  const isSorted = column.getIsSorted();

  return (
    <Button
      className="-mx-2.5"
      color="neutral"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      variant="ghost"
    >
      {headerName}
      {isSorted ? (
        isSorted === "asc" ? (
          <ArrowUp className="ml-2 h-4 w-4 opacity-100" />
        ) : (
          <ArrowDown className="ml-2 h-4 w-4 opacity-100" />
        )
      ) : (
        <ArrowUpDown className="ml-2 h-4 w-4 opacity-100" />
      )}
    </Button>
  );
}
