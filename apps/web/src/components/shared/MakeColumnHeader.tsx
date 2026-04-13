"use client";

import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";

export function MakeColumnHeader<T>(column: Column<T>, headerName: string) {
  const [isSorted, setSorted] = useState(column.getIsSorted());

  useEffect(() => {
    setSorted(column.getIsSorted());
    // console.log(column.getIsSorted());
  }, [column]);

  return (
    <Button
      className="mx-auto"
      color="neutral"
      onClick={() => {
        column.toggleSorting(column.getIsSorted() === "asc");
        // setSorted(column.getIsSorted());
      }}
      variant="ghost"
    >
      {headerName}
      {/* {JSON.stringify(isSorted)} */}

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
